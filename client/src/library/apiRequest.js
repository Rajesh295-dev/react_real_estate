import axios from "axios";

const apiRequest = axios.create({
    baseURL: import.meta.env.VITE_REACT_APP_BASE_URL,
    withCredentials: true,
    timeout: 20000,
});

export default apiRequest;
