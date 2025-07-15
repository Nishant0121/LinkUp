import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL + "/api/auth";

export const registerUser = (data) => {
    return axios.post(`${BASE_URL}/register`, {
        username: data.nickname,
        email: data.email,
        password: data.password,
        gender: data.gender,
    });
};

export const loginUser = (data) => {
    return axios.post(`${BASE_URL}/login`, {
        username: data.nickname,
        email: data.email,
        password: data.password,
    });
};

export const logoutUser = () => {
    return axios.post(`${BASE_URL}/logout`);
};
