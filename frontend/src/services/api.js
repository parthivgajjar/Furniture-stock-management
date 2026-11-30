
import axios from "axios";

const API = axios.create({
    baseURL: "https://furniture-stock-backend-parthiv.onrender.com/api"
});

export const AUTH_TOKEN_KEY = "furnitureStockToken";

API.interceptors.request.use((config) => {
    const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (
            error.response?.status === 401 &&
            window.localStorage.getItem(AUTH_TOKEN_KEY)
        ) {
            window.localStorage.removeItem(AUTH_TOKEN_KEY);
            window.dispatchEvent(new Event("auth:expired"));
        }

        return Promise.reject(error);
    }
);

export const BACKEND_URL = API.defaults.baseURL.replace(/\/api\/?$/, "");

export default API;
