import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    // ✅ Simple validation (you can connect Flask API here later)
    if (email === "admin@elevare.com" && password === "admin123") {
      const token = "sampleToken123"; // Replace with backend JWT later
      const expiryTime = Date.now() + (remember ? 7 * 24 * 60 * 60 * 1000 : 30 * 60 * 1000); // 7 days or 30 minutes

      localStorage.setItem("authToken", token);
      localStorage.setItem("expiry", expiryTime);

      navigate("/dashboard");
    } else {
      alert("Invalid credentials! Try admin@elevare.com / admin123");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form
        onSubmit={handleLogin}
        className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-blue-700">
          Elevare Academy Login
        </h2>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border w-full p-2 mb-4 rounded"
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border w-full p-2 mb-4 rounded"
          required
        />

        <div className="flex items-center mb-4">
          <input
            type="checkbox"
            id="remember"
            checked={remember}
            onChange={() => setRemember(!remember)}
            className="mr-2"
          />
          <label htmlFor="remember" className="text-gray-700 text-sm">
            Remember Me
          </label>
        </div>

        <button
          type="submit"
          className="bg-blue-600 text-white py-2 px-4 rounded w-full hover:bg-blue-700"
        >
          Login
        </button>
      </form>
    </div>
  );
}
