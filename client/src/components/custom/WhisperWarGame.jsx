import React, { useState, useRef } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { useSocket } from "../../context/SocketContext";
import { useNavigate } from "react-router-dom";

export const WhisperWarGame = ({ roomId }) => {
    const navigate = useNavigate();
    const { socket } = useSocket();
    const [gameState, setGameState] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [description, setDescription] = useState("");
    const [selectedPlayer, setSelectedPlayer] = useState(null);
    const [hasJoined, setHasJoined] = useState(false);
    const listenersAttached = useRef(false);

    const user = JSON.parse(localStorage.getItem("user"));

    const handleStateUpdate = (game) => {
        console.log("Game state updated:", game);
        setGameState(game);
        setLoading(false);
    };

    const handleError = (error) => {
        console.error("Game error:", error);
        setError(error.message);
        setLoading(false);
    };

    const handleExitToLobby = () => {
        navigate('/app');
    };

    const joinGame = () => {
        if (!socket || !user || !roomId) return;
        setLoading(true);

        if (!listenersAttached.current) {
            socket.on("whisperwar_state_update", handleStateUpdate);
            socket.on("whisperwar_error", handleError);
            socket.on("whisperwar_exit_to_lobby", handleExitToLobby);
            listenersAttached.current = true;
        }

        socket.emit("join_whisper_war", { roomId, userId: user._id });
        setHasJoined(true);
    };

    const continueGame = () => {
        window.location.reload();
    };

    const exitGame = () => {
        if (socket) {
            socket.emit("whisperwar_leave_room", { roomId });
        }
        navigate('/app');
    };

    const submitDescription = () => {
        if (!description.trim()) return;
        socket.emit("whisperwar_submit_description", {
            roomId,
            userId: user._id,
            description
        });
        setDescription("");
    };

    const submitVote = () => {
        if (!selectedPlayer) return;
        socket.emit("whisperwar_submit_vote", {
            roomId,
            voterId: user._id,
            suspectId: selectedPlayer
        });
        setSelectedPlayer(null);
    };

    if (!hasJoined) {
        return (
            <div className="p-4">
                <h1 className="text-2xl font-bold mb-4">Whisper War</h1>
                <Button onClick={joinGame}>Join Game</Button>
                {error && <p className="text-red-500 mt-2">{error}</p>}
            </div>
        );
    }

    if (!gameState) {
        return <div className="p-4">Loading game...</div>;
    }

    const currentPlayer = gameState.players.find(p => p.userId === user._id);
    const isImposter = currentPlayer?.isImposter;

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold mb-4">Whisper War</h1>

            {gameState.gameState === "waiting" && (
                <div>
                    <h2 className="text-xl font-semibold mb-2">Waiting Room</h2>
                    <p>Players joined: {gameState.players.length}/4</p>

                    <div className="flex gap-4 my-4">
                        {gameState.players.map(player => (
                            <div key={player.userId} className="flex flex-col items-center">
                                <div className="w-10 h-10 rounded-full" style={{ backgroundColor: player.color }} />
                                <span className="mt-2">Player {player.color}</span>
                                {player.userId === user._id && <span className="text-xs">(You)</span>}
                            </div>
                        ))}
                    </div>

                    {gameState.players.length < 4 ? (
                        <Button onClick={exitGame} className="bg-red-600 hover:bg-red-700">
                            Exit to Lobby
                        </Button>
                    ) : (
                        <p className="text-green-500">Game will start automatically...</p>
                    )}
                </div>
            )}

            {gameState.gameState === "wordAssignment" && (
                <div>
                    <h2 className="text-xl font-semibold mb-2">Your Word:</h2>
                    <p className="text-lg mb-4">{currentPlayer?.word}</p>
                    {isImposter && <p className="text-red-500">You are the imposter! Try to blend in.</p>}
                    <p>Wait for the game to advance to the next phase...</p>
                </div>
            )}

            {gameState.gameState === "describing" && (
                <div>
                    <h2 className="text-xl font-semibold mb-2">Describe your word:</h2>
                    <textarea
                        className="w-full p-2 border rounded mb-2"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe your word without saying it directly"
                    />
                    <Button onClick={submitDescription}>Submit Description</Button>
                </div>
            )}

            {gameState.gameState === "voting" && (
                <div>
                    <h2 className="text-xl font-semibold mb-2">Who is the imposter?</h2>
                    <div className="grid grid-cols-2 gap-2 mb-4">
                        {gameState.players
                            .filter(p => p.userId !== user._id)
                            .map(player => (
                                <Card
                                    key={player.userId}
                                    className={`p-3 cursor-pointer ${selectedPlayer === player.userId ? "bg-gray-200" : ""}`}
                                    onClick={() => setSelectedPlayer(player.userId)}
                                >
                                    <div
                                        className="w-6 h-6 rounded-full mb-2"
                                        style={{ backgroundColor: player.color }}
                                    />
                                    <p>Player {player.color}</p>
                                </Card>
                            ))}
                    </div>
                    <Button onClick={submitVote} disabled={!selectedPlayer}>
                        Submit Vote
                    </Button>
                </div>
            )}

            {gameState.gameState === "results" && (
                <div>
                    <h2 className="text-xl font-semibold mb-2">Round Results</h2>
                    <p className="text-lg mb-2">
                        The imposter was: <span style={{ color: gameState.players.find(p => p.isImposter)?.color }}>
                            Player {gameState.players.find(p => p.isImposter)?.color}
                        </span>
                    </p>
                    <p className="text-lg mb-4">
                        {gameState.lastRoundWinner === "players"
                            ? "Players guessed correctly!"
                            : "The imposter fooled everyone!"}
                    </p>
                    <p className="text-lg mb-2">Round {gameState.currentRound} of {gameState.totalRounds}</p>
                    <p className="text-lg mb-4">Scores:</p>
                    <ul className="list-disc pl-5 mb-4">
                        {gameState.players.map(player => (
                            <li key={player.userId}>
                                Player {player.color}: {player.score} points
                            </li>
                        ))}
                    </ul>
                    {gameState.currentRound < gameState.totalRounds ? (
                        <p className="text-green-500">Next round starting soon...</p>
                    ) : (
                        <p className="text-green-500">Final results coming soon...</p>
                    )}
                </div>
            )}

            {gameState?.gameState === "completed" && (
                <div>
                    <h2 className="text-xl font-semibold mb-2">Game Over!</h2>
                    <p>Final scores:</p>
                    <ul className="list-disc pl-5 mb-4">
                        {gameState.players.map(player => (
                            <li key={player.userId}>
                                Player {player.color}: {player.score} points
                            </li>
                        ))}
                    </ul>

                    <div className="flex gap-4 mt-6">
                        <Button
                            onClick={continueGame}
                            className="bg-green-600 hover:bg-green-700"
                        >
                            Play Again
                        </Button>
                        <Button
                            onClick={exitGame}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            Exit to Lobby
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};
