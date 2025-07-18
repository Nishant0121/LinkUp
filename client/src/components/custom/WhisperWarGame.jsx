import React, { useState, useRef } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { useSocket } from "../../context/SocketContext";
import { useNavigate } from "react-router-dom";
import { Share2, Copy, Users, Clock, Trophy, Eye, EyeOff } from "lucide-react";

export const WhisperWarGame = ({ roomId }) => {
    const navigate = useNavigate();
    const { socket } = useSocket();
    const [gameState, setGameState] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [description, setDescription] = useState("");
    const [selectedPlayer, setSelectedPlayer] = useState(null);
    const [hasJoined, setHasJoined] = useState(false);
    const [showShareMenu, setShowShareMenu] = useState(false);
    const [copySuccess, setCopySuccess] = useState(false);
    const [showWord, setShowWord] = useState(false);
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

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopySuccess(true);
            setTimeout(() => setCopySuccess(false), 2000);
        });
    };

    const shareUrl = () => {
        const url = window.location.href;
        copyToClipboard(url);
    };

    const shareCode = () => {
        copyToClipboard(roomId);
    };

    if (!hasJoined) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 max-w-md w-full border border-white/20 shadow-2xl">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                            <Users className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-3xl font-bold text-white mb-2">Whisper War</h1>
                        <p className="text-white/70">The ultimate deception game</p>
                    </div>

                    <Button
                        onClick={joinGame}
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 transform hover:scale-105"
                    >
                        {loading ? "Joining..." : "Join Game"}
                    </Button>

                    {error && (
                        <div className="mt-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg">
                            <p className="text-red-300 text-sm">{error}</p>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    if (!gameState) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-white text-xl">Loading game...</p>
                </div>
            </div>
        );
    }

    const currentPlayer = gameState.players.find(p => p.userId === user._id);
    const isImposter = currentPlayer?.isImposter;

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-2xl">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-3xl font-bold text-white">Whisper War</h1>
                        <div className="text-white/70 text-sm">
                            Room: {roomId}
                        </div>
                    </div>

                    {gameState.gameState === "waiting" && (
                        <div className="text-center">
                            <div className="bg-white/5 rounded-xl p-6 mb-6">
                                <h2 className="text-2xl font-semibold text-white mb-4">Waiting Room</h2>
                                <div className="flex items-center justify-center gap-2 mb-4">
                                    <Users className="w-5 h-5 text-white/70" />
                                    <span className="text-white/70">Players joined: {gameState.players.length}/4</span>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                    {gameState.players.map(player => (
                                        <div key={player.userId} className="flex flex-col items-center">
                                            <div
                                                className="w-16 h-16 rounded-full border-4 border-white/20 shadow-lg mb-2"
                                                style={{ backgroundColor: player.color }}
                                            />
                                            <span className="text-white font-medium">Player {player.color}</span>
                                            {player.userId === user._id && (
                                                <span className="text-xs text-green-300 bg-green-500/20 px-2 py-1 rounded-full mt-1">
                                                    You
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                    {Array.from({ length: 4 - gameState.players.length }, (_, i) => (
                                        <div key={i} className="flex flex-col items-center">
                                            <div className="w-16 h-16 rounded-full border-4 border-dashed border-white/20 mb-2 flex items-center justify-center">
                                                <Users className="w-6 h-6 text-white/30" />
                                            </div>
                                            <span className="text-white/50">Waiting...</span>
                                        </div>
                                    ))}
                                </div>

                                {gameState.players.length < 4 && (
                                    <div className="space-y-4">
                                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                            <Button
                                                onClick={() => setShowShareMenu(!showShareMenu)}
                                                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-300 flex items-center gap-2"
                                            >
                                                <Share2 className="w-4 h-4" />
                                                Share Game
                                            </Button>
                                            <Button
                                                onClick={exitGame}
                                                className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-300"
                                            >
                                                Exit to Lobby
                                            </Button>
                                        </div>

                                        {showShareMenu && (
                                            <div className="bg-white/5 rounded-lg p-4 space-y-3">
                                                <div className="flex gap-2">
                                                    <Button
                                                        onClick={shareUrl}
                                                        className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-all duration-300 flex items-center gap-2"
                                                    >
                                                        <Copy className="w-4 h-4" />
                                                        Copy URL
                                                    </Button>
                                                    <Button
                                                        onClick={shareCode}
                                                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg transition-all duration-300 flex items-center gap-2"
                                                    >
                                                        <Copy className="w-4 h-4" />
                                                        Copy Code
                                                    </Button>
                                                </div>
                                                {copySuccess && (
                                                    <p className="text-green-300 text-sm text-center">Copied to clipboard!</p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {gameState.players.length === 4 && (
                                    <div className="text-center">
                                        <div className="flex items-center justify-center gap-2 text-green-300">
                                            <Clock className="w-5 h-5" />
                                            <span className="text-lg font-semibold">Game starting soon...</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {gameState.gameState === "wordAssignment" && (
                        <div className="text-center">
                            <div className="bg-white/5 rounded-xl p-6">
                                <h2 className="text-2xl font-semibold text-white mb-6">Your Secret Word</h2>
                                <div className="bg-white/10 rounded-lg p-6 mb-6">
                                    <div className="flex items-center justify-center gap-4 mb-4">
                                        <Button
                                            onClick={() => setShowWord(!showWord)}
                                            className="bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-all duration-300 flex items-center gap-2"
                                        >
                                            {showWord ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            {showWord ? "Hide Word" : "Show Word"}
                                        </Button>
                                    </div>
                                    {showWord && (
                                        <p className="text-3xl font-bold text-white mb-4">{currentPlayer?.word}</p>
                                    )}
                                </div>
                                {isImposter && (
                                    <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 mb-4">
                                        <p className="text-red-300 font-semibold">🎭 You are the imposter! Try to blend in.</p>
                                    </div>
                                )}
                                <p className="text-white/70">Memorize your word and wait for the game to advance...</p>
                            </div>
                        </div>
                    )}

                    {gameState.gameState === "describing" && (
                        <div className="text-center">
                            <div className="bg-white/5 rounded-xl p-6">
                                <h2 className="text-2xl font-semibold text-white mb-6">Describe Your Word</h2>
                                <div className="max-w-lg mx-auto">
                                    <textarea
                                        className="w-full p-4 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                                        rows="4"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="Describe your word without saying it directly..."
                                    />
                                    <Button
                                        onClick={submitDescription}
                                        disabled={!description.trim()}
                                        className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 rounded-lg transition-all duration-300 disabled:opacity-50"
                                    >
                                        Submit Description
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}

                    {gameState.gameState === "voting" && (
                        <div className="text-center">
                            <div className="bg-white/5 rounded-xl p-6">
                                <h2 className="text-2xl font-semibold text-white mb-6">Who is the Imposter?</h2>

                                {/* Display all descriptions */}
                                <div className="mb-8 space-y-4">
                                    {gameState.players.map(player => {
                                        const playerDescription = gameState.descriptions?.find(
                                            desc => desc.playerId.toString() === player.userId.toString()
                                        );

                                        return (
                                            <div
                                                key={player.userId}
                                                className={`p-4 rounded-lg ${player.userId === user._id ? 'bg-purple-500/20' : 'bg-white/5'}`}
                                            >
                                                <div className="flex items-center gap-3 mb-2">
                                                    <div
                                                        className="w-8 h-8 rounded-full border-2 border-white/20"
                                                        style={{ backgroundColor: player.color }}
                                                    />
                                                    <span className="text-white font-medium">
                                                        Player {player.color}
                                                        {player.userId === user._id && (
                                                            <span className="ml-2 text-xs text-green-300 bg-green-500/20 px-2 py-1 rounded-full">
                                                                You
                                                            </span>
                                                        )}
                                                    </span>
                                                </div>
                                                <div className="text-left">
                                                    {playerDescription ? (
                                                        <p className="text-white/80 italic">"{playerDescription.description}"</p>
                                                    ) : (
                                                        <p className="text-white/50 italic">No description submitted</p>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Voting interface */}
                                <h3 className="text-xl font-semibold text-white mb-4">Cast Your Vote</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 max-w-2xl mx-auto">
                                    {gameState.players
                                        .filter(p => p.userId !== user._id)
                                        .map(player => (
                                            <Card
                                                key={player.userId}
                                                className={`p-4 cursor-pointer transition-all duration-300 hover:scale-105 ${selectedPlayer === player.userId
                                                    ? "bg-purple-600/50 border-2 border-purple-400"
                                                    : "bg-white/10 border border-white/20 hover:bg-white/20"
                                                    }`}
                                                onClick={() => setSelectedPlayer(player.userId)}
                                            >
                                                <div
                                                    className="w-12 h-12 rounded-full mx-auto mb-2 border-2 border-white/20"
                                                    style={{ backgroundColor: player.color }}
                                                />
                                                <p className="text-white font-medium">Player {player.color}</p>
                                            </Card>
                                        ))}
                                </div>
                                <Button
                                    onClick={submitVote}
                                    disabled={!selectedPlayer}
                                    className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-300 disabled:opacity-50"
                                >
                                    Submit Vote
                                </Button>
                            </div>
                        </div>
                    )}

                    {gameState.gameState === "results" && (
                        <div className="text-center">
                            <div className="bg-white/5 rounded-xl p-6">
                                <h2 className="text-2xl font-semibold text-white mb-6">Round Results</h2>
                                <div className="bg-white/10 rounded-lg p-4 mb-6">
                                    <p className="text-lg text-white mb-2">
                                        The imposter was:{" "}
                                        <span
                                            className="font-bold"
                                            style={{ color: gameState.players.find(p => p.isImposter)?.color }}
                                        >
                                            Player {gameState.players.find(p => p.isImposter)?.color}
                                        </span>
                                    </p>
                                    <div className={`p-3 rounded-lg ${gameState.lastRoundWinner === "players"
                                        ? "bg-green-500/20 border border-green-500/50"
                                        : "bg-red-500/20 border border-red-500/50"
                                        }`}>
                                        <p className={`text-lg font-semibold ${gameState.lastRoundWinner === "players" ? "text-green-300" : "text-red-300"
                                            }`}>
                                            {gameState.lastRoundWinner === "players"
                                                ? "🎉 Players guessed correctly!"
                                                : "🎭 The imposter fooled everyone!"}
                                        </p>
                                    </div>
                                </div>

                                <div className="bg-white/10 rounded-lg p-4 mb-6">
                                    <p className="text-white/70 mb-2">Round {gameState.currentRound} of {gameState.totalRounds}</p>
                                    <div className="space-y-2">
                                        {gameState.players.map(player => (
                                            <div key={player.userId} className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        className="w-4 h-4 rounded-full"
                                                        style={{ backgroundColor: player.color }}
                                                    />
                                                    <span className="text-white">Player {player.color}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Trophy className="w-4 h-4 text-yellow-400" />
                                                    <span className="text-white font-semibold">{player.score}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="text-center">
                                    {gameState.currentRound < gameState.totalRounds ? (
                                        <p className="text-green-300 font-semibold">Next round starting soon...</p>
                                    ) : (
                                        <p className="text-blue-300 font-semibold">Final results coming soon...</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {gameState?.gameState === "completed" && (
                        <div className="text-center">
                            <div className="bg-white/5 rounded-xl p-6">
                                <h2 className="text-3xl font-bold text-white mb-6">🎉 Game Over!</h2>
                                <div className="bg-white/10 rounded-lg p-6 mb-6">
                                    <h3 className="text-xl font-semibold text-white mb-4">Final Scores</h3>
                                    <div className="space-y-3">
                                        {gameState.players
                                            .sort((a, b) => b.score - a.score)
                                            .map((player, index) => (
                                                <div key={player.userId} className={`flex items-center justify-between p-3 rounded-lg ${index === 0 ? "bg-yellow-500/20 border border-yellow-500/50" : "bg-white/5"
                                                    }`}>
                                                    <div className="flex items-center gap-3">
                                                        <div className="text-2xl">
                                                            {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "🏅"}
                                                        </div>
                                                        <div
                                                            className="w-6 h-6 rounded-full"
                                                            style={{ backgroundColor: player.color }}
                                                        />
                                                        <span className="text-white font-medium">Player {player.color}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Trophy className="w-5 h-5 text-yellow-400" />
                                                        <span className="text-white font-bold text-lg">{player.score}</span>
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                    <Button
                                        onClick={continueGame}
                                        className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
                                    >
                                        Play Again
                                    </Button>
                                    <Button
                                        onClick={exitGame}
                                        className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
                                    >
                                        Exit to Lobby
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};