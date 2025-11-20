import React, { useState } from "react";
import axios from "axios";
import {
  TextField,
  Button,
  Card,
  CircularProgress,
} from "@mui/material";
import LockResetIcon from "@mui/icons-material/LockReset";
import { useSearchParams } from "react-router-dom";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const API = "http://localhost:5000/auth/reset-password";

  const handleReset = async (e) => {
    e.preventDefault();
    setMsg("");

    if (password !== confirm) {
      setMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(API, {
        token,
        password,
      });

      setMsg("Password reset successful! You can now log in.");
      setLoading(false);

      setPassword("");
      setConfirm("");
    } catch (err) {
      console.log(err);
      setMsg(err.response?.data?.message || "Invalid or expired token");
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-6 dark:bg-gray-900">
      <Card className="p-8 w-full max-w-lg shadow-xl dark:bg-gray-800 dark:text-white">
        <h1 className="text-3xl font-bold mb-6 text-center">
          Reset Password
        </h1>

        {!token ? (
          <p className="text-center text-red-500 font-semibold">
            Invalid or missing token.
          </p>
        ) : (
          <>
            {msg && (
              <p className="text-center mb-4 text-red-500 font-medium">{msg}</p>
            )}

            <form onSubmit={handleReset} className="space-y-6">

              {/* New password */}
              <TextField
                label="New Password"
                type="password"
                variant="outlined"
                fullWidth
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              {/* Confirm password */}
              <TextField
                label="Confirm Password"
                type="password"
                variant="outlined"
                fullWidth
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />

              <Button
                variant="contained"
                fullWidth
                size="large"
                type="submit"
                disabled={loading}
                startIcon={!loading && <LockResetIcon />}
              >
                {loading ? <CircularProgress size={26} /> : "Reset Password"}
              </Button>
            </form>
          </>
        )}

        <p className="text-center text-sm mt-4 dark:text-gray-300">
          Back to{" "}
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
