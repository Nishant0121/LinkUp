import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Label } from "../ui/label";
import { useSocket } from "../../context/SocketContext";

export const BlindChatGame = () => {
    const navigate = useNavigate();
    const { socket } = useSocket();
    const [user, setUser] = useState(null);
    const [status, setStatus] = useState("idle");
    const [participants, setParticipants] = useState([]);
    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");
    const [timeLeft, setTimeLeft] = useState(0);
    const [choices, setChoices] = useState({});
    const [endTime, setEndTime] = useState(null);
    const [roomId, setRoomId] = useState(null);
    const [hasJoinedMatchmaking, setHasJoinedMatchmaking] = useState(false);

    // Load user from localStorage once
    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                if (socket) {
                    socket.userId = parsedUser._id;
                }
            } catch (err) {
                console.error("Failed to parse user from localStorage", err);
            }
        }
    }, [socket]);

    // Set up socket listeners only after joining matchmaking
    useEffect(() => {
        if (!socket || !user || !hasJoinedMatchmaking) return;

        const onWaitingForMatch = () => setStatus("waiting");
        const onMatchFound = ({ roomId }) => {
            setRoomId(roomId);
            socket.emit("joinRoom", roomId, user._id);
        };
        const onUserJoined = (users) => {
            setParticipants(users);
            setStatus("chatting");
            setEndTime(new Date(Date.now() + 5 * 60 * 1000));
        };
        const onTimeUp = () => setStatus("revealing");
        const onChoiceMade = ({ userId, choice }) =>
            setChoices((prev) => ({ ...prev, [userId]: choice }));
        const onStartVideoCall = () => setStatus("videoCall");
        const onRoomEnded = () => {
            setStatus("ended");
            setTimeout(() => navigate("/"), 3000);
        };
        const onError = (error) => console.error("Socket error:", error);

        const onReceiveMessage = ({ sender, message, timestamp }) => {
            setMessages((prev) => [
                ...prev,
                {
                    sender: sender === user._id ? "You" : "Stranger",
                    text: message,
                    timestamp,
                },
            ]);
        };


        socket.on("waitingForMatch", onWaitingForMatch);
        socket.on("matchFound", onMatchFound);
        socket.on("userJoined", onUserJoined);
        socket.on("timeUp", onTimeUp);
        socket.on("choiceMade", onChoiceMade);
        socket.on("startVideoCall", onStartVideoCall);
        socket.on("roomEnded", onRoomEnded);
        socket.on("error", onError);
        socket.on("receiveWhisperMessage", onReceiveMessage);


        return () => {
            socket.off("waitingForMatch", onWaitingForMatch);
            socket.off("matchFound", onMatchFound);
            socket.off("userJoined", onUserJoined);
            socket.off("timeUp", onTimeUp);
            socket.off("choiceMade", onChoiceMade);
            socket.off("startVideoCall", onStartVideoCall);
            socket.off("roomEnded", onRoomEnded);
            socket.off("error", onError);
            socket.off("receiveWhisperMessage", onReceiveMessage);


            if (roomId) {
                socket.emit("leaveRoom", roomId, user._id);
            } else {
                socket.emit("leaveMatchmaking", user._id);
            }
        };
    }, [socket, user, hasJoinedMatchmaking, navigate, roomId]);

    useEffect(() => {
        if (!endTime) return;
        const interval = setInterval(() => {
            const now = new Date();
            const diff = endTime - now;
            setTimeLeft(Math.max(0, Math.floor(diff / 1000)));
        }, 1000);
        return () => clearInterval(interval);
    }, [endTime]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!message.trim() || !roomId) return;

        socket.emit("sendWhisperMessage", { roomId, message });
        setMessage("");
    };




    const handleChoice = (choice) => {
        if (!roomId || !user) return;
        socket.emit("makeChoice", { roomId, userId: user._id, choice });
    };

    const handleJoinMatchmaking = () => {
        if (user && socket) {
            socket.emit("joinMatchmaking", user._id);
            setHasJoinedMatchmaking(true);
            setStatus("waiting");
        }
    };

    const handleLeaveRoom = () => {
        if (roomId && user) {
            socket.emit("leaveRoom", roomId, user._id);
            setStatus("ended"); // show end screen immediately
            setTimeout(() => navigate("/"), 2000);
        }
    };




    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
    };

    if (!user) {
        return (
            <Card className="p-6 max-w-md mx-auto">
                <h2 className="text-xl font-bold">Loading User...</h2>
            </Card>
        );
    }

    return (
        <Card className="p-6 max-w-md mx-auto">
            {status === "idle" && (
                <div className="space-y-4 text-center">
                    <h2 className="text-xl font-bold">Blind Chat</h2>
                    <p>Press the button to start looking for a match.</p>
                    <Button onClick={handleJoinMatchmaking}>Find a Match</Button>
                </div>
            )}

            {status === "waiting" && (
                <div className="space-y-4">
                    <h2 className="text-xl font-bold">Finding a Match</h2>
                    <p>Looking for another player to pair with you...</p>
                    <div className="flex justify-center">
                        <div className="animate-pulse">🔍</div>
                    </div>
                </div>
            )}

            {status === "chatting" && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-bold">Blind Chat</h2>
                        <p>Time left: {formatTime(timeLeft)}</p>
                        <div className="text-right">
                            <Button variant="destructive" onClick={handleLeaveRoom}>
                                Leave Room
                            </Button>
                        </div>
                    </div>

                    <div className="h-64 overflow-y-auto border rounded p-2">
                        {messages.map((msg, i) => (
                            <div key={i} className="mb-2">
                                <strong>{msg.sender}:</strong> {msg.text}
                                <span className="text-xs text-gray-500 ml-2">
                                    {msg.timestamp}
                                </span>
                            </div>
                        ))}
                    </div>

                    <form onSubmit={handleSendMessage} className="flex gap-2">
                        <input
                            type="text"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="flex-1 border rounded p-2"
                            placeholder="Type your message..."
                        />
                        <Button type="submit">Send</Button>
                    </form>
                </div>
            )}

            {status === "revealing" && (
                <div className="space-y-4">
                    <h2 className="text-xl font-bold">Time's Up!</h2>
                    <p>Would you like to reveal identities and connect?</p>

                    <div className="flex gap-4">
                        <Button onClick={() => handleChoice("reveal")}>
                            Reveal & Connect
                        </Button>
                        <Button variant="outline" onClick={() => handleChoice("leave")}>
                            Leave
                        </Button>
                    </div>

                    {Object.keys(choices).length > 0 && (
                        <p>Waiting for other player's decision...</p>
                    )}
                </div>
            )}

            {status === "videoCall" && (
                <div>
                    <h2 className="text-xl font-bold">Video Call</h2>
                    <p>Video call started with your match!</p>
                </div>
            )}

            {status === "ended" && (
                <div>
                    <h2 className="text-xl font-bold">Session Ended</h2>
                    <p>The other player chose to leave.</p>
                    <p>Redirecting you to the homepage...</p>
                </div>
            )}
        </Card>
    );
};
