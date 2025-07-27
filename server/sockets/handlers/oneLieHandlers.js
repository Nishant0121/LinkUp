// server/sockets/handlers/oneLieHandlers.js
const OneLieGame = require("../../models/OneLieGame.model");
const oneLieController = require("../../controllers/oneLie.controller");

const waitingUsers = new Set();

const oneLieHandlers = (io, socket) => {
  const joinMatchmaking = async ({ userId, username }) => {
    try {
      console.log("Adding user to waiting list:", userId);
      waitingUsers.add({ userId, socketId: socket.id, username });
      socket.emit("oneLie:waitingForMatch");
      console.log("Current waiting users:", Array.from(waitingUsers));

      // Check if we can create a game (4 players needed)
      if (waitingUsers.size >= 4) {
        console.log("Sufficient users found, creating a game...");
        const users = Array.from(waitingUsers).slice(0, 4);

        // Create a random room ID
        const roomId = `onelie-${Math.random().toString(36).substr(2, 9)}`;

        // Create the game
        let game = await oneLieController.createGame(roomId);

        // Add all players to the game
        for (const user of users) {
          game = await oneLieController.addPlayer(
            roomId,
            user.userId,
            user.socketId,
            user.username
          );
        }

        // Remove matched users from waiting list
        users.forEach((user) => waitingUsers.delete(user));
        console.log("Updated waiting users:", Array.from(waitingUsers));

        // Notify all players and start the game
        users.forEach((user) => {
          const playerSocket = io.sockets.sockets.get(user.socketId);
          if (playerSocket) {
            playerSocket.join(roomId);
            playerSocket.emit("oneLie:matchFound", { roomId });
          }
        });

        // Start the game
        game = await oneLieController.startGame(roomId);
        io.to(roomId).emit("oneLie:gameStarted", game);

        // Notify first player to submit statements
        const currentPlayer = game.players[game.currentPlayerIndex];
        io.to(currentPlayer.socketId).emit("oneLie:submitStatements");
      }
    } catch (error) {
      console.error("Error in joinMatchmaking:", error);
      socket.emit("oneLie:error", "Failed to join matchmaking");
    }
  };

  const joinRoom = async ({ roomId, userId, username }) => {
    try {
      let game = await OneLieGame.findOne({ roomId });

      // Create a new game if not found
      if (!game) {
        game = await oneLieController.createGame(roomId);
      }

      // Add player to game if not already added
      const playerExists = game.players.some(
        (p) => p.userId.toString() === userId.toString()
      );
      if (!playerExists) {
        game = await oneLieController.addPlayer(
          roomId,
          userId,
          socket.id,
          username
        );
      }

      socket.join(roomId);
      io.to(roomId).emit("oneLie:gameUpdate", game);

      if (game.players.length === 4) {
        if (game.status === "waiting") {
          game = await oneLieController.startGame(roomId);
          io.to(roomId).emit("oneLie:gameStarted", game);

          // Notify first player to submit statements
          const currentPlayer = game.players[game.currentPlayerIndex];
          io.to(currentPlayer.socketId).emit("oneLie:submitStatements");
        }
      }
    } catch (error) {
      console.error(error);
      socket.emit("oneLie:error", "Failed to join room");
    }
  };

  const submitStatements = async ({
    roomId,
    playerId,
    statements,
    lieIndex,
  }) => {
    try {
      if (statements.length !== 3)
        throw new Error("You must provide exactly 3 statements");
      if (lieIndex < 0 || lieIndex > 2) throw new Error("Invalid lie index");

      const game = await oneLieController.submitStatements(
        roomId,
        playerId,
        statements,
        lieIndex
      );

      // Emit statements to all players
      io.to(roomId).emit("oneLie:statementsSubmitted", {
        game,
        currentPlayerId: playerId,
        statements,
      });

      // Notify other players to vote
      game.players.forEach((player) => {
        if (player.userId.toString() !== playerId.toString()) {
          io.to(player.socketId).emit("oneLie:vote", {
            statements,
            currentPlayerId: playerId,
          });
        }
      });
    } catch (error) {
      socket.emit("oneLie:error", error.message);
    }
  };

  const submitVote = async ({
    roomId,
    voterId,
    statementIndex,
    votedIndex,
  }) => {
    try {
      const game = await oneLieController.submitVote(
        roomId,
        voterId,
        statementIndex,
        votedIndex
      );

      // Emit vote update
      io.to(roomId).emit("oneLie:voteUpdate", game);

      // Check if all votes are in
      const currentRoundStatements = game.statements[game.currentRound - 1];
      if (currentRoundStatements.votes.length === game.players.length - 1) {
        // Reveal the lie
        io.to(roomId).emit("oneLie:revealLie", {
          lieIndex: currentRoundStatements.lieIndex,
          scores: game.players.map((p) => ({
            userId: p.userId,
            username: p.username,
            score: p.score,
          })),
        });

        // Add a delay before advancing to next round
        setTimeout(async () => {
          const updatedGame = await oneLieController.advanceRound(roomId);

          if (updatedGame.status === "finished") {
            const leaderboard = updatedGame.players
              .map((p) => ({
                userId: p.userId,
                username: p.username,
                score: p.score,
              }))
              .sort((a, b) => b.score - a.score);

            io.to(roomId).emit("oneLie:gameOver", { leaderboard });
          } else {
            const nextPlayer =
              updatedGame.players[updatedGame.currentPlayerIndex];
            io.to(nextPlayer.socketId).emit("oneLie:submitStatements");
            io.to(roomId).emit("oneLie:roundStarted", updatedGame);
          }
        }, 3000); // 3 second delay before next round
      }
    } catch (error) {
      socket.emit("oneLie:error", error.message);
    }
  };

  const leaveMatchmaking = async ({ userId }) => {
    try {
      console.log("Attempting to leave matchmaking:", userId);
      const userToRemove = Array.from(waitingUsers).find(
        (u) => u.userId === userId
      );
      if (userToRemove) {
        console.log("Found user in waiting list:", userToRemove);
        waitingUsers.delete(userToRemove);
        console.log("User left matchmaking:", userId);
        console.log("Remaining waiting users:", Array.from(waitingUsers));
      } else {
        console.log("User not found in waiting list:", userId);
      }
    } catch (error) {
      console.error("Error in leaveMatchmaking:", error);
    }
  };

  socket.on("oneLie:joinMatchmaking", joinMatchmaking);
  socket.on("oneLie:joinRoom", joinRoom);
  socket.on("oneLie:submitStatements", submitStatements);
  // === BACKEND: Updated vote handler ===
  // === BACKEND: Updated vote handler ===
  // Updated vote handler
  socket.on("oneLie:submitVote", async ({ roomId, voterId, votedIndex }) => {
    console.log(
      `Received vote from player ${voterId} for index ${votedIndex} in room ${roomId}`
    );
    try {
      const game = await OneLieGame.findOne({ roomId });
      if (!game) {
        console.log("Game not found");
        return;
      }

      // Get current round statements (should be currentRound - 1 since we start at 1)
      const currentRoundIndex = game.currentRound - 1;
      const currentStatements = game.statements[currentRoundIndex];

      if (!currentStatements) {
        console.error("No statements found for current round");
        return;
      }

      // Prevent duplicate votes and self-voting
      if (currentStatements.votes.some((v) => v.playerId.equals(voterId))) {
        console.log("Player already voted");
        return;
      }

      if (currentStatements.playerId.equals(voterId)) {
        console.log("Cannot vote for your own statements");
        return;
      }

      // Record the vote
      currentStatements.votes.push({
        playerId: voterId,
        votedIndex,
      });

      console.log(
        `Vote recorded - Total votes: ${currentStatements.votes.length}`
      );

      // Check if all players have voted (except the statement author)
      if (currentStatements.votes.length === game.players.length - 1) {
        console.log("All votes received for current round");

        // Update scores - give points to players who guessed correctly
        currentStatements.votes.forEach((vote) => {
          if (vote.votedIndex === currentStatements.lieIndex) {
            const voter = game.players.find((p) =>
              p.userId.equals(vote.playerId)
            );
            if (voter) {
              voter.score += 1;
              console.log(`Player ${voter.username} guessed correctly!`);
            }
          }
        });

        // Save the game state
        await game.save();

        // Reveal the lie to all players
        io.to(roomId).emit("oneLie:revealLie", {
          lieIndex: currentStatements.lieIndex,
          scores: game.players.map((p) => ({
            userId: p.userId,
            username: p.username,
            score: p.score,
          })),
        });

        // Wait before advancing to next round
        setTimeout(async () => {
          const nextPlayerIndex =
            (game.currentPlayerIndex + 1) % game.players.length;
          game.currentPlayerIndex = nextPlayerIndex;
          game.currentRound += 1;

          if (game.currentRound <= game.players.length) {
            // Prepare for next round
            await game.save();
            io.to(roomId).emit("oneLie:roundStarted", game);

            // Notify next player to submit statements
            const nextPlayer = game.players[nextPlayerIndex];
            io.to(nextPlayer.socketId).emit("oneLie:submitStatements");
          } else {
            // Game over
            game.status = "finished";
            await game.save();

            const leaderboard = game.players
              .map((p) => ({
                userId: p.userId,
                username: p.username,
                score: p.score,
              }))
              .sort((a, b) => b.score - a.score);

            io.to(roomId).emit("oneLie:gameOver", { leaderboard });
            io.to(roomId).emit("oneLie:gameUpdate", game); // Add this line
          }
        }, 3000);
      } else {
        // Just update the game state with the new vote
        await game.save();
        io.to(roomId).emit("oneLie:voteUpdate", game);
      }
    } catch (error) {
      console.error("Error in vote handler:", error);
      socket.emit("oneLie:error", "An error occurred while submitting vote.");
    }
  });

  socket.on("oneLie:leaveMatchmaking", leaveMatchmaking);
};

module.exports = oneLieHandlers;
