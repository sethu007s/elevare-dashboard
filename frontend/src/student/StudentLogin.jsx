import React, { useState } from "react";
import axios from "axios";

const StudentLogin = () => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const login = async (e) => {
    e.preventDefault();
    const res = await axios.post("http://localhost:5000/api/login", {
      identifier,
      password
    });

    localStorage.setItem("studentToken", res.data.access_token);
    window.location.href = "/student-dashboard";
  };

  return (
    <div className="login-container">
      <form className="login-box" onSubmit={login}>
        <h2>Student Login</h2>

        <input
          type="text"
          placeholder="Email or Username"
          onChange={(e) => setIdentifier(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button>Login</button>
      </form>
    </div>
  );
};

export default StudentLogin;
