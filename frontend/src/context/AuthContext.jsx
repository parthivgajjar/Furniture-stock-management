import { useEffect, useState } from "react";
import API, { AUTH_TOKEN_KEY } from "../services/api";
import AuthContext from "./authContextValue";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(
        () => Boolean(window.localStorage.getItem(AUTH_TOKEN_KEY))
    );

    useEffect(() => {
        let active = true;
        const token = window.localStorage.getItem(AUTH_TOKEN_KEY);

        if (!token) {
            return undefined;
        }

        API.get("/auth/me")
            .then(({ data }) => {
                if (active) setUser(data.user);
            })
            .catch((error) => {
                if (error.response?.status === 401) {
                    window.localStorage.removeItem(AUTH_TOKEN_KEY);
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        const handleExpiredSession = () => {
            setUser(null);
            setLoading(false);
        };

        window.addEventListener("auth:expired", handleExpiredSession);
        return () => window.removeEventListener("auth:expired", handleExpiredSession);
    }, []);

    const authenticate = async (endpoint, values) => {
        const { data } = await API.post(endpoint, values);
        window.localStorage.setItem(AUTH_TOKEN_KEY, data.token);
        setUser(data.user);
        return data.user;
    };

    const login = (values) => authenticate("/auth/login", values);
    const signup = (values) => authenticate("/auth/signup", values);

    const logout = () => {
        window.localStorage.removeItem(AUTH_TOKEN_KEY);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    );
}
