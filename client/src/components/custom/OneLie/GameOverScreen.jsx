import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Trophy, Medal, Award, Home } from 'lucide-react';

const GameOverScreen = ({ gameState, onBackToHome }) => {
    const sortedPlayers = gameState.players.sort((a, b) => b.score - a.score);

    const getRankIcon = (index) => {
        switch (index) {
            case 0: return <Trophy className="w-6 h-6 text-yellow-500" />;
            case 1: return <Medal className="w-6 h-6 text-gray-400" />;
            case 2: return <Award className="w-6 h-6 text-orange-600" />;
            default: return <div className="w-6 h-6" />;
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
            <Card className="w-full max-w-lg bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
                <CardHeader className="text-center space-y-4">
                    <div className="mx-auto w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                        <Trophy className="w-10 h-10 text-white" />
                    </div>
                    <CardTitle className="text-3xl font-bold text-white">
                        Game Over!
                    </CardTitle>
                    <p className="text-white/80">
                        Final Results
                    </p>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-3">
                        {sortedPlayers.map((player, index) => (
                            <div
                                key={player.userId}
                                className={`flex items-center space-x-4 p-4 rounded-lg ${index === 0
                                    ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-400/50 transform scale-105'
                                    : index === 1
                                        ? 'bg-gradient-to-r from-gray-400/20 to-gray-500/20 border border-gray-400/50'
                                        : index === 2
                                            ? 'bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-400/50'
                                            : 'bg-white/5 border border-white/10'
                                    }`}
                            >
                                <div className="flex items-center space-x-3">
                                    {getRankIcon(index)}
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold ${index === 0 ? 'bg-yellow-500 text-white' :
                                        index === 1 ? 'bg-gray-400 text-white' :
                                            index === 2 ? 'bg-orange-500 text-white' :
                                                'bg-white/20 text-white'
                                        }`}>
                                        {index + 1}
                                    </div>
                                </div>
                                <Avatar className="w-10 h-10">
                                    <AvatarFallback className="bg-gradient-to-r from-blue-400 to-purple-500 text-white">
                                        {player.username.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <span className="text-white font-semibold text-lg">
                                        {player.username}
                                    </span>
                                    {index === 0 && (
                                        <div className="text-yellow-400 text-sm font-medium">
                                            🎉 Winner!
                                        </div>
                                    )}
                                </div>
                                <div className="text-right">
                                    <div className="text-white font-bold text-xl">
                                        {player.score}
                                    </div>
                                    <div className="text-white/60 text-sm">
                                        points
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <Button
                        onClick={onBackToHome}
                        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                        <Home className="w-5 h-5 mr-2" />
                        Back to Home
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
};

export default GameOverScreen;