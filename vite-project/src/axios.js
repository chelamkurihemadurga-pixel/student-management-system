import axios from "axios";

const instance = axios.create({
    baseURL: "http://127.0.0.1:5000"
});

instance.interceptors.request.use((req) => {

    const token = localStorage.getItem("token");

    if (token) {
        req.headers.Authorization = `Bearer ${token}`;
    }

    return req;
});

export default instance;