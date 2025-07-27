// server/controllers/oneLie.controller.js
const OneLieGame = require("../models/OneLieGame.model");
const User = require("../models/User.model");

const createGame = async (roomId) => {
  try {
    const game = new OneLieGame({ roomId });
    await game.save();
    return game;
  } catch (error) {
    throw error;
  }
};

const addPlayer = async (roomId, userId, socketId, username) => {
  try {
    const game = await OneLieGame.findOne({ roomId });
    if (!game) throw new Error("Game not found");

    const playerExists = game.players.some(
      (p) => p.userId.toString() === userId.toString()
    );
    if (!playerExists) {
      game.players.push({ userId, socketId, username, score: 0 });
      await game.save();
    }

    return game;
  } catch (error) {
    throw error;
  }
};

const startGame = async (roomId) => {
  try {
    const game = await OneLieGame.findOneAndUpdate(
      { roomId },
      { status: "in-progress", currentRound: 1 },
      { new: true }
    ).populate("players.userId");
    return game;
  } catch (error) {
    throw error;
  }
};

const submitStatements = async (roomId, playerId, statements, lieIndex) => {
  try {
    const game = await OneLieGame.findOne({ roomId });
    if (!game) throw new Error("Game not found");

    game.statements.push({
      playerId,
      statements,
      lieIndex,
      votes: [],
    });

    await game.save();
    return game;
  } catch (error) {
    throw error;
  }
};

const submitVote = async (roomId, voterId, statementIndex, votedIndex) => {
  try {
    const game = await OneLieGame.findOne({ roomId });
    if (!game) throw new Error("Game not found");

    const currentRoundStatements = game.statements[game.currentRound - 1];
    currentRoundStatements.votes.push({
      playerId: voterId,
      votedIndex,
    });

    // Check if all players have voted
    const allPlayersVoted =
      game.players.length === currentRoundStatements.votes.length + 1; // -1 for the current player

    if (allPlayersVoted) {
      // Calculate scores
      const lieIndex = currentRoundStatements.lieIndex;
      currentRoundStatements.votes.forEach((vote) => {
        if (vote.votedIndex === lieIndex) {
          const player = game.players.find(
            (p) => p.userId.toString() === vote.playerId.toString()
          );
          if (player) player.score += 1;
        }
      });

      // Move to next round or end game
      if (game.currentRound < game.players.length) {
        game.currentRound += 1;
        game.currentPlayerIndex =
          (game.currentPlayerIndex + 1) % game.players.length;
      } else {
        game.status = "finished";
      }
    }

    await game.save();
    return game;
  } catch (error) {
    throw error;
  }
};

const advanceRound = async (roomId) => {
  try {
    const game = await OneLieGame.findOne({ roomId });
    if (!game) throw new Error("Game not found");

    // Move to next round or end game
    if (game.currentRound < game.players.length) {
      game.currentRound += 1;
      game.currentPlayerIndex =
        (game.currentPlayerIndex + 1) % game.players.length;
    } else {
      game.status = "finished";
    }

    // Reset votes for the new round
    game.statements.push({
      playerId: game.players[game.currentPlayerIndex].userId,
      statements: [],
      lieIndex: null,
      votes: [],
    });

    await game.save();
    return game;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  createGame,
  addPlayer,
  startGame,
  submitStatements,
  submitVote,
  advanceRound,
};
