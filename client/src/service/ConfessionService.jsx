import axios from 'axios';

const API_URL = import.meta.env.VITE_API_BASE_URL;

export const createConfession = async (text, anonymous, roomId, token) => {
    const response = await axios.post(`${API_URL}/api/confessions`, {
        text,
        anonymous,
        roomId
    }, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
};

export const addReaction = async (confessionId, emoji, anonymous, token) => {
    const response = await axios.post(`${API_URL}/api/confessions/reaction`, {
        confessionId,
        emoji,
        anonymous
    }, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
};

export const addReply = async (confessionId, text, anonymous, token) => {
    const response = await axios.post(`${API_URL}/api/confessions/reply`, {
        confessionId,
        text,
        anonymous
    }, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
};

export const getConfessions = async (roomId) => {
    const response = await axios.get(`${API_URL}/api/confessions/${roomId}`);
    return response.data;
};