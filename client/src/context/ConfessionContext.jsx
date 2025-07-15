import { createContext, useContext, useState, useEffect } from 'react';
import { useSocket } from './SocketContext';
import {
    createConfession,
    addReaction,
    addReply,
    getConfessions
} from '../service/ConfessionService';

const ConfessionContext = createContext();

export const ConfessionProvider = ({ children }) => {
    const [confessions, setConfessions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { socket } = useSocket();
    const token = document.cookie.split(';').find(c => c.trim().startsWith('token='))?.split('=')[1];

    const fetchConfessions = async (roomId) => {
        try {
            setLoading(true);
            const data = await getConfessions(roomId);
            setConfessions(data);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const postConfession = async (text, anonymous, roomId) => {
        try {
            const newConfession = await createConfession(text, anonymous, roomId, token);
            return newConfession;
        } catch (err) {
            setError(err.message);
            throw err;
        }
    };

    const reactToConfession = async (confessionId, emoji, anonymous) => {
        try {
            const updatedConfession = await addReaction(confessionId, emoji, anonymous, token);
            setConfessions(prev => prev.map(conf =>
                conf._id === updatedConfession._id ? updatedConfession : conf
            ));
        } catch (err) {
            setError(err.message);
            throw err;
        }
    };

    const replyToConfession = async (confessionId, text, anonymous) => {
        try {
            const updatedConfession = await addReply(confessionId, text, anonymous, token);
            setConfessions(prev => prev.map(conf =>
                conf._id === updatedConfession._id ? updatedConfession : conf
            ));
        } catch (err) {
            setError(err.message);
            throw err;
        }
    };

    useEffect(() => {
        if (!socket) return;

        const handleNewConfession = (confession) => {
            setConfessions(prev => {
                const exists = prev.some(c => c._id === confession._id);
                return exists ? prev : [confession, ...prev];
            });
        };

        const handleReactionUpdate = ({ confessionId, reactions }) => {
            setConfessions(prev => prev.map(conf =>
                conf._id === confessionId ? { ...conf, reactions } : conf
            ));
        };

        const handleReplyUpdate = ({ confessionId, replies }) => {
            setConfessions(prev => prev.map(conf =>
                conf._id === confessionId ? { ...conf, replies } : conf
            ));
        };

        socket.on('confession-added', handleNewConfession);
        socket.on('reaction-updated', handleReactionUpdate);
        socket.on('reply-updated', handleReplyUpdate);

        return () => {
            socket.off('confession-added', handleNewConfession);
            socket.off('reaction-updated', handleReactionUpdate);
            socket.off('reply-updated', handleReplyUpdate);
        };
    }, [socket]);

    return (
        <ConfessionContext.Provider
            value={{
                confessions,
                loading,
                error,
                fetchConfessions,
                postConfession,
                reactToConfession,
                replyToConfession
            }}
        >
            {children}
        </ConfessionContext.Provider>
    );
};

export const useConfessions = () => useContext(ConfessionContext);
