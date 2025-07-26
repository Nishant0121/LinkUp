import { Button } from "../../ui/button";
import { Card } from "../../ui/card";
import { Eye, EyeOff, Video, Users, Clock } from "lucide-react";

export const RevealingScreen = ({ onChoice, choices, currentUserId }) => {
    const hasChoices = Object.keys(choices).length > 0;
    const currentUserHasChosen = currentUserId && choices[currentUserId];
    const shouldShowWaiting = currentUserHasChosen;

    return (
        <Card className="p-8 max-w-lg mx-auto bg-white/10 backdrop-blur-lg border-0 shadow-2xl">
            <div className="text-center space-y-6">
                {/* Icon */}
                <div className="flex justify-center">
                    <div className="p-4 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-full shadow-lg">
                        <Clock className="w-12 h-12 text-white" />
                    </div>
                </div>

                {/* Title */}
                <div className="space-y-2">
                    <h2 className="text-3xl font-bold text-black">
                        ⏰ Time's Up!
                    </h2>
                    <p className="text-black/80 text-lg">
                        What would you like to do next?
                    </p>
                </div>

                {/* Description */}
                <div className="bg-white/5 rounded-lg p-4 space-y-2">
                    <p className="text-black/70 text-sm">
                        You've had a great conversation! Now you can choose to:
                    </p>
                    <div className="text-black/60 text-xs space-y-1">
                        <p>🎥 <strong>Reveal & Connect:</strong> Show your faces and continue with video</p>
                        <p>👋 <strong>Leave:</strong> End the conversation here and return to home</p>
                    </div>
                </div>

                {!shouldShowWaiting ? (
                    <div className="space-y-4">
                        {/* Choice Buttons */}
                        <div className="grid grid-cols-1 gap-3">
                            <Button
                                onClick={() => onChoice("reveal")}
                                className="w-full py-4 text-lg font-semibold bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-black border-0 shadow-lg transform hover:scale-105 transition-all duration-200"
                            >
                                <div className="flex items-center justify-center space-x-2">
                                    <Video className="w-5 h-5" />
                                    <span>Reveal & Video Chat</span>
                                </div>
                            </Button>

                            <Button
                                onClick={() => onChoice("leave")}
                                variant="outline"
                                className="w-full py-4 text-lg font-semibold bg-white/10 hover:bg-white/20 text-black border-white/30 hover:border-white/50 shadow-lg transform hover:scale-105 transition-all duration-200"
                            >
                                <div className="flex items-center justify-center space-x-2">
                                    <EyeOff className="w-5 h-5" />
                                    <span>Stay Anonymous & Leave</span>
                                </div>
                            </Button>
                        </div>

                        <p className="text-black/40 text-xs">
                            Both users must choose "Reveal" to start a video call
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {/* Waiting State */}
                        <div className="flex justify-center">
                            <div className="p-4 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full shadow-lg animate-pulse">
                                <Users className="w-8 h-8 text-black" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-xl font-semibold text-black">
                                Waiting for Response...
                            </h3>
                            <p className="text-black/70">
                                The other person is making their choice
                            </p>
                        </div>

                        <div className="bg-white/5 rounded-lg p-4">
                            <div className="flex items-center justify-center space-x-2">
                                <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                            <p className="text-black/50 text-xs text-center mt-2">
                                Decision submitted successfully
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </Card>
    );
};