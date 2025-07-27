import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Trophy, Target } from 'lucide-react';

const BetweenRounds = ({ revealedLie, leaderboard }) => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
            <Card className="w-full max-w-lg bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
                <CardHeader className="text-center space-y-4">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                        <Target className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold text-white">
                        Round Complete!
                    </CardTitle>
                    {revealedLie !== null && (
                        <p className="text-white/80">
                            The lie was statement {revealedLie + 1}!
                        </p>
                    )}
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold text-white flex items-center">
                            <Trophy className="w-5 h-5 mr-2 text-yellow-400" />
                            Current Scores
                        </h3>
                        {leaderboard?.map((player, index) => (
                            <div
                                key={player.userId}
                                className={`flex items-center space-x-3 p-3 rounded-lg ${index === 0
                                    ? 'bg-yellow-500/20 border border-yellow-400/50'
                                    : 'bg-white/5'
                                    }`}
                            >
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${index === 0 ? 'bg-yellow-500 text-white' : 'bg-white/20 text-white'
                                    }`}>
                                    {index + 1}
                                </div>
                                <Avatar className="w-8 h-8">
                                    <AvatarFallback className="bg-gradient-to-r from-blue-400 to-purple-500 text-white text-sm">
                                        {player.username.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <span className="text-white font-medium flex-1">
                                    {player.username}
                                </span>
                                <span className="text-white font-bold">
                                    {player.score} pts
                                </span>
                            </div>
                        ))}
                    </div>
                    <div className="text-center">
                        <p className="text-white/80">Next round starting...</p>
                        <div className="flex justify-center mt-2">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default BetweenRounds;