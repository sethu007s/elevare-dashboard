import React, { useState } from "react";
import axios from "axios";
import {
  TextField,
  Button,
  Card,
  CircularProgress,
} from "@mui/material";
import MailOutlineIcon from "@mui/icons-material/MailOutline";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const API = "http://localhost:5000/auth/forgot-password";

  const handleReset = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);

    try {
      const res = await axios.post(API, { email });

      setMsg("Password reset link has been sent to your email.");
      setLoading(false);
      setEmail("");
    } catch (err) {
      console.log(err);
      setMsg(err.response?.data?.message || "Error sending reset link");
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-6 dark:bg-gray-900">
      <Card className="p-8 w-full max-w-lg shadow-xl dark:bg-gray-800 dark:text-white">
        <h1 className="text-3xl font-bold mb-6 text-center">
          Forgot Password
        </h1>

        {msg && (
          <p className="text-center mb-4 text-red-500 font-medium">{msg}</p>
        )}

        <form onSubmit={handleReset} className="space-y-6">

          {/* Email */}
          <TextField
            label="Enter your registered email"
            variant="outlined"
            fullWidth
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {/* Submit */}
          <Button
            variant="contained"
            fullWidth
            size="large"
            type="submit"
            disabled={loading}
            startIcon={!loading && <MailOutlineIcon />}
          >
            {loading ? <CircularProgress size={26} /> : "Send Reset Link"}
          </Button>
        </form>

        {/* Back to login */}
        <p className="text-center text-sm mt-4 dark:text-gray-300">
          Remember your password?{" "}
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
