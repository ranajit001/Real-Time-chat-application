import { useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../../api.js";
import AuthLayout from "../../components/AuthLayout.jsx";
import { Field } from "../../components/Field.jsx";
import Notice from "../../components/Notice.jsx";
import "./ForgotPassword.css";

export default function ForgotPassword() {
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/users/forgot_password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailOrUsername: emailOrUsername.trim() }),
      });

      if (response.ok) {
        setSuccess("Reset link sent. Check your email; it works for 10 minutes.");
      } else if (response.status === 404) {
        setError("No account has that email or username.");
      } else {
        setError("Couldn't send the link. Try again.");
      }
    } catch {
      setError("Can't reach the server. Try again.");
    }

    setLoading(false);
  }

  return (
    <AuthLayout
      className="forgot-page"
      title="Reset your password"
      intro="Enter your email or username and we’ll email you a reset link."
      talk={["i forgot my password", "again?", "again."]}
      footer={<Link to="/login">Back to log in</Link>}
    >
      <form onSubmit={handleSubmit}>
        <Field
          id="emailOrUsername"
          label="Email or username"
          value={emailOrUsername}
          onChange={(e) => setEmailOrUsername(e.target.value)}
          autoComplete="username"
          autoCapitalize="none"
          required
        />
        <button className="button" disabled={loading}>
          {loading ? "Sending…" : "Send reset link"}
        </button>
        <Notice type="error" text={error} />
        <Notice type="success" text={success} />
      </form>
    </AuthLayout>
  );
}
