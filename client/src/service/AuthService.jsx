import axios from "axios";

const BASE_URL = "http://localhost:5000/api/auth";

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
