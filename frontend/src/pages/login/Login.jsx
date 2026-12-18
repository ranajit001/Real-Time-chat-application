import { useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../../api.js";
import AuthLayout from "../../components/AuthLayout.jsx";
import { Field, PasswordField } from "../../components/Field.jsx";
import Notice from "../../components/Notice.jsx";
import "./Login.css";

export default function Login({ onLogin }) {
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usernameOrEmail: usernameOrEmail.trim(), password }),
      });
      const data = await response.json();

      if (response.ok) {
        onLogin(data); // saves the user, then App.jsx opens the chat
      } else {
        setError(data.message);
      }
    } catch {
      setError("Can't reach the server. Try again.");
    }

    setLoading(false);
  }

  return (
    <AuthLayout
      className="login-page"
      title="Welcome back"
      intro="Log in to pick up where you left off."
      talk={["you there?", "just got in", "finally. ok so"]}
      footer={<>New here? <Link to="/signup">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit}>
        <Field
          id="usernameOrEmail"
          label="Email or username"
          value={usernameOrEmail}
          onChange={(e) => setUsernameOrEmail(e.target.value)}
          autoComplete="username"
          autoCapitalize="none"
          required
        />
        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
        <Link to="/forgot-password" className="login-forgot">Forgot your password?</Link>
        <button className="button" disabled={loading}>
          {loading ? "Logging in…" : "Log in"}
        </button>
        <Notice type="error" text={error} />
      </form>
    </AuthLayout>
  );
}
