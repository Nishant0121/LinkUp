import Room from "../../models/Room.model.js";
import User from "../../models/User.model.js";
import WhisperWarGame from "../../models/WhisperWarGame.model.js";
import {
  COLORS,
  getWaitingRooms,
} from "../../controllers/whisperWar.controller.js";

const phaseTimeouts = new Map();

function clearPhaseTimeout(roomId) {
  if (phaseTimeouts.has(roomId)) {
    clearTimeout(phaseTimeouts.get(roomId));
    phaseTimeouts.delete(roomId);
  }
}

function setPhaseTimeout(roomId, callback, delay) {
  clearPhaseTimeout(roomId);
  const timeout = setTimeout(() => {
    phaseTimeouts.delete(roomId);
    callback();
  }, delay);
  phaseTimeouts.set(roomId, timeout);
}

const whisperWarHandlers = (io, socket) => {
  socket.userRooms = new Set();

  const emitWaitingRoomsUpdate = async () => {
    try {
      // First clean up any empty rooms
      const emptyGames = await WhisperWarGame.find({
        gameState: "waiting",
        "players.0": { $exists: false },
      });

      await Promise.all(
        emptyGames.map(async (game) => {
          await WhisperWarGame.deleteOne({ _id: game._id });
          io.in(`whisperwar_${game.roomId}`).socketsLeave(
            `whisperwar_${game.roomId}`
          );
        })
      );

      // Then get the updated list
      const waitingRooms = await getWaitingRooms();
      io.emit("whisperwar_waiting_rooms_update", waitingRooms);
    } catch (error) {
      console.error("Error emitting waiting rooms update:", error);
    }
  };

  socket.on("join_whisper_war", async ({ roomId, userId }) => {
    try {
      console.log(`User ${userId} joined whisper war room ${roomId}`);
      const userIdStr = userId.toString();
      const user = await User.findById(userIdStr);
      if (!user) {
        socket.emit("whisperwar_error", { message: "User not found" });
        return;
      }

      // let room = await Room.findById(roomId);
      // if (!room) {
      //   room = await Room.create({
      //     _id: roomId,
      //     roomType: "whisper_war",
      //     participants: [userIdStr],
      //   });
      // }

      let game = await WhisperWarGame.findOne({ roomId });
      if (!game) {
        try {
          game = await WhisperWarGame.create({
            roomId,
            players: [],
            gameState: "waiting",
          });
        } catch (err) {
          // Handle race condition where another socket created the game
          if (err.code === 11000) {
            game = await WhisperWarGame.findOne({ roomId });
          } else {
            throw err;
          }
        }
      } else if (game.gameState !== "waiting") {
        socket.emit("whisperwar_error", {
          message: "Game has already started",
        });
        return;
      }

      // Check if player already exists
      const playerExists = game.players.some(
        (p) => p.userId.toString() === userIdStr
      );
      console.log("players", game.players);
      if (playerExists) {
        socket.emit("whisperwar_state_update", game);
        return;
      }

      // Assign color to new player
      const colors = ["#FF5733", "#33FF57", "#3357FF", "#F033FF"];
      const assignedColors = new Set(game.players.map((p) => p.color));
      let color;
      for (const c of colors) {
        if (!assignedColors.has(c)) {
          color = c;
          break;
        }
      }

      const updatedGame = await WhisperWarGame.findOneAndUpdate(
        { _id: game._id },
        {
          $addToSet: {
            players: {
              userId: userIdStr,
              color,
              isImposter: false,
              score: 0,
            },
          },
        },
        { new: true }
      );

      // Join socket room
      socket.join(`whisperwar_${roomId}`);
      socket.userRooms.add(`whisperwar_${roomId}`);
      socket.userId = userIdStr;

      // Update all clients
      io.to(`whisperwar_${roomId}`).emit(
        "whisperwar_state_update",
        updatedGame
      );

      await emitWaitingRoomsUpdate();
      if (updatedGame.players.length === 4) {
        await startWhisperWarGame(roomId);
      }
    } catch (error) {
      console.error("Error joining Whisper War:", error);
      socket.emit("whisperwar_error", {
        message: "Error joining game",
        details: error.message,
      });
    }
  });

  socket.on(
    "whisperwar_submit_description",
    async ({ roomId, userId, description }) => {
      try {
        const game = await WhisperWarGame.findOne({ roomId });
        if (!game) {
          socket.emit("error", { message: "Game not found" });
          return;
        }

        if (game.gameState !== "describing") {
          socket.emit("error", { message: "Not in describing phase" });
          return;
        }

        // Check if player already submitted
        const existingDesc = game.descriptions.find(
          (d) => d.playerId.toString() === userId.toString()
        );
        if (existingDesc) return;

        game.descriptions.push({
          playerId: userId,
          description,
        });

        // Check if all descriptions are in
        if (game.descriptions.length === game.players.length) {
          clearPhaseTimeout(roomId);
          game.gameState = "voting";
          game.lastPhaseChange = new Date();
          await game.save();
          io.to(`whisperwar_${roomId}`).emit("whisperwar_state_update", game);
          setupGameTimers(roomId, game);
        } else {
          await game.save();
          io.to(`whisperwar_${roomId}`).emit("whisperwar_state_update", game);
        }
      } catch (error) {
        console.error("Error submitting description:", error);
        socket.emit("error", { message: "Error submitting description" });
      }
    }
  );

  socket.on(
    "whisperwar_submit_vote",
    async ({ roomId, voterId, suspectId }) => {
      try {
        const game = await WhisperWarGame.findOne({ roomId });
        if (!game) {
          socket.emit("error", { message: "Game not found" });
          return;
        }

        if (game.gameState !== "voting") {
          socket.emit("error", { message: "Not in voting phase" });
          return;
        }

        // Check if player already voted
        const existingVote = game.votes.find(
          (v) => v.voterId.toString() === voterId.toString()
        );
        if (existingVote) return;

        game.votes.push({
          voterId,
          suspectId,
        });

        // Check if all votes are in
        if (game.votes.length === game.players.length) {
          clearPhaseTimeout(roomId);
          const results = await calculateResults(game);
          if (results) {
            io.to(`whisperwar_${roomId}`).emit(
              "whisperwar_state_update",
              results
            );

            // Start results phase timer
            setTimeout(async () => {
              const currentGame = await WhisperWarGame.findById(game._id);
              if (!currentGame) return;

              if (currentGame.gameState === "completed") {
                await endGame(roomId);
              } else {
                await startWhisperWarGame(roomId);
              }
            }, 15000);
          }
        } else {
          await game.save();
          io.to(`whisperwar_${roomId}`).emit("whisperwar_state_update", game);
        }
      } catch (error) {
        console.error("Error submitting vote:", error);
        socket.emit("error", { message: "Error submitting vote" });
      }
    }
  );

  socket.on("disconnect", async () => {
    if (socket.userRooms) {
      for (const room of socket.userRooms) {
        try {
          const roomId = room.replace("whisperwar_", "");
          const userId = socket.userId;

          if (!userId) continue;

          // Remove player from game
          const game = await WhisperWarGame.findOne({ roomId });
          if (game) {
            game.players = game.players.filter(
              (p) => p.userId.toString() !== userId
            );

            await game.save();

            // Notify remaining players
            io.to(room).emit("whisperwar_state_update", game);

            // Clean up empty games
            if (game.players.length === 0) {
              await WhisperWarGame.deleteOne({ _id: game._id });
              io.in(room).socketsLeave(room);
            }
          }
        } catch (error) {
          console.error(`Error cleaning up room ${room}:`, error);
        }
      }
      // Force an immediate update of the waiting rooms list
      await emitWaitingRoomsUpdate();
    }
  });

  socket.on("whisperwar_leave_room", async ({ roomId }) => {
    try {
      const userId = socket.userId;
      if (!userId) return;

      const game = await WhisperWarGame.findOne({ roomId });
      if (game) {
        game.players = game.players.filter(
          (p) => p.userId.toString() !== userId
        );

        await game.save();

        // Leave the socket room
        socket.leave(`whisperwar_${roomId}`);
        socket.userRooms.delete(`whisperwar_${roomId}`);

        // Notify remaining players
        io.to(`whisperwar_${roomId}`).emit("whisperwar_state_update", game);

        // Clean up empty games
        if (game.players.length === 0) {
          await WhisperWarGame.deleteOne({ _id: game._id });
          io.in(`whisperwar_${roomId}`).socketsLeave(`whisperwar_${roomId}`);
        }
      }

      // Force an immediate update
      await emitWaitingRoomsUpdate();
    } catch (error) {
      console.error("Error leaving room:", error);
    }
  });

  socket.on("whisperwar_request_waiting_rooms", async () => {
    await emitWaitingRoomsUpdate();
  });

  async function startWhisperWarGame(roomId) {
    try {
      let game = await WhisperWarGame.findOne({ roomId });
      if (!game || game.players.length !== 4) return;

      const randomIndex = Math.floor(Math.random() * game.players.length);
      const wordPairs = [
        ["Beach", "Desert"],
        ["Hospital", "Clinic"],
        ["Lion", "Tiger"],
        ["Airplane", "Helicopter"],
        ["Chess", "Checkers"],
        ["Mountain", "Hill"],
        ["Guitar", "Ukulele"],
        ["Winter", "Autumn"],
        ["Apple", "Pear"],
        ["Police", "Security Guard"],
      ];
      const randomWordPair =
        wordPairs[Math.floor(Math.random() * wordPairs.length)];
      const bulkOps = [];

      // Reset all players
      game.players.forEach((_, index) => {
        bulkOps.push({
          updateOne: {
            filter: { _id: game._id },
            update: {
              $set: {
                [`players.${index}.isImposter`]: false,
                [`players.${index}.word`]: randomWordPair[0],
              },
            },
          },
        });
      });

      // Set the new imposter
      bulkOps.push({
        updateOne: {
          filter: { _id: game._id },
          update: {
            $set: {
              [`players.${randomIndex}.isImposter`]: true,
              [`players.${randomIndex}.word`]: randomWordPair[1],
              gameState: "wordAssignment",
              descriptions: [],
              votes: [],
              lastPhaseChange: new Date(),
            },
          },
        },
      });

      await WhisperWarGame.bulkWrite(bulkOps);
      const updatedGame = await WhisperWarGame.findById(game._id);

      io.to(`whisperwar_${roomId}`).emit(
        "whisperwar_state_update",
        updatedGame
      );
      setupGameTimers(roomId, updatedGame);
    } catch (error) {
      console.error("Error starting game:", error);
    }
  }

  function setupGameTimers(roomId, game) {
    if (game.gameState === "wordAssignment") {
      setPhaseTimeout(
        roomId,
        async () => {
          try {
            const updated = await WhisperWarGame.findOneAndUpdate(
              { _id: game._id },
              {
                gameState: "describing",
                lastPhaseChange: new Date(),
              },
              { new: true }
            );
            io.to(`whisperwar_${roomId}`).emit(
              "whisperwar_state_update",
              updated
            );
          } catch (error) {
            console.error("Error in word assignment phase:", error);
          }
        },
        10000
      );
    } else if (game.gameState === "describing") {
      setPhaseTimeout(
        roomId,
        async () => {
          try {
            const updated = await WhisperWarGame.findOneAndUpdate(
              { _id: game._id },
              {
                gameState: "voting",
                lastPhaseChange: new Date(),
              },
              { new: true }
            );
            io.to(`whisperwar_${roomId}`).emit(
              "whisperwar_state_update",
              updated
            );
          } catch (error) {
            console.error("Error in describing phase:", error);
          }
        },
        60000
      );
    } else if (game.gameState === "voting") {
      setPhaseTimeout(
        roomId,
        async () => {
          try {
            const results = await calculateResults(
              await WhisperWarGame.findById(game._id)
            );
            if (results) {
              io.to(`whisperwar_${roomId}`).emit(
                "whisperwar_state_update",
                results
              );

              // Results phase timer
              setTimeout(async () => {
                const currentGame = await WhisperWarGame.findById(game._id);
                if (!currentGame) return;

                if (currentGame.gameState === "completed") {
                  await endGame(roomId);
                } else {
                  await startWhisperWarGame(roomId);
                }
              }, 15000);
            }
          } catch (error) {
            console.error("Error in voting phase:", error);
          }
        },
        30000
      );
    }
  }

  async function endGame(roomId) {
    try {
      clearPhaseTimeout(roomId);

      // Get final scores
      const game = await WhisperWarGame.findOne({ roomId });
      if (!game) return;

      // Notify all players of final results
      io.to(`whisperwar_${roomId}`).emit("whisperwar_state_update", game);

      // Wait 15 seconds before cleaning up
      setTimeout(async () => {
        try {
          // Delete the room and game
          await Room.deleteOne({ _id: roomId });
          await WhisperWarGame.deleteOne({ _id: game._id });

          // Notify players game has ended
          io.to(`whisperwar_${roomId}`).emit("whisperwar_game_ended");

          // Leave the room
          io.in(`whisperwar_${roomId}`).socketsLeave(`whisperwar_${roomId}`);
        } catch (error) {
          console.error("Error cleaning up game:", error);
        }
      }, 15000);
    } catch (error) {
      console.error("Error ending game:", error);
    }
  }

  async function calculateResults(game) {
    console.log("Calculating results for game:", game._id);
    let retries = 3;

    while (retries > 0) {
      try {
        const freshGame = await WhisperWarGame.findById(game._id);
        if (!freshGame) return null;

        const imposter = freshGame.players.find((p) => p.isImposter);
        if (!imposter) throw new Error("No imposter found");

        const correctVotes = freshGame.votes.filter(
          (v) =>
            v.suspectId && v.suspectId.toString() === imposter.userId.toString()
        ).length;

        // Update scores
        const majorityCorrect =
          correctVotes >= Math.ceil(freshGame.players.length / 2);
        if (majorityCorrect) {
          freshGame.players.forEach((p) => {
            if (!p.isImposter) p.score += 1;
          });
          freshGame.lastRoundWinner = "players";
        } else {
          imposter.score += 1;
          freshGame.lastRoundWinner = "imposter";
        }

        // Prepare next round or end game
        if (freshGame.currentRound < freshGame.totalRounds) {
          freshGame.currentRound += 1;
          freshGame.gameState = "results";
          freshGame.lastPhaseChange = new Date();
        } else {
          freshGame.gameState = "completed";
          freshGame.lastPhaseChange = new Date();
        }

        const updatedGame = await WhisperWarGame.findOneAndUpdate(
          { _id: freshGame._id, __v: freshGame.__v },
          {
            $set: {
              players: freshGame.players,
              currentRound: freshGame.currentRound,
              gameState: freshGame.gameState,
              lastRoundWinner: freshGame.lastRoundWinner,
              lastPhaseChange: freshGame.lastPhaseChange,
              descriptions: [],
              votes: [],
            },
            $inc: { __v: 1 },
          },
          { new: true }
        );

        if (!updatedGame) throw new Error("Version conflict");

        console.log("Results calculated for game:", game._id);
        return updatedGame;
      } catch (error) {
        console.error(`Attempt ${4 - retries} failed:`, error.message);
        retries--;
        if (retries === 0) throw error;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }
  }
};

export default whisperWarHandlers;
