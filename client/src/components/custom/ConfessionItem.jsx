import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { EyeOff, MessageSquare, ThumbsUp, Heart, Laugh, Clock, Send, User, ChevronUp, ChevronDown } from 'lucide-react';

const EMOJI_OPTIONS = [
    { icon: <ThumbsUp size={16} />, value: '👍' },
    { icon: <Heart size={16} />, value: '❤️' },
    { icon: <Laugh size={16} />, value: '😂' },
];

export const ConfessionItem = ({ confession, onReact, onReply }) => {
    const [replyText, setReplyText] = useState('');
    const [showReplyForm, setShowReplyForm] = useState(false);
    const [anonymousReply, setAnonymousReply] = useState(true);
    const [showReplies, setShowReplies] = useState(true);

    const handleReplySubmit = (e) => {
        e.preventDefault();
        if (!replyText.trim()) return;
        onReply(confession._id, replyText, anonymousReply);
        setReplyText('');
        setShowReplyForm(false);
    };

    const totalReactions = confession.reactions.length;
    const hasReplies = confession.replies.length > 0;

    return (
        <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 to-purple-400/10 rounded-2xl blur-sm group-hover:blur-md transition-all duration-300"></div>

            <div className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                            {confession.anonymous ? (
                                <EyeOff size={16} className="text-white" />
                            ) : (
                                <User size={16} className="text-white" />
                            )}
                        </div>
                        <div>
                            <p className="font-semibold text-gray-800 dark:text-gray-200">
                                {confession.anonymous ? 'Anonymous' : confession.userId?.username || 'Unknown'}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                <Clock size={12} />
                                {new Date(confession.createdAt).toLocaleString()}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                        {totalReactions > 0 && (
                            <span className="flex items-center gap-1">
                                <Heart size={12} />
                                {totalReactions}
                            </span>
                        )}
                        {hasReplies && (
                            <span className="flex items-center gap-1">
                                <MessageSquare size={12} />
                                {confession.replies.length}
                            </span>
                        )}
                    </div>
                </div>

                <div className="mb-4">
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                        {confession.text}
                    </p>
                </div>

                <div className="flex items-center gap-2 mb-4">
                    {EMOJI_OPTIONS.map((emoji) => {
                        const reactionCount = confession.reactions.filter(r => r.emoji === emoji.value).length;
                        return (
                            <Button
                                key={emoji.value}
                                variant="ghost"
                                size="sm"
                                className="h-9 px-3 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-all duration-200 group/btn"
                                onClick={() => onReact(confession._id, emoji.value, true)}
                            >
                                <div className="flex items-center gap-2">
                                    <span className="group-hover/btn:scale-110 transition-transform">
                                        {emoji.icon}
                                    </span>
                                    {reactionCount > 0 && (
                                        <span className="text-xs font-medium bg-purple-100 dark:bg-purple-900/50 px-2 py-1 rounded-full">
                                            {reactionCount}
                                        </span>
                                    )}
                                </div>
                            </Button>
                        );
                    })}
                </div>

                {hasReplies && (
                    <>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30 mb-3"
                            onClick={() => setShowReplies(!showReplies)}
                        >
                            {showReplies ? (
                                <>
                                    <ChevronUp size={16} className="mr-2" />
                                    Hide Replies
                                </>
                            ) : (
                                <>
                                    <ChevronDown size={16} className="mr-2" />
                                    Show Replies
                                </>
                            )}
                        </Button>

                        {showReplies && (
                            <div className="space-y-3 mb-4">
                                <div className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
                                    <MessageSquare size={14} />
                                    Replies
                                </div>
                                {confession.replies.map((reply, index) => (
                                    <div key={index} className="relative">
                                        <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-400 to-pink-400 rounded-full"></div>
                                        <div className="pl-6 py-3 bg-gray-50 dark:bg-gray-900/50 rounded-r-xl">
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center">
                                                    {reply.anonymous ? (
                                                        <EyeOff size={10} className="text-white" />
                                                    ) : (
                                                        <User size={10} className="text-white" />
                                                    )}
                                                </div>
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    {reply.anonymous ? 'Anonymous' : reply.userId?.username || 'Unknown'}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                                                {reply.text}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {showReplyForm ? (
                    <form onSubmit={handleReplySubmit} className="space-y-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4">
                        <div className="relative">
                            <Input
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder="Write a thoughtful reply..."
                                className="pr-12 border-2 border-gray-200 dark:border-gray-700 focus:border-purple-400 rounded-lg"
                                required
                            />
                            <Send size={16} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                <input
                                    type="checkbox"
                                    checked={anonymousReply}
                                    onChange={() => setAnonymousReply(!anonymousReply)}
                                    className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                />
                                <EyeOff size={14} />
                                Reply Anonymously
                            </label>

                            <div className="flex gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setShowReplyForm(false)}
                                    className="rounded-lg"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    size="sm"
                                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg"
                                >
                                    Post Reply
                                </Button>
                            </div>
                        </div>
                    </form>
                ) : (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30 rounded-lg transition-all duration-200"
                        onClick={() => setShowReplyForm(true)}
                    >
                        <MessageSquare size={16} className="mr-2" />
                        Reply
                    </Button>
                )}
            </div>
        </div>
    );
};
