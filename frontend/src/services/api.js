
import axios from "axios";

const API = axios.create({
    baseURL: "https://furniture-stock-backend-parthiv.onrender.com/api"
});

export const BACKEND_URL = API.defaults.baseURL.replace(/\/api\/?$/, "");

export default API;
