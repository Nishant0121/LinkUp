// client/src/pages/AllWisperWarRooms.jsx
import React from 'react';
import MainLayout from '@/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import ListWisperWarGames from '../components/custom/ListWisperWarGames';
import { Plus, Zap, Users, MessageCircle } from 'lucide-react';

const AllWisperWarRooms = () => {
    const navigate = useNavigate();

    console.log('AllWisperWarRooms');

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="relative container mx-auto px-4 py-16">
                    <div className="text-center max-w-4xl mx-auto">
                        <div className="flex justify-center mb-6">
                            <div className="relative">
                                <div className="absolute -inset-2 bg-white/20 rounded-full blur-xl animate-pulse"></div>
                                <div className="relative bg-white/10 backdrop-blur-sm rounded-full p-4">
                                    <MessageCircle className="h-12 w-12" />
                                </div>
                            </div>
                        </div>
                        <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                            Whisper War Rooms
                        </h1>
                        <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-2xl mx-auto">
                            Enter the arena of secrets and strategy. Whisper your way to victory in intense multiplayer battles.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                            <Button
                                onClick={() => {
                                    const roomId = Math.floor(Math.random() * 100000);
                                    navigate(`/app/wisper_war/${roomId}`);
                                }}
                                size="lg"
                                className="bg-white text-blue-600 hover:bg-blue-50 font-semibold px-8 py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                            >
                                <Plus className="h-5 w-5 mr-2" />
                                Create New Room
                            </Button>
                            <div className="flex items-center space-x-6 text-blue-100">
                                <div className="flex items-center space-x-2">
                                    <Users className="h-5 w-5" />
                                    <span className="text-sm font-medium">4 Players Max</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Zap className="h-5 w-5" />
                                    <span className="text-sm font-medium">Real-time Action</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-12">
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-gray-800 mb-2">Available Rooms</h2>
                    <p className="text-gray-600">Join an existing room or create your own to start playing</p>
                </div>
                <ListWisperWarGames />
            </div>
        </div>
    );
};

export default AllWisperWarRooms;