import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, X } from 'lucide-react';

const MatchmakingScreen = ({ onCancel }) => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
            <Card className="w-full max-w-md bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
                <CardHeader className="text-center space-y-4">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                        <Loader2 className="w-8 h-8 text-white animate-spin" />
                    </div>
                    <CardTitle className="text-2xl font-bold text-white">
                        Looking for players...
                    </CardTitle>
                    <p className="text-white/80">
                        Waiting for 4 players to start the game
                    </p>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex justify-center">
                        <div className="flex space-x-2">
                            {[1, 2, 3, 4].map((i) => (
                                <div
                                    key={i}
                                    className={`w-3 h-3 rounded-full ${i === 1 ? 'bg-green-400 animate-pulse' : 'bg-white/30'
                                        }`}
                                />
                            ))}
                        </div>
                    </div>
                    <Button
                        onClick={onCancel}
                        variant="outline"
                        className="w-full border-red-500/50 text-red-400 hover:bg-red-500/10 hover:border-red-400"
                    >
                        <X className="w-4 h-4 mr-2" />
                        Cancel Matchmaking
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
};

export default MatchmakingScreen;