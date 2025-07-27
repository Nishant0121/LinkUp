import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../../context/SocketContext';

const OneLieGame = ({ roomId }) => {
    const { socket } = useSocket();
    const user = JSON.parse(localStorage.getItem('user'));
    const navigate = useNavigate();

    const [gameState, setGameState] = useState(null);
    const [inMatchmaking, setInMatchmaking] = useState(false);
    const [isInRoom, setIsInRoom] = useState(false);
    const [hasJoined, setHasJoined] = useState(false);

    const [statements, setStatements] = useState(['Helo', 'chalo', 'nigh na']);
    const [lieIndex, setLieIndex] = useState(null);
    const [voteIndex, setVoteIndex] = useState(null);

    const [currentPlayer, setCurrentPlayer] = useState(null);
    const [currentStatements, setCurrentStatements] = useState(null);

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
            setGameState(prev => ({ ...prev, status: "finished" })); // Force status to finished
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

        // Matchmaking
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
        socket.on('oneLie:gameUpdate', (game) => {
            console.log("[Game Update] Full game state received", game);
            setGameState(game);
        });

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

        socket.on('oneLie:revealLie', ({ lieIndex, scores }) => {
            console.log(`[Round Reveal] Lie was statement ${lieIndex + 1}`);
            setRevealedLie(lieIndex);
            setLeaderboard(scores);
            setIsBetweenRounds(true);

            setTimeout(() => {
                console.log("[Next Round Prep] Resetting UI for next round...");
                setRevealedLie(null);
                setCurrentStatements(null);
                setVoteIndex(null);
                setIsBetweenRounds(false);
            }, 3000);
        });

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
        socket.on('oneLie:gameUpdate', handleGameUpdate);
        socket.on('oneLie:revealLie', handleRevealLie);

        return () => {
            socket.off('oneLie:waitingForMatch');
            socket.off('oneLie:matchFound');
            socket.off('oneLie:gameUpdate');
            socket.off('oneLie:gameStarted');
            socket.off('oneLie:submitStatements');
            socket.off('oneLie:statementsSubmitted');
            socket.off('oneLie:vote');
            socket.off('oneLie:voteUpdate');
            socket.off('oneLie:revealLie');
            socket.off('oneLie:roundStarted');
            socket.off('oneLie:gameUpdate', handleGameUpdate);
            socket.off('oneLie:revealLie', handleRevealLie);
            socket.off('oneLie:gameOver', handleGameOver);
            socket.off('oneLie:error');
        };
    }, [socket, user, hasJoined, navigate]);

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


    if (gameState?.status === 'finished') {
        return (
            <div>
                <h2>Game Over!</h2>
                <h3>Leaderboard</h3>
                <ol>
                    {gameState.players
                        .sort((a, b) => b.score - a.score)
                        .map((player) => (
                            <li key={player.userId}>
                                {player.username} - {player.score} points
                            </li>
                        ))}
                </ol>
                <button onClick={() => navigate('/app/onelie')}>Back to Home</button>
            </div>
        );
    }


    // UI rendering

    if (!hasJoined) {
        return (
            <div className="join-screen">
                <h2>Welcome to One Lie!</h2>
                {roomId ? (
                    <button onClick={handleJoinRoom}>Join Room</button>
                ) : (
                    <button onClick={handleJoinMatchmaking}>Start Matchmaking</button>
                )}
            </div>
        );
    }

    if (inMatchmaking) {
        return (
            <div className="matchmaking-screen">
                <h2>Looking for players...</h2>
                <p>Waiting for 4 players to start the game</p>
                <div className="loading-spinner"></div>
                <button onClick={() => {
                    socket.emit('oneLie:leaveMatchmaking', { userId: user._id });
                    setInMatchmaking(false);
                    setHasJoined(false);
                    navigate('/app/onelie');
                }}>
                    Cancel Matchmaking
                </button>
            </div>
        );
    }

    if (!isInRoom) return <div>Connecting to game...</div>;
    if (!gameState) return <div>Loading game...</div>;

    if (gameState.status === 'waiting') {
        return (
            <div>
                <h2>Waiting for players...</h2>
                <p>{gameState.players.length}/4 joined</p>
                <ul>
                    {gameState.players.map(player => (
                        <li key={player.userId}>{player.username}</li>
                    ))}
                </ul>
            </div>
        );
    }

    if (leaderboard && gameState.status === 'finished') {
        return (
            <div>
                <h2>Game Over!</h2>
                <h3>Leaderboard</h3>
                <ol>
                    {leaderboard.map((player) => (
                        <li key={player.userId}>
                            {player.username} - {player.score} points
                        </li>
                    ))}
                </ol>
            </div>
        );
    }

    if (isBetweenRounds) {
        return (
            <div className="between-rounds">
                <h2>Round Complete!</h2>
                {revealedLie !== null && (
                    <p>The lie was statement {revealedLie + 1}!</p>
                )}
                <h3>Scores:</h3>
                <ul>
                    {leaderboard?.map(player => (
                        <li key={player.userId}>
                            {player.username}: {player.score}
                        </li>
                    ))}
                </ul>
                <p>Next round starting...</p>
            </div>
        );
    }

    if (currentPlayer === user._id && !currentStatements && gameState?.status !== 'finished') {
        return (
            <div>
                <h2>Your turn to submit 3 statements!</h2>
                {[0, 1, 2].map(index => (
                    <div key={index}>
                        <input
                            type="text"
                            value={statements[index]}
                            onChange={(e) => handleStatementChange(index, e.target.value)}
                            placeholder={`Statement ${index + 1}`}
                        />
                    </div>
                ))}
                <p>Select which one is a lie:</p>
                {[0, 1, 2].map(index => (
                    <div key={index}>
                        <input
                            type="radio"
                            id={`lie-${index}`}
                            name="lie"
                            checked={lieIndex === index}
                            onChange={() => setLieIndex(index)}
                        />
                        <label htmlFor={`lie-${index}`}>Statement {index + 1}</label>
                    </div>
                ))}
                <button onClick={handleSubmitStatements}>Submit</button>
            </div>
        );
    }

    if (currentStatements && currentPlayer !== user._id && !isBetweenRounds) {
        return (
            <div>
                <h2>Guess the lie:</h2>
                <p>{gameState.players.find(p => p.userId === currentPlayer)?.username}'s statements:</p>
                {currentStatements.map((statement, index) => (
                    <div key={index} className={
                        revealedLie !== null
                            ? index === revealedLie
                                ? "lie-revealed"
                                : "truth-revealed"
                            : ""
                    }>
                        <input
                            type="radio"
                            id={`vote-${index}`}
                            name="vote"
                            checked={voteIndex === index}
                            onChange={() => handleVote(index)}
                            disabled={voteIndex !== null || isBetweenRounds}
                        />
                        <label htmlFor={`vote-${index}`}>
                            {statement}
                            {revealedLie !== null && index === revealedLie && " (Lie)"}
                        </label>
                    </div>
                ))}
                {voteIndex !== null && <p>You voted for statement {voteIndex + 1}</p>}
            </div>
        );
    }

    return (
        <div>
            <h2>Round {gameState.currentRound} of {gameState.players.length}</h2>
            <p>Waiting for {gameState.players[gameState.currentPlayerIndex]?.username} to submit statements...</p>
            <h3>Scores:</h3>
            <ul>
                {gameState.players.map(player => (
                    <li key={player.userId}>
                        {player.username}: {player.score} points
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default OneLieGame;
