import "dotenv/config";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const characters = client.db("final").collection("characters");

// Clear out anything from an earlier run so running this again doesn't add duplicates
await characters.deleteMany({});

// Unique index on name. Collation strength 2 makes it case-insensitive,
// so "Thorin" and "thorin" count as the same name.
// This must match the index in server.js exactly.
await characters.createIndex(
    { name: 1 },
    { unique: true, name: "unique_name", collation: { locale: "en", strength: 2 } }
);

// Starting characters. hp starts at maxHp; inventory is an array of { name, qty }.
await characters.insertMany([
    {
        name: "Thorin",
        className: "Fighter",
        hp: 24,
        maxHp: 24,
        inventory: [
            { name: "Longsword", qty: 1 },
            { name: "Healing Potion", qty: 2 }
        ]
    },
    {
        name: "Elara",
        className: "Wizard",
        hp: 10,
        maxHp: 14,
        inventory: [
            { name: "Spellbook", qty: 1 },
            { name: "Candle", qty: 5 }
        ]
    },
    {
        name: "Pip",
        className: "Rogue",
        hp: 4,
        maxHp: 18,
        inventory: [
            { name: "Lockpicks", qty: 1 },
            { name: "Dagger", qty: 3 }
        ]
    }
]);

console.log("Database filled");
await client.close();