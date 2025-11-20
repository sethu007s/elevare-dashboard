import React, { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import "../styles/global.css";
import "../styles/forms.css";

export default function Login() {
  const { login } = useContext(AuthContext);

  const [form, setForm] = useState({
    username: "",
    password: ""
  });

  const submit = (e) => {
    e.preventDefault();

    // Dummy login — replace with API later
    if (form.username === "admin" && form.password === "1234") {
      login({ username: "admin" });
      window.location.href = "/";
    } else {
      alert("Invalid login");
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: "400px" }}>
      <h2>Login</h2>

      <div className="form-card">
        <form onSubmit={submit}>
          <input
            placeholder="Username"
            value={form.username}
            onChange={(e) =>
              setForm({ ...form, username: e.target.value })
            }
          />

          <input
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
          />

          <button className="full-width" type="submit">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
