const WORDS = [
  "apple",
  "banana",
  "car",
  "dog",
  "house",
  "tree",
  "sun",
  "moon",
  "computer",
  "phone",
  "water",
  "fire",
  "mountain",
  "river",
  "ocean",
];

const registerSketchHandlers = (io, socket, rooms) => {
  const getRandomWord = () => WORDS[Math.floor(Math.random() * WORDS.length)];

  const joinSketchRoom = ({ roomId }) => {
    socket.join(roomId);
    socket.roomId = roomId;

    // Initialize room if it doesn't exist
    if (!rooms[roomId]) {
      rooms[roomId] = {
        users: {},
        currentWord: "",
        currentDrawer: null,
        scores: {},
        hasGuessed: {},
      };
    }

    // Add user to room
    rooms[roomId].users[socket.id] = {
      username: socket.username,
      isDrawing: false,
    };

    // Initialize score if new user
    if (!rooms[roomId].scores[socket.username]) {
      rooms[roomId].scores[socket.username] = 0;
    }

    // Notify room
    io.to(roomId).emit("room-update", {
      users: Object.values(rooms[roomId].users),
      scores: rooms[roomId].scores,
    });
  };

  const leaveSketchRoom = ({ roomId }) => {
    if (rooms[roomId]) {
      delete rooms[roomId].users[socket.id];

      // If drawer leaves, assign new drawer
      if (rooms[roomId].currentDrawer === socket.id) {
        assignNewDrawer(roomId);
      }

      io.to(roomId).emit("room-update", {
        users: Object.values(rooms[roomId].users),
        scores: rooms[roomId].scores,
      });
    }
    socket.leave(roomId);
  };

  const assignNewDrawer = (roomId) => {
    const room = rooms[roomId];
    if (!room || Object.keys(room.users).length === 0) return;

    const userIds = Object.keys(room.users);
    const newDrawerId = userIds[Math.floor(Math.random() * userIds.length)];

    room.currentDrawer = newDrawerId;
    room.currentWord = getRandomWord();
    room.hasGuessed = {};

    // Update all users
    userIds.forEach((id) => {
      const isDrawer = id === newDrawerId;
      room.users[id].isDrawing = isDrawer;
      io.to(id).emit("assign-drawer", {
        isDrawer,
        word: isDrawer ? room.currentWord : "",
      });
    });

    io.to(roomId).emit("update-game-state", "drawing");
  };

  const startNewRound = ({ roomId }) => {
    if (rooms[roomId]) {
      assignNewDrawer(roomId);
    }
  };

  const handleDrawData = (data) => {
    const { roomId, ...drawData } = data;
    socket.to(roomId).emit("draw-data", drawData);
  };

  const handleSubmitGuess = ({ guess, roomId }) => {
    const room = rooms[roomId];
    if (!room || socket.id === room.currentDrawer) return;

    const isCorrect =
      guess.trim().toLowerCase() === room.currentWord.toLowerCase();

    if (isCorrect && !room.hasGuessed[socket.id]) {
      room.hasGuessed[socket.id] = true;
      room.scores[socket.username] = (room.scores[socket.username] || 0) + 10;

      io.to(roomId).emit("correct-guess", {
        username: socket.username,
        guess,
        scores: room.scores,
      });

      // Check if all users have guessed
      const allGuessed = Object.keys(room.users).every(
        (id) => id === room.currentDrawer || room.hasGuessed[id]
      );

      if (allGuessed) {
        setTimeout(() => assignNewDrawer(roomId), 3000);
      }
    } else {
      socket.emit("guess-result", { correct: false });
    }
  };

  socket.on("join-sketch-room", joinSketchRoom);
  socket.on("leave-sketch-room", leaveSketchRoom);
  socket.on("start-new-round", startNewRound);
  socket.on("draw-data", handleDrawData);
  socket.on("submit-guess", handleSubmitGuess);
};

module.exports = registerSketchHandlers;
