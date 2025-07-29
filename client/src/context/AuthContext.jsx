import { createContext, useContext, useState, useEffect } from "react";
import { loginUser, registerUser, logoutUser } from "../service/AuthService";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const tokenCookie = document.cookie
            ?.split(';')
            .map(c => c.trim())
            .find(c => c.startsWith('token='));

        if (tokenCookie) {
            const token = tokenCookie.split('=')[1];
            setToken(token);

            const storedUser = localStorage.getItem("user");
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
        }
    }, []);


    const register = async (data) => {
        try {
            setLoading(true);
            const response = await registerUser(data);
            const token = response.data.token;
            document.cookie = `token=${token}; Path=/; SameSite=Strict`;
            localStorage.setItem("user", JSON.stringify(response.data.user));
            setError(null);
            window.location.href = "/app";
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.error || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    const login = async (data) => {
        try {
            setLoading(true);
            const response = await loginUser(data);
            const token = response.data.token;
            document.cookie = `token=${token}; Path=/; SameSite=Strict`;
            localStorage.setItem("user", JSON.stringify(response.data.user));
            setError(null);
            window.location.href = "/app";
        } catch (err) {
            setError(err.response?.data?.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    const logout = async () => {
        try {
            setLoading(true);
            await logoutUser();
            localStorage.removeItem("user");
            document.cookie = "token=; Path=/; SameSite=Strict";
            setUser(null);
            window.location.href = "/";
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Logout failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, error, token, register, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

