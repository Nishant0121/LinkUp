// client/src/pages/OneLieGamePage.jsx
import React from 'react';
import { useParams } from 'react-router-dom';
import OneLieGame from '../components/custom/OneLieGame';
import MainLayout from '../layout/MainLayout';

const OneLieGamePage = () => {
    const { roomId } = useParams();

    return (
        <OneLieGame roomId={roomId} />
    );
};

export default OneLieGamePage;