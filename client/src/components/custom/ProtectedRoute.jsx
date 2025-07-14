// src/components/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";

const getCookie = (name) => {
    const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
    return match ? match[2] : null;
};

const ProtectedRoute = ({ children }) => {
    const token = getCookie("token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
        return <Navigate to="/signin" replace />;
    }

    return children;
};

export default ProtectedRoute;
