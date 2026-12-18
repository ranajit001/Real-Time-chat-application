import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Landing from "./pages/landing/Landing.jsx";
import Login from "./pages/login/Login.jsx";
import Signup from "./pages/signup/Signup.jsx";
import VerifyOtp from "./pages/otp/VerifyOtp.jsx";
import ForgotPassword from "./pages/forgot_password/ForgotPassword.jsx";
import Chat from "./pages/chat/Chat.jsx";

export default function App() {
  // Read the saved user, so a page refresh does not log them out
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));

  function handleLogin(userData) {
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }

  function handleLogout() {
    localStorage.removeItem("user");
    setUser(null);
  }

  // Logged in users go to the chat, everyone else goes to login
  return (
    <Routes>
      <Route path="/" element={<Landing user={user} />} />
      <Route path="/login" element={user ? <Navigate to="/chat" /> : <Login onLogin={handleLogin} />} />
      <Route path="/signup" element={user ? <Navigate to="/chat" /> : <Signup />} />
      <Route path="/verify" element={user ? <Navigate to="/chat" /> : <VerifyOtp onLogin={handleLogin} />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/chat" element={user ? <Chat user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
