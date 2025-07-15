import axios from "axios";

const BASE_URL = "http://localhost:5000/api/rooms";

export const fetchConfectionBoothRooms = () => {
    return axios.get(`${BASE_URL}/confection_booth`);
};
