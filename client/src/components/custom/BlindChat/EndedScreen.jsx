import { Card } from "../../ui/card";
import { Heart, Home, RotateCcw } from "lucide-react";

export const EndedScreen = () => {
    return (
        <Card className="p-8 max-w-lg mx-auto bg-white/10 backdrop-blur-lg border-0 shadow-2xl">
            <div className="text-center space-y-6">
                {/* Icon */}
                <div className="flex justify-center">
                    <div className="p-4 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full shadow-lg">
                        <Heart className="w-12 h-12 text-white" />
                    </div>
                </div>

                {/* Title */}
                <div className="space-y-2">
                    <h2 className="text-3xl font-bold text-black">
                        Session Ended
                    </h2>
                    <p className="text-black/80 text-lg">
                        Thanks for using Blind Chat!
                    </p>
                </div>

                {/* Message */}
                <div className="bg-white/5 rounded-lg p-6 space-y-3">
                    <div className="text-black/70 space-y-2">
                        <p className="text-sm">
                            🎭 <strong>Anonymous Connection Complete</strong>
                        </p>
                        <p className="text-xs">
                            The other person chose to end the conversation.
                            We hope you had a meaningful interaction!
                        </p>
                    </div>

                    <div className="border-t border-white/10 pt-3">
                        <p className="text-black/60 text-xs">
                            💡 Remember: Every conversation is a chance to learn something new about the world and yourself.
                        </p>
                    </div>
                </div>

                {/* Redirect Message */}
                <div className="space-y-3">
                    <div className="flex items-center justify-center space-x-2 text-black/60">
                        <RotateCcw className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Redirecting to homepage...</span>
                    </div>

                    <div className="flex items-center justify-center space-x-2">
                        <Home className="w-4 h-4 text-purple-400" />
                        <span className="text-black/50 text-xs">You'll be redirected in a few seconds</span>
                    </div>
                </div>

                {/* Stats or Encouragement */}
                <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg p-4 border border-purple-500/20">
                    <p className="text-black/70 text-sm mb-2">
                        ✨ <strong>Great job!</strong>
                    </p>
                    <p className="text-black/60 text-xs">
                        You participated in a respectful anonymous conversation.
                        Come back anytime to meet new people!
                    </p>
                </div>

                {/* Footer */}
                <p className="text-black/40 text-xs">
                    Want to chat again? Just click "Find a Match" on the homepage!
                </p>
            </div>
        </Card>
    );
};