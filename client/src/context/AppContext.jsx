import React, { createContext, useContext, useState } from "react";

const AppContext = createContext();

export function AppProvider({ children }) {
    const [user, setUser] = useState(null);
    const [link, setLink] = useState("/");

    React.useEffect(() => {
        const path = window.location.pathname;
        if (path !== "/") {
            setLink(path);
        }
    }, []);

    return (
        <AppContext.Provider value={{ user, setUser, link, setLink }}>
            {children}
        </AppContext.Provider>
    );
}

export function useAppContext() {
    return useContext(AppContext);
}
