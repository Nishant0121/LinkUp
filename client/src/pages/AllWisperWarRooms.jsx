// client/src/pages/AllWisperWarRooms.jsx
import React from 'react';
import MainLayout from '@/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import ListWisperWarGames from '../components/custom/ListWisperWarGames';

const AllWisperWarRooms = () => {
    const navigate = useNavigate();

    console.log('AllWisperWarRooms');

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">Whisper War Rooms</h1>
                <Button
                    onClick={() => {
                        const roomId = Math.floor(Math.random() * 100000);
                        navigate(`/app/wisper_war/${roomId}`);
                    }}
                >
                    Create New Room
                </Button>
            </div>
            <ListWisperWarGames />
        </div>
    );
};

export default AllWisperWarRooms;