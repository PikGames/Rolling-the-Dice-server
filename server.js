import { Server } from "socket.io";
import { createServer } from "http";

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: { origin: "*" }
});

// 🔹 Game State (ONE shared game)
let scores = [0, 0];
let currentScore = 0;
let currentPlayer = 0;
let playing = true;

const sendState = () => {
  io.emit("state", {
    scores,
    currentScore,
    currentPlayer,
    playing
  });
};

io.on("connection", (socket) => {
  console.log("Player connected", socket.id);

  socket.emit("state", {
    scores,
    currentScore,
    currentPlayer,
    playing
  });

  socket.on("rollDice", () => {
    if (!playing) return;

    const dice = Math.trunc(Math.random() * 6) + 1;

    if (dice !== 1) {
      currentScore += dice;
    } else {
      currentScore = 0;
      currentPlayer = currentPlayer === 0 ? 1 : 0;
    }

    io.emit("dice", dice);
    sendState();
  });

  socket.on("hold", () => {
    if (!playing) return;

    scores[currentPlayer] += currentScore;
    currentScore = 0;

    if (scores[currentPlayer] >= 100) {
      playing = false;
    } else {
      currentPlayer = currentPlayer === 0 ? 1 : 0;
    }

    sendState();
  });

  socket.on("newGame", () => {
    scores = [0, 0];
    currentScore = 0;
    currentPlayer = 0;
    playing = true;
    sendState();
  });
});

httpServer.listen(3000, () =>
  console.log("Server running on http://localhost:3000")
);
