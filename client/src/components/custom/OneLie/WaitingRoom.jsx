import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Users, Clock } from 'lucide-react';

const WaitingRoom = ({ gameState }) => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
            <Card className="w-full max-w-lg bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
                <CardHeader className="text-center space-y-4">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-r from-orange-400 to-red-500 rounded-full flex items-center justify-center">
                        <Clock className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold text-white">
                        Waiting for players...
                    </CardTitle>
                    <p className="text-white/80">
                        {gameState.players.length}/4 players joined
                    </p>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        {[...Array(4)].map((_, index) => {
                            const player = gameState.players[index];
                            return (
                                <div
                                    key={index}
                                    className={`p-4 rounded-lg border-2 ${player
                                        ? 'bg-green-500/20 border-green-400/50'
                                        : 'bg-white/5 border-white/20 border-dashed'
                                        }`}
                                >
                                    {player ? (
                                        <div className="flex items-center space-x-3">
                                            <Avatar className="w-8 h-8">
                                                <AvatarFallback className="bg-gradient-to-r from-blue-400 to-purple-500 text-white text-sm">
                                                    {player.username.charAt(0).toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span className="text-white font-medium truncate">
                                                {player.username}
                                            </span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center space-x-3">
                                            <div className="w-8 h-8 rounded-full bg-white/20 animate-pulse" />
                                            <span className="text-white/50">Waiting...</span>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default WaitingRoom;