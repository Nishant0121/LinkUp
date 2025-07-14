import { useState, useEffect } from 'react';
import { useRoom } from '../hooks/useRoom.js';
import { useParams } from 'react-router-dom';

const Room = () => {
    const { roomId } = useParams();
    const [user, setUser] = useState(null);
    const { joinRoom, leaveRoom, onUserJoined, onUserLeft, onError } = useRoom();
    const [events, setEvents] = useState([]);
    const [participants, setParticipants] = useState([]);
    const [error, setError] = useState(null);
    const [isInRoom, setIsInRoom] = useState(false);

    // Load user from localStorage on mount
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    // Set up event listeners when user changes
    useEffect(() => {
        if (!user) return;

        // Set up event listeners with proper cleanup
        const joinedCleanup = onUserJoined(({ userId }) => {
            const message = `User ${userId} joined`;
            setEvents(prev => [...prev, message]);
            setParticipants(prev => [...prev, userId]);
        });

        const leftCleanup = onUserLeft(({ userId }) => {
            const message = `User ${userId} left`;
            setEvents(prev => [...prev, message]);
            setParticipants(prev => prev.filter(id => id !== userId));
        });

        const errorCleanup = onError(({ message }) => {
            setError(message);
        });

        return () => {
            // Clean up all listeners
            if (typeof joinedCleanup === 'function') joinedCleanup();
            if (typeof leftCleanup === 'function') leftCleanup();
            if (typeof errorCleanup === 'function') errorCleanup();
        };
    }, [user, onUserJoined, onUserLeft, onError]);

    const handleJoinRoom = () => {
        if (!user) {
            setError('Please log in to join a room');
            return;
        }

        joinRoom(roomId, () => {
            console.log(`Successfully joined room ${roomId}`);
            setIsInRoom(true);
        });
    };

    const handleLeaveRoom = () => {
        leaveRoom(roomId, () => {
            console.log(`Successfully left room ${roomId}`);
            setIsInRoom(false);
        });
    };

    console.log('Room events:', events);
    console.log('Room participants:', participants);

    if (error) {
        return <div className="text-red-500">{error}</div>;
    }

    return (
        <div className="p-4 bg-white">
            <h1 className="text-2xl font-bold mb-4">Room: {roomId}</h1>

            {!isInRoom ? (
                <button
                    onClick={handleJoinRoom}
                    className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                >
                    Join Room
                </button>
            ) : (
                <button
                    onClick={handleLeaveRoom}
                    className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                >
                    Leave Room
                </button>
            )}

            <div className="mb-4 mt-4">
                <h2 className="text-xl font-semibold">Participants:</h2>
                <ul className="list-disc pl-5">
                    {participants.map((participantId, index) => (
                        <li key={index}>{participantId}</li>
                    ))}
                </ul>
            </div>

            <div>
                <p>Your ID: {user?._id || 'Not logged in'}</p>
            </div>

            <div className="debug-panel border p-4 mt-4">
                <h3 className="font-bold">Debug Info</h3>
                <div>Your ID: {user?._id || 'Not logged in'}</div>
                <div>Room ID: {roomId}</div>
                <div>Status: {isInRoom ? 'In Room' : 'Not in Room'}</div>

                <h4 className="mt-2">Participants:</h4>
                <ul className="list-disc pl-5">
                    {participants.map((id, i) => (
                        <li key={i}>{id}</li>
                    ))}
                </ul>

                <h4 className="mt-2">Events:</h4>
                <ul className="list-disc pl-5">
                    {events.map((event, i) => (
                        <li key={i}>{event}</li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default Room;