
import axios from "axios";

const API = axios.create({
    baseURL: "https://furniture-stock-backend-parthiv.onrender.com/api"
});

export default API;
