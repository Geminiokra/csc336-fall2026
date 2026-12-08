let round = null;
let streak = 0;
let waiting = false;

// start new round of the game
async function newRound() {
    waiting = false;

    //clear previous round's data
    document.getElementById("message").textContent = "";
    document.getElementById("valueA").textContent = "";
    document.getElementById("valueB").textContent = "";

    let res = await fetch("/api/round");
    round = await res.json();

    //show question
    document.getElementById("question").textContent = "Which has the higher " + round.stat.replace("-", " ") + "?";

    // show both pokemon (stat hidden till guess made)
    document.getElementById("imgA").src = round.a.image;
    document.getElementById("nameA").textContent = round.a.name;
    document.getElementById("imgB").src = round.b.image;
    document.getElementById("nameB").textContent = round.b.name;
}

// called when player makes a guess
// either a or b
function guess(pick) {
    // if waiting for new round, ignore clicks
    if (waiting) {
        return;
    }
    waiting = true;

    // determine which pokemon was picked and which was not
    let picked = round.a;
    let other = round.b;
    if (pick === "b") {
        picked = round.b;
        other = round.a;
    }

    // reveal both values
    document.getElementById("valueA").textContent = round.a.value;
    document.getElementById("valueB").textContent = round.b.value;

    // check if guess was correct
    if (picked.value >= other.value) {
        streak++;
        document.getElementById("streak").textContent = streak;
        document.getElementById("message").textContent = "Correct!";
        setTimeout(newRound, 1200);
    } else {
        // wrong guess, game over
        document.getElementById("message").textContent = "Wrong!";
        setTimeout(gameOver, 1200);
    }
}

// game over, hide game and show game over screen with final streak
function gameOver() {
    document.getElementById("game").style.display = "none";
    document.getElementById("gameOver").style.display = "block";
    document.getElementById("finalStreak").textContent = streak;
}

// save score to database
async function saveScore() {
    let name = document.getElementById("playerName").value.trim();

    // must enter name
    if (!name) {
        alert("Please enter a name!");
        return;
    }

    // POST score as JSON to server
    await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name, streak: streak })
    });

    document.getElementById("saveMessage").textContent = "Score saved!";

    // refresh leaderboard
    loadLeaderboard();
}

// fetch top 10 scores from server and display in leaderboard
async function loadLeaderboard() {
    let res = await fetch("/api/leaderboard");
    let topScores = await res.json();

    let list = document.getElementById("leaderboard");
    list.innerHTML = "";

    for (let i = 0; i < topScores.length; i++) {
        let item = document.createElement("li");
        item.textContent = topScores[i].name + ": " + topScores[i].streak;
        list.appendChild(item);
    }
}

// reset game to play again
function playAgain() {
    streak = 0;
    document.getElementById("streak").textContent = 0;
    document.getElementById("playerName").value = "";
    document.getElementById("saveMessage").textContent = "";
    document.getElementById("gameOver").style.display = "none";
    document.getElementById("game").style.display = "block";
    newRound();
}

// run when page loads
newRound();
loadLeaderboard();