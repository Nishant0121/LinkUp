import { useState, useEffect, useRef } from 'react';
import ReelItem from './ReelItem';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import axios from 'axios';
import { Loader2, RefreshCw } from 'lucide-react';

export default function ReelsFeed() {
    const [reels, setReels] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [hasInteracted, setHasInteracted] = useState(false);
    const containerRef = useRef(null);

    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const observerRef = useRef(null);

    const { token } = useAuth();

    useEffect(() => {
        fetchReels();
    }, []);

    useEffect(() => {
        if (!hasMore || loading) return;

        const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) {
                setPage(prev => prev + 1);
            }
        }, {
            threshold: 1.0,
        });

        if (observerRef.current) {
            observer.observe(observerRef.current);
        }

        return () => {
            if (observerRef.current) {
                observer.unobserve(observerRef.current);
            }
        };
    }, [hasMore, loading]);

    useEffect(() => {
        if (page > 1) {
            fetchReels(page);
        }
    }, [page]);

    const fetchReels = async (pageNum = 1) => {
        try {
            const response = await axios.get(`http://localhost:5000/api/reels?page=${pageNum}&limit=5`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (response.data.length === 0) {
                setHasMore(false);
            } else {
                setReels(prev => pageNum === 1 ? response.data : [...prev, ...response.data]);
            }
        } catch (error) {
            console.error('Error fetching reels:', error);
            toast.error(error?.response?.data?.message || 'Failed to fetch reels');
        } finally {
            setLoading(false);
        }
    };

    const handleLike = async (reelId) => {
        try {
            const response = await axios.post(
                `http://localhost:5000/api/reels/${reelId}/like`,
                {},
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                }
            );

            const updatedLikes = response.data.likes;

            setReels(prevReels =>
                prevReels.map(reel =>
                    reel._id === reelId
                        ? { ...reel, likes: updatedLikes }
                        : reel
                )
            );
        } catch (error) {
            console.error('Error liking reel:', error);
            toast.error(error?.response?.data?.message || 'Failed to like reel');
        }
    };

    const handleComment = async (reelId, text) => {
        try {
            const response = await axios.post(
                `http://localhost:5000/api/reels/${reelId}/comment`,
                { text },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                }
            );

            const newComment = response.data;

            setReels(prevReels =>
                prevReels.map(reel =>
                    reel._id === reelId
                        ? { ...reel, comments: [...reel.comments, newComment] }
                        : reel
                )
            );
        } catch (error) {
            console.error('Error adding comment:', error);
            toast.error(error?.response?.data?.message || 'Failed to add comment');
        }
    };

    const handleUserInteraction = () => {
        if (!hasInteracted) {
            setHasInteracted(true);
        }
    };

    const handleSwipe = (direction) => {
        handleUserInteraction();
        if (direction === 'up' && currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
        } else if (direction === 'down' && currentIndex < reels.length - 1) {
            setCurrentIndex(currentIndex + 1);
        }
    };

    useEffect(() => {
        const handleWheel = (e) => {
            e.preventDefault();
            if (e.deltaY > 0) {
                handleSwipe('down');
            } else {
                handleSwipe('up');
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                handleSwipe('up');
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                handleSwipe('down');
            }
        };

        const container = containerRef.current;
        if (container) {
            container.addEventListener('wheel', handleWheel, { passive: false });
            window.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            if (container) {
                container.removeEventListener('wheel', handleWheel);
                window.removeEventListener('keydown', handleKeyDown);
            }
        };
    }, [currentIndex, reels.length]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-black text-white">
                <div className="relative">
                    <Loader2 className="h-12 w-12 animate-spin text-purple-500" />
                    <div className="absolute inset-0 h-12 w-12 rounded-full border-2 border-purple-500/20 animate-ping" />
                </div>
                <p className="mt-4 text-lg font-medium">Loading amazing reels...</p>
                <div className="mt-2 flex space-x-1">
                    <div className="h-2 w-2 bg-purple-500 rounded-full animate-bounce" />
                    <div className="h-2 w-2 bg-pink-500 rounded-full animate-bounce delay-100" />
                    <div className="h-2 w-2 bg-red-500 rounded-full animate-bounce delay-200" />
                </div>
            </div>
        );
    }

    if (reels.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-black text-white">
                <div className="text-6xl mb-4">🎬</div>
                <h2 className="text-2xl font-bold mb-2">No Reels Found</h2>
                <p className="text-gray-400 text-center max-w-md">
                    Be the first to share your story! Create an amazing reel and inspire others.
                </p>
                <button
                    onClick={() => fetchReels(1)}
                    className="mt-6 flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full hover:from-purple-600 hover:to-pink-600 transition-all duration-300"
                >
                    <RefreshCw className="h-5 w-5" />
                    <span>Refresh</span>
                </button>
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            className="h-screen w-full overflow-hidden relative bg-black"
        >
            {reels.length > 0 && (
                <div
                    className="h-full w-full transition-transform duration-500 ease-out"
                    style={{ transform: `translateY(-${currentIndex * 100}vh)` }}
                >
                    {reels.map((reel, index) => (
                        <div key={reel._id} className="h-screen w-full">
                            <ReelItem
                                reel={reel}
                                onLike={handleLike}
                                onComment={handleComment}
                                isActive={index === currentIndex}
                            />
                        </div>
                    ))}

                    {/* Lazy load trigger */}
                    {hasMore && (
                        <div
                            ref={observerRef}
                            className="h-[1px] w-full flex items-center justify-center py-8"
                        >
                            <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
                        </div>
                    )}
                </div>
            )}


        </div>
    );
}