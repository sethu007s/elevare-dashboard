// src/api/api.js
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000", // your backend URL
});

// If login authentication added later, token will be stored
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

export default API;
