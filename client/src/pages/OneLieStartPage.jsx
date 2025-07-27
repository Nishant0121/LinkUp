// client/src/pages/OneLieStartPage.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

const OneLieStartPage = () => {
    const navigate = useNavigate();

    return (
        <div className="onelie-start">
            <h1>One Lie Game</h1>
            <p>A game where you tell two truths and one lie, and others guess which is the lie!</p>

            <div className="game-options">
                <button onClick={() => navigate('new')}>
                    Find Random Players
                </button>
                <button onClick={() => {
                    const roomId = prompt('Enter room ID to join:');
                    if (roomId) navigate(`${roomId}`);
                }}>
                    Join Specific Room
                </button>
            </div>
        </div>
    );
};

export default OneLieStartPage;