import { useParams } from "react-router-dom";
import { WhisperWarGame } from "../components/custom/WhisperWarGame";

const WhisperWar = () => {
    const { roomId } = useParams();

    return (
        <WhisperWarGame roomId={roomId} />
    );
};

export default WhisperWar;