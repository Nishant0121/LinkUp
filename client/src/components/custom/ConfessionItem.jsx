import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Smile, MessageSquare, ThumbsUp, Heart, Laugh } from 'lucide-react';

const EMOJI_OPTIONS = [
    { icon: <ThumbsUp size={16} />, value: '👍' },
    { icon: <Heart size={16} />, value: '❤️' },
    { icon: <Laugh size={16} />, value: '😂' },
];

export const ConfessionItem = ({
    confession,
    onReact,
    onReply
}) => {
    const [replyText, setReplyText] = useState('');
    const [showReplyForm, setShowReplyForm] = useState(false);
    const [anonymousReply, setAnonymousReply] = useState(true);

    const handleReplySubmit = (e) => {
        e.preventDefault();
        if (!replyText.trim()) return;
        onReply(confession._id, replyText, anonymousReply);
        setReplyText('');
        setShowReplyForm(false);
    };

    return (
        <div className="border rounded-lg p-4 mb-4 bg-background">
            <div className="flex justify-between items-start">
                <div>
                    <p className="font-medium">
                        {confession.anonymous ? 'Anonymous' : confession.userId?.username || 'Unknown'}
                    </p>
                    <p className="text-muted-foreground text-sm">
                        {new Date(confession.createdAt).toLocaleString()}
                    </p>
                </div>
            </div>

            <p className="my-3">{confession.text}</p>

            <div className="flex items-center gap-2 mb-3">
                {EMOJI_OPTIONS.map((emoji) => (
                    <Button
                        key={emoji.value}
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => onReact(confession._id, emoji.value, true)}
                    >
                        {emoji.icon}
                        <span className="ml-1 text-xs">
                            {confession.reactions.filter(r => r.emoji === emoji.value).length}
                        </span>
                    </Button>
                ))}
            </div>

            <div className="space-y-3">
                {confession.replies.map((reply, index) => (
                    <div key={index} className="pl-4 border-l-2 border-primary">
                        <p className="text-sm font-medium">
                            {reply.anonymous ? 'Anonymous' : reply.userId?.username || 'Unknown'}
                        </p>
                        <p className="text-sm">{reply.text}</p>
                    </div>
                ))}

                {showReplyForm ? (
                    <form onSubmit={handleReplySubmit} className="space-y-2">
                        <Input
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write a reply..."
                            className="mt-1"
                            required
                        />
                        <div className="flex items-center gap-2">
                            <label className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    checked={anonymousReply}
                                    onChange={() => setAnonymousReply(!anonymousReply)}
                                    className="h-4 w-4"
                                />
                                <span className="text-sm">Reply Anonymously</span>
                            </label>
                            <Button type="submit" size="sm" className="ml-auto">
                                Post
                            </Button>
                        </div>
                    </form>
                ) : (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground"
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