import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "../ui/card";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";

const SketchGameCard = () => {
    const navigate = useNavigate();

    const createRoom = () => {
        // In a real app, you'd create a room ID on the server
        const roomId = Math.random().toString(36).substring(2, 8);
        navigate(`/sketch/${roomId}`);
    };

    return (
        <Card className="w-full max-w-sm">
            <CardHeader>
                <CardTitle>Sketch & Guess</CardTitle>
            </CardHeader>
            <CardContent>
                <p>Draw the word and let others guess what it is!</p>
            </CardContent>
            <CardFooter>
                <Button onClick={createRoom} className="w-full">
                    Create Room
                </Button>
            </CardFooter>
        </Card>
    );
};

export default SketchGameCard;