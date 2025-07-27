import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Eye, CheckCircle } from 'lucide-react';

const VotingScreen = ({
    currentStatements,
    currentPlayerName,
    voteIndex,
    onVote,
    revealedLie,
    isBetweenRounds
}) => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
            <Card className="w-full max-w-2xl bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
                <CardHeader className="text-center space-y-4">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-r from-red-400 to-pink-500 rounded-full flex items-center justify-center">
                        <Eye className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold text-white">
                        Guess the Lie!
                    </CardTitle>
                    <div className="flex items-center justify-center space-x-2">
                        <Avatar className="w-8 h-8">
                            <AvatarFallback className="bg-gradient-to-r from-blue-400 to-purple-500 text-white text-sm">
                                {currentPlayerName?.charAt(0).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <span className="text-white/80">{currentPlayerName}'s statements:</span>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    {currentStatements.map((statement, index) => (
                        <div
                            key={index}
                            className={`relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-300 ${revealedLie !== null
                                ? index === revealedLie
                                    ? 'bg-red-500/20 border-red-400 shadow-red-400/50 shadow-lg'
                                    : 'bg-green-500/20 border-green-400'
                                : voteIndex === index
                                    ? 'bg-blue-500/20 border-blue-400 transform scale-105'
                                    : 'bg-white/5 border-white/20 hover:bg-white/10 hover:border-white/30'
                                }`}
                            onClick={() => !isBetweenRounds && voteIndex === null && onVote(index)}
                        >
                            <div className="flex items-start space-x-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${revealedLie !== null
                                    ? index === revealedLie
                                        ? 'bg-red-500 text-white'
                                        : 'bg-green-500 text-white'
                                    : voteIndex === index
                                        ? 'bg-blue-500 text-white'
                                        : 'bg-white/20 text-white'
                                    }`}>
                                    {index + 1}
                                </div>
                                <div className="flex-1">
                                    <p className="text-white font-medium">{statement}</p>
                                    {revealedLie !== null && index === revealedLie && (
                                        <Badge className="mt-2 bg-red-500/20 text-red-300 border-red-400/50">
                                            This was the lie!
                                        </Badge>
                                    )}
                                </div>
                                {voteIndex === index && (
                                    <CheckCircle className="w-6 h-6 text-blue-400" />
                                )}
                            </div>
                        </div>
                    ))}

                    {voteIndex !== null && !isBetweenRounds && (
                        <div className="text-center py-4">
                            <Badge className="bg-blue-500/20 text-blue-300 border-blue-400/50">
                                You voted for statement {voteIndex + 1}
                            </Badge>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default VotingScreen;