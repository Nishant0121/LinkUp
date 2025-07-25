import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext.jsx';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [isConnected, setIsConnected] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        if (!user) return;

        const newSocket = io(import.meta.env.VITE_API_BASE_URL, {
            withCredentials: true,
            autoConnect: true,
            auth: {
                userId: user._id  // This is the crucial addition
            }
        });

        // Store the user ID on the socket for easy access
        newSocket.userId = user._id;

        newSocket.on('connect', () => {
            console.log('Socket connected:', newSocket.id, 'for user:', user._id);
            setIsConnected(true);
        });

        newSocket.on('disconnect', () => {
            console.log('Socket disconnected for user:', user._id);
            setIsConnected(false);
        });

        newSocket.on('connect_error', (err) => {
            console.error('Connection error:', err);
        });

        setSocket(newSocket);

        return () => {
            if (newSocket.connected) {
                newSocket.disconnect();
            }
        };
    }, [user]); // Reconnect when user changes

    return (
        <SocketContext.Provider value={{ socket, isConnected }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => {
    const context = useContext(SocketContext);
    if (!context) {
        throw new Error('useSocket must be used within a SocketProvider');
    }
    return context;
};