import { useEffect, useState, useRef } from "react";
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

    // WebRTC Refs
    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const peerConnectionRef = useRef(null);
    const localStreamRef = useRef(null);
    const isCallerRef = useRef(false);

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
            console.log("Match found:", roomId);
            setRoomId(roomId);
            socket.emit("joinRoom", roomId, user._id);
        };
        const onUserJoined = (users) => {
            setParticipants(users);
            setStatus("chatting");
            setEndTime(new Date(Date.now() + 20 * 1000));
        };
        const onTimeUp = () => setStatus("revealing");
        const onChoiceMade = ({ userId, choice }) =>
            setChoices((prev) => ({ ...prev, [userId]: choice }));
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

        const onStartVideoCall = ({ roomId }) => {
            setStatus("videoCall");
            initializeWebRTC(roomId);
        };

        const onWebRTCOffer = async ({ offer, senderId }) => {
            if (peerConnectionRef.current && senderId !== user._id) {
                try {
                    await peerConnectionRef.current.setRemoteDescription(
                        new RTCSessionDescription(offer)
                    );
                    const answer = await peerConnectionRef.current.createAnswer();
                    await peerConnectionRef.current.setLocalDescription(answer);
                    socket.emit("webRTCAnswer", { roomId, answer });
                } catch (err) {
                    console.error("Error handling offer:", err);
                }
            }
        };

        const onWebRTCAnswer = async ({ answer, senderId }) => {
            if (peerConnectionRef.current && senderId !== user._id) {
                try {
                    await peerConnectionRef.current.setRemoteDescription(
                        new RTCSessionDescription(answer)
                    );
                } catch (err) {
                    console.error("Error handling answer:", err);
                }
            }
        };

        const onWebRTCICECandidate = async ({ candidate, senderId }) => {
            if (peerConnectionRef.current && senderId !== user._id && candidate) {
                try {
                    await peerConnectionRef.current.addIceCandidate(
                        new RTCIceCandidate(candidate)
                    );
                } catch (err) {
                    console.error("Error adding ICE candidate:", err);
                }
            }
        };





        socket.on("waitingForMatch", onWaitingForMatch);
        socket.on("matchFound", onMatchFound);
        socket.on("userJoined", onUserJoined);
        socket.on("timeUp", onTimeUp);
        socket.on("choiceMade", onChoiceMade);
        socket.on("startVideoCall", onStartVideoCall);
        socket.on("webRTCOffer", onWebRTCOffer);
        socket.on("webRTCAnswer", onWebRTCAnswer);
        socket.on("webRTCICECandidate", onWebRTCICECandidate);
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
            socket.off("webRTCOffer", onWebRTCOffer);
            socket.off("webRTCAnswer", onWebRTCAnswer);
            socket.off("webRTCICECandidate", onWebRTCICECandidate);
            socket.off("roomEnded", onRoomEnded);
            socket.off("error", onError);
            socket.off("receiveWhisperMessage", onReceiveMessage);


            if (roomId) {
                socket.emit("leaveRoom", roomId, user._id);
            } else {
                socket.emit("leaveMatchmaking", user._id);
            }
            if (peerConnectionRef.current) {
                peerConnectionRef.current.close();
                peerConnectionRef.current = null;
            }
            if (localStreamRef.current) {
                localStreamRef.current.getTracks().forEach(track => track.stop());
                localStreamRef.current = null;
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

    const initializeWebRTC = async (roomId) => {
        try {
            // Get local media stream
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true,
            });
            localStreamRef.current = stream;
            if (localVideoRef.current) {
                localVideoRef.current.srcObject = stream;
            }

            // Create peer connection
            const configuration = {
                iceServers: [
                    { urls: "stun:stun.l.google.com:19302" },
                    // Add your TURN servers here if needed
                ],
            };
            const pc = new RTCPeerConnection(configuration);
            peerConnectionRef.current = pc;

            // Add local stream to connection
            stream.getTracks().forEach((track) => {
                pc.addTrack(track, stream);
            });

            // Set up ICE candidate handler
            pc.onicecandidate = (event) => {
                if (event.candidate) {
                    socket.emit("webRTCICECandidate", {
                        roomId,
                        candidate: event.candidate,
                    });
                }
            };

            // Set up remote stream handler
            pc.ontrack = (event) => {
                if (remoteVideoRef.current && !remoteVideoRef.current.srcObject) {
                    remoteVideoRef.current.srcObject = event.streams[0];
                }
            };

            // Get participants and determine who should initiate the call
            const participants = await getRoomParticipants(roomId);
            if (participants && participants.length > 0) {
                // The first participant in the array will be the caller
                isCallerRef.current = participants[0] === user._id;

                if (isCallerRef.current) {
                    const offer = await pc.createOffer();
                    await pc.setLocalDescription(offer);
                    socket.emit("webRTCOffer", { roomId, offer });
                }
            }
        } catch (err) {
            console.error("Error initializing WebRTC:", err);
            // Handle error (maybe show a message to the user)
        }
    };

    const getRoomParticipants = async (roomId) => {
        return new Promise((resolve, reject) => {
            if (!socket || !roomId) {
                reject(new Error("Socket not connected or roomId missing"));
                return;
            }

            // First check if we already have participants in state
            if (participants && participants.length > 0) {
                resolve(participants);
                return;
            }

            // Set up timeout for the request
            const timeout = setTimeout(() => {
                reject(new Error("Request timeout"));
                socket.off("roomParticipantsResponse", handler);
            }, 5000);

            const handler = ({ participants, error }) => {
                clearTimeout(timeout);
                socket.off("roomParticipantsResponse", handler);

                if (error) {
                    reject(new Error(error));
                } else {
                    // Update local state with participants
                    setParticipants(participants);
                    resolve(participants);
                }
            };

            socket.on("roomParticipantsResponse", handler);
            socket.emit("getRoomParticipants", roomId, ({ participants, error }) => {
                if (error) {
                    reject(new Error(error));
                } else {
                    setParticipants(participants);
                    resolve(participants);
                }
            });

        });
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
                <div className="space-y-4">
                    <h2 className="text-xl font-bold">Video Call</h2>
                    <div className="grid grid-cols-1 gap-4">
                        <div className="relative">
                            <video
                                ref={remoteVideoRef}
                                autoPlay
                                playsInline
                                className="w-full h-64 bg-black rounded"
                            />
                            <video
                                ref={localVideoRef}
                                autoPlay
                                playsInline
                                muted
                                className="absolute bottom-2 right-2 w-32 h-24 bg-black rounded"
                            />
                        </div>
                        <Button
                            variant="destructive"
                            onClick={() => {
                                if (peerConnectionRef.current) {
                                    peerConnectionRef.current.close();
                                }
                                if (localStreamRef.current) {
                                    localStreamRef.current.getTracks().forEach(track => track.stop());
                                }
                                navigate("/");
                            }}
                        >
                            End Call
                        </Button>
                    </div>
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
