import { Button } from "../../ui/button";
import { Card } from "../../ui/card";
import { Eye, Users, MessageCircle, Video, Heart } from "lucide-react";

export const IdleScreen = ({ onJoinMatchmaking }) => {
    return (
        <Card className="p-8 max-w-lg mx-auto bg-white/10 backdrop-blur-lg border-0 shadow-2xl">
            <div className="text-center space-y-6">
                {/* Logo/Icon */}
                <div className="flex justify-center">
                    <div className="p-4 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full shadow-lg">
                        <Eye className="w-12 h-12 text-white" />
                    </div>
                </div>

                {/* Title */}
                <div className="space-y-2">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
                        Blind Chat
                    </h1>
                    <p className="text-black/80 text-lg">
                        Connect with strangers anonymously
                    </p>
                </div>

                {/* Features */}
                <div className="grid grid-cols-2 gap-4 my-8">
                    <div className="flex flex-col items-center space-y-2 p-4 bg-white/5 rounded-lg">
                        <MessageCircle className="w-6 h-6 text-blue-400" />
                        <span className="text-black/70 text-sm">Anonymous Chat</span>
                    </div>
                    <div className="flex flex-col items-center space-y-2 p-4 bg-white/5 rounded-lg">
                        <Video className="w-6 h-6 text-green-400" />
                        <span className="text-black/70 text-sm">Video Reveal</span>
                    </div>
                    <div className="flex flex-col items-center space-y-2 p-4 bg-white/5 rounded-lg">
                        <Users className="w-6 h-6 text-yellow-400" />
                        <span className="text-black/70 text-sm">Quick Match</span>
                    </div>
                    <div className="flex flex-col items-center space-y-2 p-4 bg-white/5 rounded-lg">
                        <Heart className="w-6 h-6 text-red-400" />
                        <span className="text-black/70 text-sm">Safe Space</span>
                    </div>
                </div>

                {/* Description */}
                <div className="text-black/60 text-sm space-y-2">
                    <p>• Chat anonymously for 3 minutes</p>
                    <p>• Choose to reveal identities or stay anonymous</p>
                    <p>• Video call if both parties agree</p>
                </div>

                {/* CTA Button */}
                <Button
                    onClick={onJoinMatchmaking}
                    className="w-full py-4 text-lg font-semibold bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white border-0 shadow-lg transform hover:scale-105 transition-all duration-200"
                >
                    🔍 Find a Match
                </Button>

                <p className="text-black/40 text-xs">
                    By clicking "Find a Match", you agree to chat respectfully
                </p>
            </div>
        </Card>
    );
};