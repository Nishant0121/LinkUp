import { Card } from "../../ui/card";
import { Loader2, Search, Users } from "lucide-react";

export const WaitingScreen = () => {
    return (
        <Card className="p-8 max-w-lg mx-auto bg-white/10 backdrop-blur-lg border-0 shadow-2xl">
            <div className="text-center space-y-6">
                {/* Animated Icon */}
                <div className="flex justify-center">
                    <div className="relative">
                        <div className="p-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full shadow-lg">
                            <Search className="w-12 h-12 text-white" />
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full animate-ping opacity-20"></div>
                    </div>
                </div>

                {/* Title */}
                <div className="space-y-2">
                    <h2 className="text-3xl font-bold text-black">
                        Finding Your Match
                    </h2>
                    <p className="text-black/70 text-lg">
                        Looking for someone special to chat with...
                    </p>
                </div>

                {/* Loading Animation */}
                <div className="flex justify-center items-center space-x-2 py-4">
                    <Loader2 className="w-6 h-6 text-pink-400 animate-spin" />
                    <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                </div>

                {/* Status Messages */}
                <div className="space-y-3">
                    <div className="flex items-center justify-center space-x-2 text-black/60">
                        <Users className="w-4 h-4" />
                        <span className="text-sm">Searching for available users...</span>
                    </div>

                    <div className="bg-white/5 rounded-lg p-4">
                        <p className="text-black/50 text-xs">
                            💡 <strong>Tip:</strong> Be respectful and kind in your conversation.
                            This helps create a positive experience for everyone!
                        </p>
                    </div>
                </div>

                {/* Progress Indicator */}
                <div className="w-full bg-white/10 rounded-full h-2">
                    <div className="bg-gradient-to-r from-pink-500 to-purple-600 h-2 rounded-full animate-pulse w-3/4"></div>
                </div>

                <p className="text-black/40 text-xs">
                    Average wait time: 30-60 seconds
                </p>
            </div>
        </Card>
    );
};