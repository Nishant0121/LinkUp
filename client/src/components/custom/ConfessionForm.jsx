import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Eye, EyeOff, Send } from 'lucide-react';

export const ConfessionForm = ({ roomId, onSubmit }) => {
    const [text, setText] = useState('');
    const [anonymous, setAnonymous] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!text.trim()) return;

        setIsSubmitting(true);
        try {
            await onSubmit(text, anonymous);
            setText('');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-6 border border-purple-200/50 shadow-lg">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-400/10 to-pink-400/10 blur-3xl"></div>

            <form onSubmit={handleSubmit} className="relative space-y-6">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                        Share Your Confession
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                        Express yourself freely in this safe space
                    </p>
                </div>

                <div className="space-y-3">
                    <Label htmlFor="confession" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Your Confession
                    </Label>
                    <div className="relative">
                        <textarea
                            id="confession"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Share what's on your mind... This is a judgment-free zone 💭"
                            className="w-full min-h-[100px] p-4 rounded-xl border-2 border-gray-200 dark:border-gray-700 focus:border-purple-400 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800 transition-all duration-200 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm resize-none"
                            required
                        />
                        <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                            {text.length}/500
                        </div>
                    </div>
                </div>

                <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 backdrop-blur-sm">
                    <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 block">
                        Privacy Setting
                    </Label>
                    <RadioGroup
                        value={anonymous ? 'anonymous' : 'public'}
                        onValueChange={(value) => setAnonymous(value === 'anonymous')}
                        className="flex gap-6"
                    >
                        <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                            <RadioGroupItem value="anonymous" id="anonymous" className="border-purple-400" />
                            <Label htmlFor="anonymous" className="flex items-center gap-2 cursor-pointer">
                                <EyeOff size={16} className="text-purple-600" />
                                Post Anonymously
                            </Label>
                        </div>
                        <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                            <RadioGroupItem value="public" id="public" className="border-purple-400" />
                            <Label htmlFor="public" className="flex items-center gap-2 cursor-pointer">
                                <Eye size={16} className="text-purple-600" />
                                Post as Yourself
                            </Label>
                        </div>
                    </RadioGroup>
                </div>

                <Button
                    type="submit"
                    disabled={isSubmitting || !text.trim()}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50"
                >
                    {isSubmitting ? (
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            Posting...
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Send size={16} />
                            Post Confession
                        </div>
                    )}
                </Button>
            </form>
        </div>
    );
};
