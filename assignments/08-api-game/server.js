import "dotenv/config";
import express from "express";
import { MongoClient, ObjectId } from "mongodb";

let app = express();
let port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));

let client = new MongoClient(process.env.MONGODB_URI);

await client.connect();
console.log("Connected to MongoDB");

// connection to database and collection

let database = client.db("pokemon-game");
let scores = database.collection("scores");

// stats to choose from for the game
let statNames = ["hp", "attack", "defense", "special-attack", "special-defense", "speed"];

async function getPokemon(statName) {
    // get random pokemon id between 1 and 1025
    let id = Math.floor(Math.random() * 1025) + 1;
    let res = await fetch("https://pokeapi.co/api/v2/pokemon/" + id);
    let data = await res.json();

    // find value of stat being compared
    let value = 0;
    for (let i = 0; i < data.stats.length; i++) {
        if (data.stats[i].stat.name === statName) {
            value = data.stats[i].base_stat;
        }
    }

    // return name, image, value of stat
    return {
        name: data.name,
        image: data.sprites.front_default,
        value: value
    };
}

// get a random round
// pick random stat and two random pokemon
app.get("/api/round", async (req, res) => {
    let stat = statNames[Math.floor(Math.random() * statNames.length)];
    let a = await getPokemon(stat);
    let b = await getPokemon(stat);

    res.json({ stat: stat, a: a, b: b });
});

// save score to database
app.post("/api/scores", async (req, res) => {
    let newScore = {
        name: req.body.name,
        streak: Number(req.body.streak), // store as number
    };

    await scores.insertOne(newScore);

    res.json({ message: "Saved: " + newScore.name });
});

// get top 10 scores from database
app.get("/api/leaderboard", async (req, res) => {
    let topScores = await scores.find({}).sort({ streak: -1 }).limit(10).toArray();

    res.json(topScores);
});


app.listen(port, () => {
    console.log("Server running at http://localhost:" + port);
});