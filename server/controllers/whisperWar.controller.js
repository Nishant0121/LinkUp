import WhisperWarGame from "../models/WhisperWarGame.model.js";
import Room from "../models/Room.model.js";
import User from "../models/User.model.js";
import UserModel from "../models/User.model.js";

export const COLORS = ["#FF5733", "#33FF57", "#3357FF", "#F033FF"];

// Initialize a new Whisper War game
export const createGame = async (req, res) => {
  try {
    const { roomId } = req.body;

    // Check if room exists
    const room = await Room.findById(roomId).populate("participants");
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    // Check if game already exists for this room
    const existingGame = await WhisperWarGame.findOne({ roomId });
    if (existingGame) {
      return res
        .status(400)
        .json({ message: "Game already exists for this room" });
    }

    // Create new game
    const game = new WhisperWarGame({
      roomId,
      players: room.participants.map((participant, index) => ({
        userId: participant._id,
        color: COLORS[index % COLORS.length],
        isImposter: false,
      })),
      gameState: "waiting",
    });

    await game.save();

    res.status(201).json(game);
  } catch (error) {
    console.error("Error creating Whisper War game:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Start the game and assign words
export const startGame = async (req, res) => {
  try {
    const { roomId } = req.body;

    const game = await WhisperWarGame.findOne({ roomId });
    if (!game) {
      return res.status(404).json({ message: "Game not found" });
    }

    // Check exactly 4 unique players
    if (game.players.length !== 4) {
      return res.status(400).json({
        message: "Need exactly 4 players to start",
        currentPlayers: game.players.length,
      });
    }

    // Check for duplicate players
    const playerIds = game.players.map((p) => p.userId.toString());
    const uniquePlayers = new Set(playerIds);
    if (uniquePlayers.size !== 4) {
      return res.status(400).json({ message: "Duplicate players detected" });
    }

    // Select random imposter
    const randomIndex = Math.floor(Math.random() * game.players.length);
    game.players.forEach((p, i) => {
      p.isImposter = i === randomIndex;
      p.word = p.isImposter ? game.words.imposterWord : game.words.mainWord;
    });

    game.gameState = "wordAssignment";
    await game.save();

    // Notify all players via socket
    io.to(`whisperwar_${roomId}`).emit("whisperwar_state_update", game);

    res.status(200).json(game);
  } catch (error) {
    console.error("Error starting Whisper War game:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Submit description
export const submitDescription = async (req, res) => {
  try {
    const { roomId, userId, description } = req.body;

    const game = await WhisperWarGame.findOne({ roomId });
    if (!game) {
      return res.status(404).json({ message: "Game not found" });
    }

    // Check if it's the describing phase
    if (game.gameState !== "describing") {
      return res.status(400).json({ message: "Not in describing phase" });
    }

    // Check if player has already submitted a description
    const existingDescription = game.descriptions.find(
      (d) => d.playerId.toString() === userId
    );
    if (existingDescription) {
      return res
        .status(400)
        .json({ message: "Already submitted description for this round" });
    }

    // Add description
    game.descriptions.push({
      playerId: userId,
      description,
    });

    // Check if all players have submitted descriptions
    if (game.descriptions.length === game.players.length) {
      game.gameState = "voting";
    }

    await game.save();

    res.status(200).json(game);
  } catch (error) {
    console.error("Error submitting description:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Submit vote
export const submitVote = async (req, res) => {
  try {
    const { roomId, voterId, suspectId } = req.body;

    const game = await WhisperWarGame.findOne({ roomId });
    if (!game) {
      return res.status(404).json({ message: "Game not found" });
    }

    // Check if it's the voting phase
    if (game.gameState !== "voting") {
      return res.status(400).json({ message: "Not in voting phase" });
    }

    // Check if player has already voted
    const existingVote = game.votes.find(
      (v) => v.voterId.toString() === voterId
    );
    if (existingVote) {
      return res.status(400).json({ message: "Already voted for this round" });
    }

    // Add vote
    game.votes.push({
      voterId,
      suspectId,
    });

    // Check if all players have voted
    if (game.votes.length === game.players.length) {
      game.gameState = "results";
      calculateResults(game);
    }

    await game.save();

    res.status(200).json(game);
  } catch (error) {
    console.error("Error submitting vote:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Add this to whisperWar.controller.js
export const getWaitingRooms = async () => {
  try {
    const games = await WhisperWarGame.find({
      gameState: "waiting",
    }).lean();

    const rooms = await Promise.all(
      games.map(async (game) => {
        const participantsInfo = await UserModel.find(
          {
            _id: { $in: game.players.map((p) => p.userId) },
          },
          "username avatar"
        );

        return {
          _id: game.roomId,
          participantsCount: game.players.length,
          participantsInfo: participantsInfo.map((user) => ({
            username: user.username,
            avatar: user.avatar,
          })),
          createdAt: game.createdAt,
        };
      })
    );

    return rooms;
  } catch (error) {
    console.error("Error fetching waiting rooms:", error);
    return [];
  }
};

// Helper function to calculate results
function calculateResults(game) {
  const imposter = game.players.find((p) => p.isImposter);
  const correctVotes = game.votes.filter(
    (v) => v.suspectId.toString() === imposter.userId.toString()
  ).length;

  if (correctVotes >= 2) {
    // Majority votes correctly
    game.players.forEach((p) => {
      if (!p.isImposter) p.score += 1;
    });
  } else {
    imposter.score += 1;
  }

  // Check if game should continue to next round
  if (game.currentRound < game.totalRounds) {
    game.currentRound += 1;
    game.gameState = "wordAssignment";
    game.descriptions = [];
    game.votes = [];

    // Select new imposter
    const newImposterIndex = Math.floor(Math.random() * game.players.length);
    game.players.forEach((p, i) => {
      p.isImposter = i === newImposterIndex;
      p.word = p.isImposter ? game.words.imposterWord : game.words.mainWord;
    });
  } else {
    game.gameState = "completed";
  }
}

export default {
  createGame,
  startGame,
  submitDescription,
  submitVote,
  getWaitingRooms,
};
