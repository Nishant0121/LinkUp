// client/src/pages/OneLieStartPage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
    Users,
    Hash,
    Zap,
    Target,
    Eye,
    Brain,
    ArrowRight,
    Sparkles,
    Play,
    Crown
} from 'lucide-react';

const OneLieStartPage = () => {
    const navigate = useNavigate();
    const [roomId, setRoomId] = useState('');
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleJoinRoom = () => {
        if (roomId.trim()) {
            navigate(`${roomId.trim()}`);
            setIsDialogOpen(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleJoinRoom();
        }
    };

    const gameFeatures = [
        {
            icon: <Target className="w-6 h-6" />,
            title: "2 Truths, 1 Lie",
            description: "Create compelling statements to fool your friends"
        },
        {
            icon: <Eye className="w-6 h-6" />,
            title: "Detective Skills",
            description: "Use your intuition to spot the deception"
        },
        {
            icon: <Brain className="w-6 h-6" />,
            title: "Strategic Thinking",
            description: "Craft believable lies and obvious truths"
        },
        {
            icon: <Crown className="w-6 h-6" />,
            title: "Competitive Fun",
            description: "Earn points and climb the leaderboard"
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse delay-500"></div>
            </div>

            <div className="relative z-10 container mx-auto px-4 py-8 min-h-screen flex flex-col items-center justify-center">
                {/* Hero Section */}
                <div className="text-center mb-12 space-y-6">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full shadow-2xl mb-6 animate-bounce">
                        <Zap className="w-10 h-10 text-white" />
                    </div>

                    <h1 className="text-6xl md:text-7xl font-bold text-white mb-4 bg-gradient-to-r from-yellow-200 via-white to-blue-200 bg-clip-text text-transparent">
                        One Lie
                    </h1>

                    <div className="flex items-center justify-center space-x-2 text-yellow-300 mb-4">
                        <Sparkles className="w-5 h-5" />
                        <span className="text-xl font-semibold">The Ultimate Deception Game</span>
                        <Sparkles className="w-5 h-5" />
                    </div>

                    <p className="text-xl text-white/80 max-w-2xl mx-auto leading-relaxed">
                        Master the art of deception! Tell two truths and one lie, then watch as your friends
                        try to uncover your secrets. Can you spot the lies while crafting the perfect deception?
                    </p>
                </div>

                {/* Game Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 w-full max-w-6xl">
                    {gameFeatures.map((feature, index) => (
                        <Card key={index} className="bg-white/10 backdrop-blur-lg border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105 hover:shadow-2xl group">
                            <CardContent className="p-6 text-center">
                                <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300">
                                    {feature.icon}
                                </div>
                                <h3 className="text-white font-semibold mb-2">{feature.title}</h3>
                                <p className="text-white/70 text-sm">{feature.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Main Action Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
                    {/* Quick Match Card */}
                    <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-105 group">
                        <CardHeader className="text-center pb-4">
                            <div className="mx-auto w-16 h-16 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center mb-4 group-hover:rotate-12 transition-transform duration-300">
                                <Users className="w-8 h-8 text-white" />
                            </div>
                            <CardTitle className="text-2xl font-bold text-white mb-2">
                                Quick Match
                            </CardTitle>
                            <p className="text-white/80">
                                Jump into a game with random players instantly
                            </p>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <ul className="space-y-2 mb-6 text-white/70">
                                <li className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                    <span>Fast matchmaking</span>
                                </li>
                                <li className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                    <span>4 players per game</span>
                                </li>
                                <li className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                    <span>Competitive scoring</span>
                                </li>
                            </ul>
                            <Button
                                onClick={() => navigate('new')}
                                className="w-full bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl group-hover:scale-105"
                            >
                                <Play className="w-5 h-5 mr-2" />
                                Find Players
                                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Private Room Card */}
                    <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-105 group">
                        <CardHeader className="text-center pb-4">
                            <div className="mx-auto w-16 h-16 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center mb-4 group-hover:rotate-12 transition-transform duration-300">
                                <Hash className="w-8 h-8 text-white" />
                            </div>
                            <CardTitle className="text-2xl font-bold text-white mb-2">
                                Private Room
                            </CardTitle>
                            <p className="text-white/80">
                                Join a specific room with friends using a room code
                            </p>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <ul className="space-y-2 mb-6 text-white/70">
                                <li className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                                    <span>Play with friends</span>
                                </li>
                                <li className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                                    <span>Custom room codes</span>
                                </li>
                                <li className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                                    <span>Private gameplay</span>
                                </li>
                            </ul>

                            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button
                                        className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl group-hover:scale-105"
                                    >
                                        <Hash className="w-5 h-5 mr-2" />
                                        Join Room
                                        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="bg-gray-900/95 backdrop-blur-lg border border-white/20 text-white">
                                    <DialogHeader>
                                        <DialogTitle className="text-2xl font-bold text-center mb-2">
                                            Join Private Room
                                        </DialogTitle>
                                        <p className="text-white/80 text-center">
                                            Enter the room code shared by your friend
                                        </p>
                                    </DialogHeader>
                                    <div className="space-y-4 pt-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="roomId" className="text-white font-medium">
                                                Room Code
                                            </Label>
                                            <Input
                                                id="roomId"
                                                value={roomId}
                                                onChange={(e) => setRoomId(e.target.value)}
                                                onKeyPress={handleKeyPress}
                                                placeholder="Enter room code..."
                                                className="bg-white/10 border-white/20 text-white placeholder-white/50 focus:border-blue-400 focus:ring-blue-400"
                                                autoFocus
                                            />
                                        </div>
                                        <Button
                                            onClick={handleJoinRoom}
                                            disabled={!roomId.trim()}
                                            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <Hash className="w-4 h-4 mr-2" />
                                            Join Game
                                        </Button>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </CardContent>
                    </Card>
                </div>

                {/* Game Rules Section */}
                <Card className="mt-12 w-full max-w-4xl bg-white/5 backdrop-blur-lg border-white/10">
                    <CardHeader className="text-center">
                        <CardTitle className="text-2xl font-bold text-white flex items-center justify-center">
                            <Brain className="w-6 h-6 mr-2 text-yellow-400" />
                            How to Play
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                            <div className="space-y-3">
                                <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto">
                                    <span className="text-white font-bold text-lg">1</span>
                                </div>
                                <h3 className="text-white font-semibold">Create Statements</h3>
                                <p className="text-white/70 text-sm">Write two true statements and one convincing lie about yourself</p>
                            </div>
                            <div className="space-y-3">
                                <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center mx-auto">
                                    <span className="text-white font-bold text-lg">2</span>
                                </div>
                                <h3 className="text-white font-semibold">Guess & Vote</h3>
                                <p className="text-white/70 text-sm">Read other players' statements and vote for which one you think is the lie</p>
                            </div>
                            <div className="space-y-3">
                                <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center mx-auto">
                                    <span className="text-white font-bold text-lg">3</span>
                                </div>
                                <h3 className="text-white font-semibold">Score Points</h3>
                                <p className="text-white/70 text-sm">Earn points for correct guesses and fooling other players</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="fixed bottom-4 right-4 flex space-x-4">
                    <Button
                        onClick={() => navigate('new')}
                        className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl"
                    >
                        <Play className="w-5 h-5 mr-2" />
                        Find Players
                    </Button>
                    <Button
                        onClick={() => setIsDialogOpen(true)}
                        className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl"
                    >
                        <Hash className="w-5 h-5 mr-2" />
                        Join Room
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default OneLieStartPage;
