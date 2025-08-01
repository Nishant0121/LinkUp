import * as Icons from "lucide-react";
import { Card, CardContent, CardFooter, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";

export default function GameCard({ title, description, players, button, icon, color, address }) {
    const LucideIcon = Icons[icon] || Icons["Gamepad2"]; // fallback icon if missing

    return (
        <Card className={`p-4 ${color} border-2 rounded-lg shadow-sm`}>
            <CardTitle className="text-lg font-bold mb-2 flex items-center gap-2">
                {LucideIcon && <LucideIcon size={24} />}
                {title}
            </CardTitle>
            <CardContent>
                <p className="text-sm mb-3 whitespace-pre-line">{description}</p>
            </CardContent>
            <CardFooter className="flex justify-between items-center text-sm mt-3">
                <span className="font-medium">{players > 0 ? `+${players} playing` : "Coming Soon"}</span>
                <Link to={address} className="underline">{button}</Link>
            </CardFooter>
        </Card>
    );
}
