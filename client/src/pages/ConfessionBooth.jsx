import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { ConfessionForm } from '../components/custom/ConfessionForm';
import { ConfessionItem } from '../components/custom/ConfessionItem';
import { useConfessions } from '../context/ConfessionContext';
import { useAuth } from '../context/AuthContext';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export const ConfessionBooth = () => {
    const { roomId } = useParams();
    const { user } = useAuth();
    const {
        confessions,
        setConfessions,
        loading,
        error,
        fetchConfessions,
        postConfession,
        reactToConfession,
        replyToConfession,
    } = useConfessions();
    const { socket } = useSocket();

    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (roomId && user?._id) {
            fetchConfessions(roomId);
            socket?.emit('join_confession_room', { roomId, userId: user._id });
        }

        return () => {
            if (roomId && user?._id) {
                socket?.emit('leave_confession_room', { roomId, userId: user._id });
            }
        };
    }, [roomId, socket, user?._id]);

    useEffect(() => {
        socket?.on('new-confession', (newConfession) => {
            setConfessions((prev) => {
                const alreadyExists = prev.some((c) => c._id === newConfession._id);
                return alreadyExists ? prev : [newConfession, ...prev];
            });
        });

        return () => {
            socket?.off('new-confession');
        };
    }, [socket, setConfessions]);

    const handleSubmitConfession = async (text, anonymous) => {
        try {
            const confession = await postConfession(text, anonymous, roomId);
            socket?.emit('new-confession', confession);
            setOpen(false); // Close modal
        } catch (error) {
            console.error('Error submitting confession:', error);
        }
    };

    const handleReact = async (confessionId, emoji, anonymous) => {
        try {
            await reactToConfession(confessionId, emoji, anonymous);
            socket?.emit('new-reaction', { confessionId });
        } catch (error) {
            console.error('Error reacting:', error);
        }
    };

    const handleReply = async (confessionId, text, anonymous) => {
        try {
            await replyToConfession(confessionId, text, anonymous);
            socket?.emit('new-reply', { confessionId });
        } catch (error) {
            console.error('Error replying:', error);
        }
    };

    if (loading) return <div className="p-4">Loading...</div>;
    if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

    return (
        <div className="container mx-auto p-4 max-w-2xl relative">
            <h1 className="text-2xl font-bold mb-6">Confession Booth</h1>

            {/* Confession List */}
            <div className="space-y-4 pb-20">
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

            {/* Floating Add Button + Modal */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button
                        variant="default"
                        className="fixed bottom-6 right-6 z-50 shadow-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700"
                    >
                        + Add Confession
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>New Confession</DialogTitle>
                    </DialogHeader>
                    <ConfessionForm onSubmit={handleSubmitConfession} />
                </DialogContent>
            </Dialog>
        </div>
    );
};
