import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../../context/SocketContext";
import { IdleScreen } from "./BlindChat/IdleScreen";
import { WaitingScreen } from "./BlindChat/WaitingScreen";
import { ChatScreen } from "./BlindChat/ChatScreen";
import { RevealingScreen } from "./BlindChat/RevealingScreen";
import { VideoCallScreen } from "./BlindChat/VideoCallScreen";
import { EndedScreen } from "./BlindChat/EndedScreen";
import { LoadingScreen } from "./BlindChat/LoadingScreen";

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
            console.log('Initializing WebRTC for room:', roomId);

            // Get local media stream
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true,
            });

            console.log('Got local stream:', stream);
            localStreamRef.current = stream;

            // Set local video immediately
            if (localVideoRef.current) {
                localVideoRef.current.srcObject = stream;
                console.log('Set local video stream');
            }

            // Create peer connection
            const configuration = {
                iceServers: [
                    { urls: "stun:stun.l.google.com:19302" },
                    { urls: "stun:stun1.l.google.com:19302" },
                ],
            };
            const pc = new RTCPeerConnection(configuration);
            peerConnectionRef.current = pc;

            console.log('Created peer connection');

            // Add local stream to connection
            stream.getTracks().forEach((track) => {
                console.log('Adding track:', track.kind);
                pc.addTrack(track, stream);
            });

            // Set up ICE candidate handler
            pc.onicecandidate = (event) => {
                if (event.candidate) {
                    console.log('Sending ICE candidate');
                    socket.emit("webRTCICECandidate", {
                        roomId,
                        candidate: event.candidate,
                    });
                }
            };

            // Set up remote stream handler
            pc.ontrack = (event) => {
                console.log('Received remote track:', event.streams[0]);
                if (remoteVideoRef.current) {
                    remoteVideoRef.current.srcObject = event.streams[0];
                    console.log('Set remote video stream');
                }
            };

            // Connection state change handler
            pc.onconnectionstatechange = () => {
                console.log('Connection state:', pc.connectionState);
            };

            // ICE connection state change handler
            pc.oniceconnectionstatechange = () => {
                console.log('ICE connection state:', pc.iceConnectionState);
            };

            // Get participants and determine who should initiate the call
            const participants = await getRoomParticipants(roomId);
            if (participants && participants.length > 0) {
                // The first participant in the array will be the caller
                isCallerRef.current = participants[0] === user._id;
                console.log('Is caller:', isCallerRef.current);

                if (isCallerRef.current) {
                    console.log('Creating offer...');
                    const offer = await pc.createOffer();
                    await pc.setLocalDescription(offer);
                    socket.emit("webRTCOffer", { roomId, offer });
                    console.log('Sent offer');
                }
            }
        } catch (err) {
            console.error("Error initializing WebRTC:", err);
            // You might want to show an error message to the user
            alert("Failed to access camera/microphone. Please check permissions.");
        }
    };

    const getRoomParticipants = async (roomId) => {
        return new Promise((resolve, reject) => {
            if (!socket || !roomId) {
                reject(new Error("Socket not connected or roomId missing"));
                return;
            }

            if (participants && participants.length > 0) {
                resolve(participants);
                return;
            }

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
            setStatus("ended");
            setTimeout(() => navigate("/"), 2000);
        }
    };

    const handleEndCall = () => {
        if (peerConnectionRef.current) {
            peerConnectionRef.current.close();
        }
        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => track.stop());
        }
        navigate("/");
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
    };

    if (!user) {
        return <LoadingScreen />;
    }

    const screenProps = {
        onJoinMatchmaking: handleJoinMatchmaking,
        onLeaveRoom: handleLeaveRoom,
        onSendMessage: handleSendMessage,
        onChoice: handleChoice,
        onEndCall: handleEndCall,
        messages,
        message,
        setMessage,
        timeLeft: formatTime(timeLeft),
        choices,
        currentUserId: user?._id,
        localVideoRef,
        remoteVideoRef,
    };

    return (
        <div className="min-h-screen bg-transparent flex items-center justify-center p-4">
            {status === "idle" && <IdleScreen {...screenProps} />}
            {status === "waiting" && <WaitingScreen />}
            {status === "chatting" && <ChatScreen {...screenProps} />}
            {status === "revealing" && <RevealingScreen {...screenProps} />}
            {status === "videoCall" && <VideoCallScreen {...screenProps} />}
            {status === "ended" && <EndedScreen />}
        </div>
    );
};