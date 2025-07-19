import { useContext } from "react";
import SketchGame from "../components/custom/SketchGame";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect } from "react";
import { useSocket } from "../context/SocketContext";
import LoadingSpinner from "../components/ui/LoadingSpinner"; // You should create this component

const SketchGamePage = () => {
    const { roomId } = useParams();
    const { socket, isConnected } = useSocket();
    const navigate = useNavigate();

    useEffect(() => {
        if (!socket) {
            console.log("Socket not initialized yet");
            return;
        }

        if (!isConnected) {
            console.log("Socket not connected yet");
            // navigate("/app/all/games");
            return;
        }

        // Join room when socket is connected
        socket.emit("join-sketch-room", { roomId });

        return () => {
            if (socket && isConnected) {
                socket.emit("leave-sketch-room", { roomId });
            }
        };
    }, [socket, isConnected, roomId, navigate]);

    if (!socket || !isConnected) {
        return (
            <div className="container mx-auto py-8 flex justify-center items-center h-screen">
                <LoadingSpinner />
                <p className="ml-2">Connecting to game server...</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-8">
            <SketchGame />
        </div>
    );
};

export default SketchGamePage;