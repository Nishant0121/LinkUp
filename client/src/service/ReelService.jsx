import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL + "/api/reels";

// Upload a new reel
export const uploadReel = (formData, token) =>
    axios.post(`${BASE_URL}/upload`, formData, {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
        },
    });

// Fetch reels with pagination
export const fetchReelsdata = (pageNum = 1, token) =>
    axios.get(`${BASE_URL}?page=${pageNum}&limit=5`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

// Like or unlike a reel
export const toggleLikeReel = (reelId, token) =>
    axios.post(`${BASE_URL}/${reelId}/like`, {}, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

// Add a comment to a reel
export const addReelComment = (reelId, text, token) =>
    axios.post(
        `${BASE_URL}/${reelId}/comment`,
        { text },
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );
