import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Play, Zap } from 'lucide-react';

const JoinScreen = ({ roomId, onJoinRoom, onJoinMatchmaking }) => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
            <Card className="w-full max-w-md bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
                <CardHeader className="text-center space-y-4">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                        <Zap className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-3xl font-bold text-white">
                        Welcome to One Lie!
                    </CardTitle>
                    <p className="text-white/80">
                        A game of deception and detection. Can you spot the lie?
                    </p>
                </CardHeader>
                <CardContent className="space-y-6">
                    {roomId ? (
                        <Button
                            onClick={onJoinRoom}
                            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
                        >
                            <Users className="w-5 h-5 mr-2" />
                            Join Room
                        </Button>
                    ) : (
                        <Button
                            onClick={onJoinMatchmaking}
                            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
                        >
                            <Play className="w-5 h-5 mr-2" />
                            Start Matchmaking
                        </Button>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default JoinScreen;