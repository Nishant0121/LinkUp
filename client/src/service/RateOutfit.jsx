import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL + "/api/outfits";

export const uploadOutfit = (data) =>
    axios.post(`${BASE_URL}/add/outfit`, data, {
        headers: { "Content-Type": "multipart/form-data" },
    });

export const getOutfits = () => axios.get(`${BASE_URL}/get/outfits`);

export const getOutfitById = (id) => axios.get(`${BASE_URL}/get/outfits/${id}`);

