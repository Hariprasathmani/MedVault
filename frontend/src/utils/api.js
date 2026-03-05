import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8080/api", // Change if your backend runs on different port
    headers: {
        "Content-Type": "application/json",
    },
});

// 🔹 Attach JWT Token Automatically
api.interceptors.request.use(
    (config) => {
        const storedUser = localStorage.getItem("medvault_user");
        if (storedUser) {
            const token = JSON.parse(storedUser).token;
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// 🔹 Auto logout if token invalid
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("medvault_user");
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);

export default api;