import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL + "/api/rooms";

export const fetchConfectionBoothRooms = () => {
    return axios.get(`${BASE_URL}/confection_booth`);
};

