import { useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { BlindChatGame } from "../components/custom/BlindChatGame";

export const BlindChatMatchmaking = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user"));

    useEffect(() => {
        if (!user) {
            navigate("/signin");
        }
    }, [user, navigate]);

    return (
        <div className="container mx-auto p-4">
            <BlindChatGame />
        </div>
    );
};