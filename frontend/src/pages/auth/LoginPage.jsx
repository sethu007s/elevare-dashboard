import React, { useState } from "react";
import axios from "axios";
import {
  TextField,
  Button,
  Card,
  IconButton,
  InputAdornment,
  CircularProgress,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import LoginIcon from "@mui/icons-material/Login";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const API = "http://localhost:5000/auth/login"; // backend endpoint

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    try {
      const res = await axios.post(API, { email, password });

      // Save JWT to localStorage
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      setMsg("Login successful!");
      setLoading(false);

      if (onLogin) onLogin(); // redirect handler
    } catch (err) {
      console.error(err);
      setMsg(err.response?.data?.message || "Invalid login credentials");
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen dark:bg-gray-900 p-6">
      <Card className="p-8 w-full max-w-md shadow-xl dark:bg-gray-800 dark:text-white">
        <h1 className="text-3xl font-bold mb-6 text-center">Login</h1>

        {msg && (
          <p className="text-center mb-4 text-red-500 font-medium">
            {msg}
          </p>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          {/* Email */}
          <TextField
            label="Email Address"
            variant="outlined"
            fullWidth
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="dark:text-white"
          />

          {/* Password */}
          <TextField
            label="Password"
            variant="outlined"
            type={showPass ? "text" : "password"}
            fullWidth
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPass(!showPass)}>
                    {showPass ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          {/* Login Button */}
          <Button
            variant="contained"
            fullWidth
            size="large"
            type="submit"
            disabled={loading}
            startIcon={!loading && <LoginIcon />}
          >
            {loading ? <CircularProgress size={26} /> : "Login"}
          </Button>
        </form>

        {/* Register link */}
        <p className="text-center text-sm mt-4 dark:text-gray-300">
          Don’t have an account?{" "}
          <a
            href="/register"
            className="text-blue-600 dark:text-blue-400 font-semibold"
          >
            Register
          </a>
        </p>
      </Card>
    </div>
  );
}
