import React from "react";
import { useState } from "react";
import API from "../api";

export default function AuthForm({ type, onAuthSuccess }) {
  const [form, setForm] = useState({ username: "", password: "", email: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const route = type === "login" ? "/login" : "/register";
      const { data } = await API.post(route, form);
      if (type === "login") {
        localStorage.setItem("token", data.access_token);
        onAuthSuccess();
      } else {
        alert("Registered! You can now login.");
      }
    } catch (err) {
      alert(err.response?.data?.detail || "Error");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>{type === "login" ? "Login" : "Register"}</h2>
      <input
        placeholder="Username"
        value={form.username}
        onChange={(e) => setForm({ ...form, username: e.target.value })}
        required
      />
      {type === "register" && (
        <input
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
      )}
      <input
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        required
      />
      <button type="submit">{type === "login" ? "Login" : "Register"}</button>
    </form>
  );
}
