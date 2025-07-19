import { useRef, useEffect, useState, useContext } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { useSocket } from "../../context/SocketContext";

const SketchCanvas = ({ roomId, isDrawingUser, currentWord, onCorrectGuess }) => {
    const canvasRef = useRef(null);
    const { socket } = useSocket();
    const [drawing, setDrawing] = useState(false);
    const [guess, setGuess] = useState("");
    const [messages, setMessages] = useState([]);
    const [scores, setScores] = useState({});
    const lastCoords = useRef({ x: 0, y: 0 });

    // Initialize canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.strokeStyle = "#000000";
    }, []);

    // Socket listeners
    useEffect(() => {
        const handleDraw = (data) => {
            const { x0, y0, x1, y1, color } = data;
            const ctx = canvasRef.current.getContext("2d");
            ctx.strokeStyle = color || "#000000";
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
            ctx.stroke();
        };

        const handleCorrectGuess = ({ username, guess, scores }) => {
            setMessages(prev => [...prev, `${username} guessed correctly: ${guess}!`]);
            setScores(scores);
        };

        const handleGuessResult = ({ correct }) => {
            if (!correct) {
                setMessages(prev => [...prev, "Wrong guess! Try again."]);
            }
        };

        const handleNewRound = ({ word }) => {
            const ctx = canvasRef.current.getContext("2d");
            ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
            setMessages(prev => [...prev, `New round! Drawing: ${word}`]);
        };

        socket.on("draw-data", handleDraw);
        socket.on("correct-guess", handleCorrectGuess);
        socket.on("guess-result", handleGuessResult);
        socket.on("new-round", handleNewRound);

        return () => {
            socket.off("draw-data", handleDraw);
            socket.off("correct-guess", handleCorrectGuess);
            socket.off("guess-result", handleGuessResult);
            socket.off("new-round", handleNewRound);
        };
    }, [socket]);

    const startDrawing = ({ nativeEvent }) => {
        if (!isDrawingUser) return;
        const { offsetX, offsetY } = nativeEvent;
        setDrawing(true);
        lastCoords.current = { x: offsetX, y: offsetY };
    };

    const draw = ({ nativeEvent }) => {
        if (!drawing || !isDrawingUser) return;

        const { offsetX, offsetY } = nativeEvent;
        const { x, y } = lastCoords.current;

        socket.emit("draw-data", {
            x0: x,
            y0: y,
            x1: offsetX,
            y1: offsetY,
            roomId,
            color: "#000000" // Can be customized
        });

        const ctx = canvasRef.current.getContext("2d");
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(offsetX, offsetY);
        ctx.stroke();

        lastCoords.current = { x: offsetX, y: offsetY };
    };

    const stopDrawing = () => setDrawing(false);

    const handleSubmitGuess = (e) => {
        e.preventDefault();
        socket.emit("submit-guess", { guess, roomId });
        setGuess("");
    };

    const clearCanvas = () => {
        const ctx = canvasRef.current.getContext("2d");
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    };

    return (
        <div className="flex flex-col items-center gap-4">
            <div className="flex gap-4 w-full">
                <div className="flex-1">
                    <canvas
                        ref={canvasRef}
                        width={800}
                        height={600}
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        className="border rounded-lg bg-white shadow-md"
                    />
                    {isDrawingUser && (
                        <Button onClick={clearCanvas} className="mt-2">
                            Clear Canvas
                        </Button>
                    )}
                </div>

                <div className="w-64 bg-gray-100 p-4 rounded-lg">
                    <h3 className="font-bold mb-2">Game Chat</h3>
                    <div className="h-96 overflow-y-auto mb-2">
                        {messages.map((msg, i) => (
                            <p key={i} className="text-sm mb-1">{msg}</p>
                        ))}
                    </div>
                    {!isDrawingUser && (
                        <form onSubmit={handleSubmitGuess} className="flex gap-2">
                            <Input
                                type="text"
                                value={guess}
                                onChange={(e) => setGuess(e.target.value)}
                                placeholder="Your guess..."
                            />
                            <Button type="submit">Guess</Button>
                        </form>
                    )}
                    {isDrawingUser && (
                        <div className="bg-yellow-100 p-2 rounded">
                            <p className="font-bold">You're drawing:</p>
                            <p>{currentWord}</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="w-full bg-gray-50 p-4 rounded-lg">
                <h3 className="font-bold mb-2">Scores</h3>
                <div className="flex gap-4">
                    {Object.entries(scores).map(([username, score]) => (
                        <div key={username} className="flex items-center gap-2">
                            <span className="font-medium">{username}</span>
                            <span className="bg-blue-100 px-2 py-1 rounded">{score}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SketchCanvas;