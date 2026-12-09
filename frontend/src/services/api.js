import NProgress from "nprogress";
import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
const apiBaseUrl = configuredApiUrl
  ? `${configuredApiUrl.replace(/\/api$/i, "")}/api`
  : import.meta.env.DEV
    ? "http://localhost:5000/api"
    : "/api";

const api = axios.create({
  baseURL: apiBaseUrl,

  headers: {
    "Content-Type": "application/json",
  },
});


let activeRequests = 0;

api.interceptors.request.use(
  (config) => {
    activeRequests++;

    if (activeRequests === 1) {
      NProgress.start();
    }

    return config;
  },
  (error) => {
    NProgress.done();
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    activeRequests = Math.max(0, activeRequests - 1);

    if (activeRequests === 0) {
      NProgress.done();
    }

    return response;
  },
  (error) => {
    activeRequests = Math.max(0, activeRequests - 1);

    if (activeRequests === 0) {
      NProgress.done();
    }

    return Promise.reject(error);
  }
);


// Attach JWT token automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => Promise.reject(error)
);

// Handle common API errors
api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("rentnest:unauthorized"));
    }

    return Promise.reject(error);
  }
);

export default api;
