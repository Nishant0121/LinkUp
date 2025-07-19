import { useState, useEffect } from "react";
import SketchCanvas from "./SketchCanvas";
import { useParams } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { useSocket } from "../../context/SocketContext";
import LoadingSpinner from "../ui/LoadingSpinner";

const SketchGame = () => {
    const { roomId } = useParams();
    const { socket, isConnected } = useSocket();
    const [currentWord, setCurrentWord] = useState("");
    const [isDrawingUser, setIsDrawingUser] = useState(false);
    const [gameState, setGameState] = useState("waiting"); // waiting, drawing, guessing

    useEffect(() => {
        if (!socket || !isConnected) return;

        const assignDrawerHandler = ({ isDrawer, word }) => {
            setIsDrawingUser(isDrawer);
            setCurrentWord(word);
            setGameState(isDrawer ? "drawing" : "guessing");
        };

        const updateGameStateHandler = (state) => {
            setGameState(state);
        };

        socket.on("assign-drawer", assignDrawerHandler);
        socket.on("update-game-state", updateGameStateHandler);

        return () => {
            socket.off("assign-drawer", assignDrawerHandler);
            socket.off("update-game-state", updateGameStateHandler);
        };
    }, [socket, isConnected]);

    const startNewRound = () => {
        if (socket && isConnected) {
            socket.emit("start-new-round", { roomId });
        }
    };

    if (!socket || !isConnected) {
        return (
            <div className="flex justify-center items-center h-64">
                <LoadingSpinner />
            </div>
        );
    }

    return (
        <Card className="w-full max-w-6xl mx-auto">
            <CardHeader>
                <CardTitle>Sketch & Guess</CardTitle>
            </CardHeader>
            <CardContent>
                {gameState === "waiting" ? (
                    <div className="text-center py-8">
                        <p>Waiting for game to start...</p>
                        <button
                            onClick={startNewRound}
                            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
                            disabled={!isConnected}
                        >
                            {isConnected ? "Start Game" : "Connecting..."}
                        </button>
                    </div>
                ) : (
                    <SketchCanvas
                        roomId={roomId}
                        isDrawingUser={isDrawingUser}
                        currentWord={currentWord}
                    />
                )}
            </CardContent>
        </Card>
    );
};

export default SketchGame;