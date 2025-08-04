// Login.jsx
import React from "react";
import AuthForm from "../components/AUthForm";
import { useNavigate } from "react-router-dom";
export default () => {
  const navigate = useNavigate();
  return <AuthForm type="login" onAuthSuccess={() => navigate("/dashboard")} />;
};
