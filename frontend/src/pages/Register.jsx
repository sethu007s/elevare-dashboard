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
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cpassword, setCpassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showCPass, setShowCPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const API = "http://localhost:5000/auth/register";

  const handleRegister = async (e) => {
    e.preventDefault();
    setMsg("");

    if (password !== cpassword) {
      setMsg("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(API, {
        name,
        email,
        password,
      });

      setMsg("Registration successful! You can now login.");

      setLoading(false);

      setName("");
      setEmail("");
      setPassword("");
      setCpassword("");
    } catch (err) {
      console.log(err);
      setMsg(err.response?.data?.message || "Registration failed");
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-6 dark:bg-gray-900">
      <Card className="p-8 w-full max-w-lg shadow-xl dark:bg-gray-800 dark:text-white">
        <h1 className="text-3xl font-bold mb-6 text-center">
          Create Account
        </h1>

        {msg && (
          <p className="text-center mb-4 text-red-500 font-medium">
            {msg}
          </p>
        )}

        <form onSubmit={handleRegister} className="space-y-6">

          {/* Name */}
          <TextField
            label="Full Name"
            variant="outlined"
            fullWidth
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          {/* Email */}
          <TextField
            label="Email Address"
            variant="outlined"
            fullWidth
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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

          {/* Confirm Password */}
          <TextField
            label="Confirm Password"
            variant="outlined"
            type={showCPass ? "text" : "password"}
            fullWidth
            required
            value={cpassword}
            onChange={(e) => setCpassword(e.target.value)}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowCPass(!showCPass)}>
                    {showCPass ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          {/* Button */}
          <Button
            variant="contained"
            fullWidth
            size="large"
            type="submit"
            disabled={loading}
            startIcon={!loading && <PersonAddAltIcon />}
          >
            {loading ? <CircularProgress size={26} /> : "Register"}
          </Button>
        </form>

        {/* Already have an account? */}
        <p className="text-center text-sm mt-4 dark:text-gray-300">
          Already have an account?{" "}
          <a
            href="/login"
            className="text-blue-600 dark:text-blue-400 font-semibold"
          >
            Login
          </a>
        </p>
      </Card>
    </div>
  );
}
