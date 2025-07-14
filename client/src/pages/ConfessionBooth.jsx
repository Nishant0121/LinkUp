import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { ConfessionForm } from '../components/custom/ConfessionForm';
import { ConfessionItem } from '../components/custom/ConfessionItem';
import { useConfessions } from '../context/ConfessionContext';
import { useAuth } from '../context/AuthContext';

export const ConfessionBooth = () => {
    const { roomId } = useParams();
    const { user } = useAuth();
    const {
        confessions,
        loading,
        error,
        fetchConfessions,
        postConfession,
        reactToConfession,
        replyToConfession
    } = useConfessions();
    const { socket } = useSocket();

    useEffect(() => {
        if (roomId && user?._id) {
            fetchConfessions(roomId);
            socket?.emit('join_room', { roomId, userId: user._id });
        }

        return () => {
            if (roomId && user?._id) {
                socket?.emit('leave_room', { roomId, userId: user._id });
            }
        };
    }, [roomId, socket, user?._id]);

    const handleSubmitConfession = async (text, anonymous) => {
        try {
            const confession = await postConfession(text, anonymous, roomId);
            socket?.emit('new-confession', confession);
        } catch (error) {
            console.error("Error submitting confession:", error);
        }
    };

    const handleReact = async (confessionId, emoji, anonymous) => {
        try {
            await reactToConfession(confessionId, emoji, anonymous);
            socket?.emit('new-reaction', { confessionId });
        } catch (error) {
            console.error("Error reacting to confession:", error);
        }
    };

    const handleReply = async (confessionId, text, anonymous) => {
        try {
            await replyToConfession(confessionId, text, anonymous);
            socket?.emit('new-reply', { confessionId });
        } catch (error) {
            console.error("Error replying to confession:", error);
        }
    };

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;

    return (
        <div className="container mx-auto p-4 max-w-2xl">
            <h1 className="text-2xl font-bold mb-6">Confession Booth</h1>

            <div className="mb-8">
                <ConfessionForm onSubmit={handleSubmitConfession} />
            </div>

            <div className="space-y-4">
                {confessions.length === 0 ? (
                    <p className="text-center text-muted-foreground">
                        No confessions yet. Be the first to share!
                    </p>
                ) : (
                    confessions.map((confession) => (
                        <ConfessionItem
                            key={confession._id}
                            confession={confession}
                            onReact={handleReact}
                            onReply={handleReply}
                        />
                    ))
                )}
            </div>
        </div>
    );
};