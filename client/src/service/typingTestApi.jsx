import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL + "/api/typing-test";

// Submit typing test result
export const submitTypingTest = (newStats, token) => {
    return axios.post(`${BASE_URL}/submit`, newStats, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

// Fetch leaderboard
export const getLeaderboard = () => {
    return axios.get(`${BASE_URL}/leaderboard`);
};
