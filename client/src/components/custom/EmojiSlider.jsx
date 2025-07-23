import React, { useState } from "react";
import { Star, Send } from "lucide-react";
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useSocket } from "../../context/SocketContext";

const emojiMap = {
    1: "😵",
    2: "😬",
    3: "😕",
    4: "😐",
    5: "🙂",
    6: "😊",
    7: "👌",
    8: "😍",
    9: "🤩",
    10: "🔥",
};

const ratingLabels = {
    1: "Terrible",
    2: "Poor",
    3: "Below Average",
    4: "Fair",
    5: "Average",
    6: "Good",
    7: "Great",
    8: "Excellent",
    9: "Outstanding",
    10: "Perfect",
};

const EmojiSlider = ({ outfitId, onRate }) => {
    const [score, setScore] = useState([5]);
    const [hasRated, setHasRated] = useState(false);
    const [isRating, setIsRating] = useState(false);
    const { socket } = useSocket();
    const user = JSON.parse(localStorage.getItem("user"));

    const currentScore = score[0];
    const currentEmoji = emojiMap[currentScore] || "🤔";
    const currentLabel = ratingLabels[currentScore] || "Rate this";

    const handleRate = async () => {
        setIsRating(true);
        const emoji = currentEmoji;
        const userId = user._id;

        socket.emit("rateOutfit", {
            outfitId,
            userId,
            score: currentScore,
            emoji,
        });

        // Simulate rating completion
        setTimeout(() => {
            setHasRated(true);
            setIsRating(false);
            if (onRate) {
                onRate({ outfitId, score: currentScore, emoji });
            }
        }, 500);
    };

    const getSliderColor = (value) => {
        if (value <= 3) return "bg-red-500";
        if (value <= 5) return "bg-yellow-500";
        if (value <= 7) return "bg-blue-500";
        return "bg-green-500";
    };

    if (hasRated) {
        return (
            <div className="text-center py-2">
                <div className="flex items-center justify-center gap-2 text-green-600">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-sm font-medium">Thanks for rating!</span>
                </div>
                <div className="text-2xl mt-1">{currentEmoji}</div>
            </div>
        );
    }

    return (
        <div className="space-y-4 p-3 bg-gray-50 rounded-lg">
            {/* Header */}
            <div className="text-center">
                <h4 className="text-sm font-medium text-gray-700 mb-1">Rate this outfit</h4>
                <div className="flex items-center justify-center gap-2">
                    <span className="text-3xl">{currentEmoji}</span>
                    <div className="text-center">
                        <div className="text-lg font-semibold text-gray-800">{currentScore}/10</div>
                        <div className="text-xs text-gray-500">{currentLabel}</div>
                    </div>
                </div>
            </div>

            {/* Custom Slider */}
            <div className="px-2">
                <div className="relative">
                    <Slider
                        value={score}
                        onValueChange={setScore}
                        max={10}
                        min={1}
                        step={1}
                        className="w-full"
                    />

                    {/* Score markers */}
                    <div className="flex justify-between mt-2 px-1">
                        {[1, 3, 5, 7, 10].map((num) => (
                            <div key={num} className="text-center">
                                <div className="text-xs text-gray-400">{num}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Rating Scale Visual */}
            <div className="flex justify-between items-center text-xs px-1">
                <div className="flex items-center gap-1 text-red-500">
                    <span>😵</span>
                    <span>Poor</span>
                </div>
                <div className="flex items-center gap-1 text-green-500">
                    <span>🔥</span>
                    <span>Amazing</span>
                </div>
            </div>

            {/* Rate Button */}
            <Button
                onClick={handleRate}
                disabled={isRating}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white transition-all duration-200 flex items-center justify-center gap-2"
                size="sm"
            >
                {isRating ? (
                    <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Rating...
                    </>
                ) : (
                    <>
                        <Send className="w-4 h-4" />
                        Submit Rating
                    </>
                )}
            </Button>
        </div>
    );
};

export default EmojiSlider;