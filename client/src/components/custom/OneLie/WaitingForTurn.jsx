import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Clock, Users } from 'lucide-react';

const WaitingForTurn = ({ gameState, currentPlayerName }) => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
            <Card className="w-full max-w-lg bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
                <CardHeader className="text-center space-y-4">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full flex items-center justify-center">
                        <Clock className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-xl font-bold text-white">
                        Round {gameState.currentRound} of {gameState.players.length}
                    </CardTitle>
                    <div className="flex items-center justify-center space-x-2">
                        <Avatar className="w-8 h-8">
                            <AvatarFallback className="bg-gradient-to-r from-green-400 to-blue-500 text-white text-sm">
                                {currentPlayerName?.charAt(0).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <p className="text-white/80">
                            Waiting for <span className="font-semibold text-white">{currentPlayerName}</span> to submit statements...
                        </p>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold text-white flex items-center">
                            <Users className="w-5 h-5 mr-2" />
                            Current Scores
                        </h3>
                        {gameState.players.map((player, index) => (
                            <div
                                key={player.userId}
                                className={`flex items-center space-x-3 p-3 rounded-lg ${player.userId === gameState.players[gameState.currentPlayerIndex]?.userId
                                    ? 'bg-green-500/20 border border-green-400/50'
                                    : 'bg-white/5'
                                    }`}
                            >
                                <Avatar className="w-8 h-8">
                                    <AvatarFallback className="bg-gradient-to-r from-blue-400 to-purple-500 text-white text-sm">
                                        {player.username.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <span className="text-white font-medium flex-1">
                                    {player.username}
                                    {player.userId === gameState.players[gameState.currentPlayerIndex]?.userId && (
                                        <span className="ml-2 text-green-400 text-sm">(current turn)</span>
                                    )}
                                </span>
                                <span className="text-white font-bold">
                                    {player.score} pts
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="text-center">
                        <div className="animate-pulse flex justify-center">
                            <div className="flex space-x-1">
                                <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default WaitingForTurn;