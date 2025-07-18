import { useParams } from "react-router-dom";
import { WhisperWarGame } from "../components/custom/WhisperWarGame";

const WhisperWar = () => {
    const { roomId } = useParams();
    return (
        <div className="min-h-screen">
            <WhisperWarGame roomId={roomId} />
        </div>
    );
};

export default WhisperWar;