import { Card, CardContent, CardFooter, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";

export default function GameCard({ title, description, players, button, image, color, address }) {
    return (
        <Card className={`p-4 ${color} border-2 rounded-lg shadow-sm`}>
            <CardTitle className="text-lg font-bold mb-2">{title}</CardTitle>
            <CardContent>
                <p className="text-sm mb-3 whitespace-pre-line">{description}</p>
                <img src={image} alt={title} width={60} height={60} />
            </CardContent>
            <CardFooter className="flex justify-between items-center text-sm mt-3">
                <span className="font-medium">{players > 0 ? `+${players} playing` : "Coming Soon"}</span>
                <Link to={address} className="underline">{button}</Link>
            </CardFooter>
        </Card>
    );
}
