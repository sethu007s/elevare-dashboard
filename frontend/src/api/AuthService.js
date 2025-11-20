// src/api/AuthService.js
import axiosClient from "./axiosClient";

export const loginUser = (identifier, password) =>
  axiosClient.post("/login", { identifier, password });

export const registerUser = (data) =>
  axiosClient.post("/register", data);
