import "dotenv/config";
import express from "express";
import { MongoClient, ObjectId } from "mongodb";

const app = express();
app.use(express.json());

// serves the built react app that vite puts in public
app.use(express.static("public"));

// connect to mongo + get characters collection

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const characters = client.db("final").collection("characters");

// make sure name is unique by creating unique index
// if index already exists, this does nothing
await characters.createIndex(
    { name: 1 },
    { unique: true, name: "unique_name", collation: { locale: "en", strength: 2 } }
);

// helpers

// ids are strings, mongodb use objectids
// convert between them
// return null if string is not valid
function toObjectId(id) {
    return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

// routes

// send characters to page, sort by name
app.get("/api/characters", async (req, res) => {
    const list = await characters.find().sort({ name: 1 }).toArray();
    res.json(list);
});

// make new character from form
app.post("/api/characters", async (req, res) => {
    const name = String(req.body.name || "").trim();
    const className = String(req.body.className || "").trim();
    const maxHp = Number(req.body.maxHp);

    // basic checks so bad data never reaches the database
    if (!name || !className) {
        return res.status(400).json({ error: "Name and class are required." });
    }
    if (!Number.isInteger(maxHp) || maxHp < 1) {
        return res.status(400).json({ error: "Max HP must be a whole number of at least 1." });
    }

    // new characters start at full health with empty inventory
    const newCharacter = { name, className, hp: maxHp, maxHp, inventory: [] };

    try {
        const result = await characters.insertOne(newCharacter);
        res.status(201).json({ ...newCharacter, _id: result.insertedId });
    } catch (err) {
        // 11000: error code for a duplicate key (name already exists)
        if (err.code === 11000) {
            return res.status(409).json({ error: `A character named "${name}" already exists.` });
        }
        throw err;
    }
});

// changes hp, negative or positive
app.patch("/api/characters/:id/hp", async (req, res) => {
    const _id = toObjectId(req.params.id);
    const amount = Number(req.body.amount);

    if (!_id) return res.status(400).json({ error: "Bad character id." });
    if (!Number.isInteger(amount)) {
        return res.status(400).json({ error: "Amount must be a whole number." });
    }

    // square brackets: update pipeline, so i can use max and min to keep hp between 0 and maxHp
    // it adds the amount to the current hp, then clamps it between 0 and maxHp
    const updated = await characters.findOneAndUpdate(
        { _id },
        [
            {
                $set: {
                    hp: { $min: ["$maxHp", { $max: [0, { $add: ["$hp", amount] }] }] }
                }
            }
        ],
        // give character back after update to see new hp value
        { returnDocument: "after" }
    );

    // if no character found, updated is null
    if (!updated) return res.status(404).json({ error: "Character not found." });
    res.json(updated);
});

// add item to character inventory
app.post("/api/characters/:id/items", async (req, res) => {
    const _id = toObjectId(req.params.id);
    const name = String(req.body.name || "").trim();
    const qty = Number(req.body.qty ?? 1);

    if (!_id) return res.status(400).json({ error: "Bad character id." });
    if (!name) return res.status(400).json({ error: "Item name is required." });
    if (!Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ error: "Quantity must be a whole number of at least 1." });
    }

    // if item already exists, inc amount of that item in the array
    let updated = await characters.findOneAndUpdate(
        { _id, "inventory.name": name },
        { $inc: { "inventory.$.qty": qty } },
        { returnDocument: "after" }
    );

    // otherwise push new item to the array
    if (!updated) {
        updated = await characters.findOneAndUpdate(
            { _id },
            { $push: { inventory: { name, qty } } },
            { returnDocument: "after" }
        );
    }

    if (!updated) return res.status(404).json({ error: "Character not found." });
    res.json(updated);
});

// remove item from character inventory by name
app.delete("/api/characters/:id/items/:itemName", async (req, res) => {
    const _id = toObjectId(req.params.id);
    if (!_id) return res.status(400).json({ error: "Bad character id." });

    // $pull removes anything from array with matching name
    // if no matching, nothing happens
    const updated = await characters.findOneAndUpdate(
        { _id },
        { $pull: { inventory: { name: req.params.itemName } } },
        { returnDocument: "after" }
    );

    if (!updated) return res.status(404).json({ error: "Character not found." });
    res.json(updated);
});

// delete a whole character
app.delete("/api/characters/:id", async (req, res) => {
    const _id = toObjectId(req.params.id);
    if (!_id) return res.status(400).json({ error: "Bad character id." });

    const result = await characters.deleteOne({ _id });
    // if nothing had that id, deletedCount is 0
    if (result.deletedCount === 0) {
        return res.status(404).json({ error: "Character not found." });
    }
    res.json({ deleted: true });
});

// start server

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});