import { Card } from "../../ui/card";
import { Loader2, User } from "lucide-react";

export const LoadingScreen = () => {
    return (
        <Card className="p-8 max-w-md mx-auto bg-white/10 backdrop-blur-lg border-0 shadow-2xl">
            <div className="text-center space-y-6">
                {/* Loading Icon */}
                <div className="flex justify-center">
                    <div className="p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full shadow-lg">
                        <User className="w-12 h-12 text-white" />
                    </div>
                </div>

                {/* Title */}
                <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-white">
                        Loading User...
                    </h2>
                    <p className="text-white/70">
                        Setting up your anonymous profile
                    </p>
                </div>

                {/* Loading Animation */}
                <div className="flex justify-center items-center space-x-2 py-4">
                    <Loader2 className="w-6 h-6 text-purple-400 animate-spin" />
                    <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                </div>

                {/* Status */}
                <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-white/60 text-sm">
                        🔐 Preparing secure anonymous session...
                    </p>
                </div>
            </div>
        </Card>
    );
};