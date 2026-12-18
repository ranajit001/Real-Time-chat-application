import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../../api.js";
import AuthLayout from "../../components/AuthLayout.jsx";
import { Field, PasswordField } from "../../components/Field.jsx";
import Notice from "../../components/Notice.jsx";
import "./Signup.css";

export default function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError("The two passwords don't match.");
      return;
    }

    setLoading(true);
    setError("");
    const cleanEmail = email.trim().toLowerCase(); // the database stores emails in lowercase

    try {
      const response = await fetch(`${API_URL}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), username, email: cleanEmail, password }),
      });
      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("email", cleanEmail); // the next page needs it to check the code
        navigate("/verify");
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
      className="signup-page"
      title="Create your account"
      intro="We’ll email you a code to confirm it’s you."
      talk={["are you on ChitChat?", "signing up right now", "pick a good username"]}
      footer={<>Already have an account? <Link to="/login">Log in</Link></>}
    >
      <form onSubmit={handleSubmit}>
        <Field
          id="name"
          label="Full name"
          hint="4 to 50 characters"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          minLength={4}
          maxLength={50}
          required
        />
        <Field
          id="username"
          label="Username"
          hint="Letters, numbers and underscores, 3 to 30 characters"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          autoCapitalize="none"
          minLength={3}
          maxLength={30}
          pattern="[a-zA-Z0-9_]+"
          title="Letters, numbers and underscores only"
          required
        />
        <Field
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
        <div className="signup-passwords">
          <PasswordField
            id="password"
            label="Password"
            hint="At least 5 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            minLength={5}
            required
          />
          <PasswordField
            id="confirmPassword"
            label="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
        </div>
        <button className="button" disabled={loading}>
          {loading ? "Creating account…" : "Create account"}
        </button>
        <Notice type="error" text={error} />
      </form>
    </AuthLayout>
  );
}
