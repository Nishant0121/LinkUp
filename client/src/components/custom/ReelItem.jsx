import { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import {
    Heart,
    MessageCircle,
    Share2,
    MoreVertical,
    Volume2,
    VolumeX,
    Send,
    X,
    UserPlus,
    Music,
    ChevronUp,
    ChevronDown,
    Hash,
    Type
} from 'lucide-react';

export default function ReelItem({ reel, onLike, onComment, isActive }) {
    const [commentText, setCommentText] = useState('');
    const [showComments, setShowComments] = useState(false);
    const [showCaptionDrawer, setShowCaptionDrawer] = useState(false);
    const [isLiked, setIsLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(reel.likes.length);
    const [isFollowing, setIsFollowing] = useState(false);
    const videoRef = useRef(null);
    const { user } = useAuth();
    const [isMuted, setIsMuted] = useState(true);

    const toggleMute = () => {
        setIsMuted(!isMuted);
        if (videoRef.current) {
            videoRef.current.muted = !isMuted;
        }
    };

    useEffect(() => {
        setIsLiked(reel.likes.includes(user?._id));
    }, [reel.likes, user?._id]);

    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.muted = isMuted;
            if (isActive) {
                videoRef.current.play().catch(err => console.error("Play error:", err));
            } else {
                videoRef.current.pause();
                videoRef.current.currentTime = 0;
            }
        }
    }, [isActive, isMuted]);

    const handleLike = async () => {
        try {
            await onLike(reel._id);
            setIsLiked(!isLiked);
            setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
        } catch (error) {
            toast.error('Failed to update like');
        }
    };

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;

        try {
            await onComment(reel._id, commentText);
            setCommentText('');
        } catch (error) {
            toast.error('Failed to add comment');
        }
    };

    const formatNumber = (num) => {
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num.toString();
    };

    const toggleCaptionDrawer = () => {
        setShowCaptionDrawer(!showCaptionDrawer);
        // Close comments drawer if open
        if (showComments) setShowComments(false);
    };

    const toggleCommentsDrawer = () => {
        setShowComments(!showComments);
        // Close caption drawer if open
        if (showCaptionDrawer) setShowCaptionDrawer(false);
    };

    return (
        <div className="relative h-screen w-full bg-black flex items-center justify-center overflow-hidden">
            {/* Video */}
            <video
                ref={videoRef}
                src={reel.videoUrl}
                loop
                muted={isMuted}
                onClick={toggleMute}
                className="h-full w-full cursor-pointer"
                poster={reel.thumbnailUrl}
                playsInline
            />

            {/* Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

            {/* Mute Button */}
            <Button
                variant="ghost"
                size="icon"
                className="absolute top-20 right-4 z-10 text-white bg-black/30 backdrop-blur-sm hover:bg-black/50 border border-white/20"
                onClick={toggleMute}
            >
                {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </Button>

            {/* User Info - Always Visible */}
            <div className="absolute bottom-20 left-4 right-20 text-white z-10">
                <div className="flex items-center mb-3">
                    <Avatar className="h-12 w-12 mr-3 ring-2 ring-white/20">
                        <AvatarImage src={reel.user.profilePicture} />
                        <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white font-bold">
                            {reel.user.username.charAt(0).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <div className="flex items-center space-x-2">
                            <span className="font-bold text-lg">@{reel.user.username}</span>
                            {!isFollowing && reel.user._id !== user?._id && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 px-2 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white text-xs border border-white/20"
                                    onClick={() => setIsFollowing(true)}
                                >
                                    <UserPlus className="h-3 w-3 mr-1" />
                                    Follow
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Caption Preview & Expand Button */}
                {(reel.caption || (reel.tags && reel.tags.length > 0)) && (
                    <div className="mb-3">
                        <Button
                            variant="ghost"
                            className="p-0 h-auto text-left text-white hover:bg-transparent group"
                            onClick={toggleCaptionDrawer}
                        >
                            <div className="flex items-center space-x-2">
                                {showCaptionDrawer ? (
                                    <ChevronDown className="h-4 w-4 text-white/60" />
                                ) : (
                                    <ChevronUp className="h-4 w-4 text-white/60" />
                                )}
                                {reel.caption ? (
                                    <p className="text-white leading-relaxed max-w-sm truncate group-hover:text-white/80 transition-colors">
                                        {reel.caption}
                                    </p>
                                ) : (
                                    <div className="flex items-center space-x-1">
                                        <Hash className="h-4 w-4" />
                                        <span className="text-sm">View tags</span>
                                    </div>
                                )}

                            </div>
                        </Button>
                    </div>
                )}

                {/* Music Info */}
                <div className="flex items-center space-x-2 text-sm text-white/80">
                    <Music className="h-4 w-4" />
                    <span className="truncate">Original Audio • @{reel.user.username}</span>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="absolute right-4 bottom-40 flex flex-col items-center space-y-6 z-10">
                {/* Like Button */}
                <div className="flex flex-col items-center">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-14 w-14 text-white hover:bg-white/10 transition-all duration-300"
                        onClick={handleLike}
                    >
                        <Heart
                            className={`h-8 w-8 transition-all duration-300 ${isLiked
                                ? 'fill-red-500 text-red-500 scale-110'
                                : 'hover:scale-110'
                                }`}
                        />
                    </Button>
                    <span className="text-white text-sm font-medium mt-1">
                        {formatNumber(likeCount)}
                    </span>
                </div>

                {/* Comment Button */}
                <div className="flex flex-col items-center">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-14 w-14 text-white hover:bg-white/10 transition-all duration-300"
                        onClick={toggleCommentsDrawer}
                    >
                        <MessageCircle className="h-8 w-8 hover:scale-110 transition-transform duration-300" />
                    </Button>
                    <span className="text-white text-sm font-medium mt-1">
                        {formatNumber(reel.comments.length)}
                    </span>
                </div>

                {/* Share Button */}
                <div className="flex flex-col items-center">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-14 w-14 text-white hover:bg-white/10 transition-all duration-300"
                    >
                        <Share2 className="h-8 w-8 hover:scale-110 transition-transform duration-300" />
                    </Button>
                    {/* <span className="text-white text-sm font-medium mt-1">Share</span> */}
                </div>

                {/* More Options */}
                {/* <Button
                    variant="ghost"
                    size="icon"
                    className="h-14 w-14 text-white hover:bg-white/10 transition-all duration-300"
                >
                    <MoreVertical className="h-8 w-8 hover:scale-110 transition-transform duration-300" />
                </Button> */}
            </div>

            {/* Caption & Tags Drawer */}
            <div
                className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t z-50 from-black/95 via-black/90 to-transparent backdrop-blur-xl border-t border-white/10 transition-all duration-500 ease-out ${showCaptionDrawer
                    ? 'transform translate-y-0 opacity-100'
                    : 'transform translate-y-full opacity-0 pointer-events-none'
                    }`}
            >
                <div className="p-6 pt-8">
                    {/* Drawer Handle */}
                    <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-12 h-1 bg-white/30 rounded-full" />

                    {/* Header */}
                    <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center space-x-2">
                            <Type className="h-5 w-5 text-white" />
                            <h3 className="text-white font-bold text-lg">Caption & Tags</h3>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="text-white hover:bg-white/10"
                            onClick={() => setShowCaptionDrawer(false)}
                        >
                            <X className="h-5 w-5" />
                        </Button>
                    </div>

                    {/* Content */}
                    <div className="space-y-4">
                        {reel.caption && (
                            <div>
                                <h4 className="text-white/80 text-sm font-medium mb-2">Caption</h4>
                                <p className="text-white leading-relaxed text-base">
                                    {reel.caption}
                                </p>
                            </div>
                        )}

                        {reel.tags && reel.tags.length > 0 && (
                            <div>
                                <h4 className="text-white/80 text-sm font-medium mb-2">Tags</h4>
                                <div className="flex flex-wrap gap-2">
                                    {reel.tags.map((tag, index) => (
                                        <span
                                            key={index}
                                            className="text-sm bg-blue-500/20 backdrop-blur-sm text-blue-300 px-3 py-2 rounded-full border border-blue-500/30 hover:bg-blue-500/30 transition-colors cursor-pointer"
                                        >
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Comments Drawer */}
            <div
                className={`absolute w-full bottom-20 max-w-[720px] mx-auto h-[70vh] flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-white/30 scrollbar-track-transparent bg-black/95 backdrop-blur-xl border-l border-white/10 z-50 flex flex-col transition-all duration-500 ease-out ${showComments
                    ? 'transform translate-y-0 opacity-100'
                    : 'transform translate-y-full opacity-0 pointer-events-none'
                    }`}
            >
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-white/10">
                    <div className="flex items-center space-x-2">
                        <MessageCircle className="h-5 w-5 text-white" />
                        <h3 className="text-white font-bold text-lg">Comments</h3>
                        <span className="text-white/60 text-sm">({reel.comments.length})</span>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-white top-16 hover:bg-white/10"
                        onClick={() => setShowComments(false)}
                    >
                        <X className="h-5 w-5" />
                    </Button>
                </div>

                {/* Comments List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {reel.comments.map((comment, index) => (
                        <div
                            key={comment._id}
                            className={`flex items-start space-x-3 animate-fadeInUp opacity-0`}
                            style={{
                                animationDelay: `${index * 100}ms`,
                                animationFillMode: 'forwards'
                            }}
                        >
                            <Avatar className="h-10 w-10 ring-1 ring-white/20">
                                <AvatarImage src={comment.user.profilePicture} />
                                <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-sm">
                                    {comment?.user?.username?.charAt(0)?.toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                                <p className="text-white font-semibold text-sm">
                                    {comment.user.username}
                                </p>
                                <p className="text-white/90 text-sm leading-relaxed break-words">
                                    {comment.text}
                                </p>
                                <div className="text-white/60 text-xs mt-1">
                                    Just now
                                </div>
                            </div>
                        </div>
                    ))}

                    {reel.comments.length === 0 && (
                        <div className="text-center text-white/60 mt-12 animate-fadeIn">
                            <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                            <p>No comments yet</p>
                            <p className="text-sm">Be the first to comment!</p>
                        </div>
                    )}
                </div>

                {/* Comment Input */}
                <div className="p-4 border-t border-white/10">
                    <form onSubmit={handleCommentSubmit} className="flex space-x-2">
                        <Avatar className="h-8 w-8 ring-1 ring-white/20">
                            <AvatarImage src={user?.profilePicture} />
                            <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-xs">
                                {user?.username?.charAt(0)?.toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 flex space-x-2">
                            <input
                                type="text"
                                value={commentText}
                                onChange={(e) => setCommentText(e.target.value)}
                                placeholder="Add a comment..."
                                className="flex-1 bg-white/10 backdrop-blur-sm text-white placeholder-white/60 p-3 rounded-full border border-white/20 focus:border-white/40 focus:outline-none transition-all duration-300"
                            />
                            <Button
                                type="submit"
                                disabled={!commentText.trim()}
                                className="h-12 w-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                            >
                                <Send className="h-5 w-5" />
                            </Button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Overlay when drawers are open */}
            {(showComments || showCaptionDrawer) && (
                <div
                    className="absolute inset-0 bg-black/20 z-20 animate-fadeIn"
                    onClick={() => {
                        setShowComments(false);
                        setShowCaptionDrawer(false);
                    }}
                />
            )}

            <style jsx>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-out;
                }

                .animate-fadeInUp {
                    animation: fadeInUp 0.5s ease-out;
                }
            `}</style>
        </div>
    );
}