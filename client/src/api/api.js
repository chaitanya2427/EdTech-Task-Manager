// client/src/api/api.js

import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4000/api",
});

// Auto-attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

export const withToken = () => {
  return axios.create({
    baseURL: "http://localhost:4000/api",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};