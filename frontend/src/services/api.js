import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000", // your Flask backend
  headers: {
    "Content-Type": "application/json"
  },
  timeout: 10000
});

export default API;
