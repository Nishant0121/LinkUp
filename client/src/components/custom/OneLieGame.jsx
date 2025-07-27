import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../../context/SocketContext';

// Import all the modular components
import JoinScreen from './OneLie/JoinScreen';
import MatchmakingScreen from './OneLie/MatchmakingScreen';
import WaitingRoom from './OneLie/WaitingRoom';
import StatementSubmission from './OneLie/StatementSubmission';
import VotingScreen from './OneLie/VotingScreen';
import BetweenRounds from './OneLie/BetweenRounds';
import GameOverScreen from './OneLie/GameOverScreen';
import WaitingForTurn from './OneLie/WaitingForTurn';

const OneLieGame = ({ roomId }) => {
    const { socket } = useSocket();
    const user = JSON.parse(localStorage.getItem('user'));
    const navigate = useNavigate();

    // Game state
    const [gameState, setGameState] = useState(null);
    const [inMatchmaking, setInMatchmaking] = useState(false);
    const [isInRoom, setIsInRoom] = useState(false);
    const [hasJoined, setHasJoined] = useState(false);

    // Player's input state
    const [statements, setStatements] = useState(['', '', '']);
    const [lieIndex, setLieIndex] = useState(null);
    const [voteIndex, setVoteIndex] = useState(null);

    // Current round state
    const [currentPlayer, setCurrentPlayer] = useState(null);
    const [currentStatements, setCurrentStatements] = useState(null);

    // UI state
    const [revealedLie, setRevealedLie] = useState(null);
    const [leaderboard, setLeaderboard] = useState(null);
    const [isBetweenRounds, setIsBetweenRounds] = useState(false);

    useEffect(() => {
        if (!socket || !user || !hasJoined) return;

        console.log("[Socket Setup] Joining matchmaking or room listeners...");

        const handleGameUpdate = (game) => {
            console.log("[Game Update] Full game state received", game);
            setGameState(game);

            // Reset voting state when new statements are submitted
            if (game.statements[game.currentRound - 1]?.playerId !== currentPlayer) {
                setVoteIndex(null);
            }
        };

        const handleGameOver = ({ leaderboard }) => {
            console.log("[Game Over] Final Leaderboard", leaderboard);
            setLeaderboard(leaderboard);
            setGameState(prev => ({ ...prev, status: "finished" }));
        };

        const handleRevealLie = ({ lieIndex, scores }) => {
            console.log(`[Round Reveal] Lie was statement ${lieIndex + 1}`);
            setRevealedLie(lieIndex);
            setLeaderboard(scores);
            setIsBetweenRounds(true);

            setTimeout(() => {
                setRevealedLie(null);
                setIsBetweenRounds(false);
            }, 3000);
        };

        // Matchmaking events
        socket.on('oneLie:waitingForMatch', () => {
            console.log("[Matchmaking] Waiting for more players...");
            setInMatchmaking(true);
        });

        socket.on('oneLie:matchFound', ({ roomId }) => {
            console.log(`[Matchmaking] Match found! Room ID: ${roomId}`);
            setIsInRoom(true);
            setInMatchmaking(false);
            navigate(`/app/onelie/${roomId}`);
        });

        // Game events
        socket.on('oneLie:gameUpdate', handleGameUpdate);

        socket.on('oneLie:gameStarted', (game) => {
            console.log("[Game Started]", game);
            setGameState(game);
        });

        socket.on('oneLie:submitStatements', () => {
            console.log("[Your Turn] You must submit statements now");
            setCurrentPlayer(user._id);
        });

        socket.on('oneLie:statementsSubmitted', ({ currentPlayerId, statements }) => {
            console.log("[Statements Submitted] from", currentPlayerId, statements);
            setCurrentPlayer(currentPlayerId);
            setCurrentStatements(statements);
            setStatements(['', '', '']);
            setLieIndex(null);
        });

        socket.on('oneLie:vote', ({ statements, currentPlayerId }) => {
            console.log("[Voting Time] Statements to guess:", statements);
            setCurrentPlayer(currentPlayerId);
            setCurrentStatements(statements);
        });

        socket.on('oneLie:voteUpdate', (game) => {
            console.log("[Vote Update] Game state after vote:", game);
            setGameState(game);
        });

        socket.on('oneLie:revealLie', handleRevealLie);

        socket.on('oneLie:roundStarted', (game) => {
            console.log("[Round Started]", game);
            setGameState(game);
            setCurrentPlayer(game.players[game.currentPlayerIndex]?.userId);
            setCurrentStatements(null);
            setVoteIndex(null);
            setRevealedLie(null);
            setLeaderboard(null);
            setIsBetweenRounds(false);
        });

        socket.on('oneLie:gameOver', handleGameOver);

        socket.on('oneLie:error', (error) => {
            console.error("[Game Error]", error);
        });

        return () => {
            socket.off('oneLie:waitingForMatch');
            socket.off('oneLie:matchFound');
            socket.off('oneLie:gameUpdate', handleGameUpdate);
            socket.off('oneLie:gameStarted');
            socket.off('oneLie:submitStatements');
            socket.off('oneLie:statementsSubmitted');
            socket.off('oneLie:vote');
            socket.off('oneLie:voteUpdate');
            socket.off('oneLie:revealLie', handleRevealLie);
            socket.off('oneLie:roundStarted');
            socket.off('oneLie:gameOver', handleGameOver);
            socket.off('oneLie:error');
        };
    }, [socket, user, hasJoined, navigate, currentPlayer]);

    // Event handlers
    const handleJoinMatchmaking = () => {
        if (!socket || !user) return;
        socket.emit('oneLie:joinMatchmaking', {
            userId: user._id,
            username: user.username,
        });
        setHasJoined(true);
    };

    const handleJoinRoom = () => {
        if (!socket || !user || !roomId) return;
        socket.emit('oneLie:joinRoom', {
            roomId,
            userId: user._id,
            username: user.username,
        });
        setIsInRoom(true);
        setHasJoined(true);
    };

    const handleCancelMatchmaking = () => {
        socket.emit('oneLie:leaveMatchmaking', { userId: user._id });
        setInMatchmaking(false);
        setHasJoined(false);
        navigate('/app/onelie');
    };

    const handleStatementChange = (index, value) => {
        const newStatements = [...statements];
        newStatements[index] = value;
        setStatements(newStatements);
    };

    const handleSubmitStatements = () => {
        if (statements.some(s => !s)) return alert('Please fill all statements');
        if (lieIndex === null) return alert('Select the lie');

        console.log("[Submit] Submitting statements:", statements, "Lie Index:", lieIndex);
        socket.emit('oneLie:submitStatements', {
            roomId,
            playerId: user._id,
            statements,
            lieIndex,
        });
    };

    const handleVote = (index) => {
        console.log("[Vote] You voted for statement", index + 1);
        setVoteIndex(index);
        socket.emit("oneLie:submitVote", {
            roomId,
            voterId: user._id,
            votedIndex: index,
        });
    };

    const handleBackToHome = () => {
        console.log("[Leave] Leaving room", { roomId });
        socket.emit('oneLie:leaveRoom', { roomId });
        navigate('/app/onelie');
    };

    // Helper functions
    const getCurrentPlayerName = () => {
        return gameState?.players.find(p => p.userId === currentPlayer)?.username;
    };

    const getCurrentTurnPlayerName = () => {
        return gameState?.players[gameState.currentPlayerIndex]?.username;
    };

    // Render logic
    if (!hasJoined) {
        return (
            <JoinScreen
                roomId={roomId}
                onJoinRoom={handleJoinRoom}
                onJoinMatchmaking={handleJoinMatchmaking}
            />
        );
    }

    if (inMatchmaking) {
        return (
            <MatchmakingScreen
                onCancel={handleCancelMatchmaking}
            />
        );
    }

    if (!isInRoom) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
                <div className="text-white text-xl">Connecting to game...</div>
            </div>
        );
    }

    if (!gameState) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
                <div className="text-white text-xl">Loading game...</div>
            </div>
        );
    }

    if (gameState.status === 'waiting') {
        return <WaitingRoom gameState={gameState} />;
    }

    if (gameState.status === 'finished') {
        return (
            <GameOverScreen
                gameState={gameState}
                onBackToHome={handleBackToHome}
            />
        );
    }

    if (isBetweenRounds) {
        return (
            <BetweenRounds
                revealedLie={revealedLie}
                leaderboard={leaderboard}
            />
        );
    }

    // Player's turn to submit statements
    if (currentPlayer === user._id && !currentStatements && gameState?.status !== 'finished') {
        return (
            <StatementSubmission
                statements={statements}
                onStatementChange={handleStatementChange}
                lieIndex={lieIndex}
                onLieIndexChange={setLieIndex}
                onSubmit={handleSubmitStatements}
            />
        );
    }

    // Voting phase
    if (currentStatements && currentPlayer !== user._id && !isBetweenRounds) {
        return (
            <VotingScreen
                currentStatements={currentStatements}
                currentPlayerName={getCurrentPlayerName()}
                voteIndex={voteIndex}
                onVote={handleVote}
                revealedLie={revealedLie}
                isBetweenRounds={isBetweenRounds}
            />
        );
    }

    // Default waiting state
    return (
        <WaitingForTurn
            gameState={gameState}
            currentPlayerName={getCurrentTurnPlayerName()}
        />
    );
};

export default OneLieGame;