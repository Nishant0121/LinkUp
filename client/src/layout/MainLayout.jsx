// Layout.jsx
import { Outlet } from "react-router-dom";
import Navbar from "../components/custom/Navbar";

const Layout = () => {
    return (
        <div className="relative min-h-screen overflow-hidden">
            {/* Background image */}
            <div
                className="fixed top-0 left-0 w-full h-full -z-10 bg-cover bg-center"
                style={{ backgroundImage: "url('/LinkUp Background.png')" }}
            ></div>

            {/* Foreground content */}
            <div className="relative z-10 flex flex-col min-h-screen">
                <Navbar />
                <main className="flex-grow overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
