import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { API_URL } from "../../api.js";
import AuthLayout from "../../components/AuthLayout.jsx";
import Notice from "../../components/Notice.jsx";
import "./VerifyOtp.css";

export default function VerifyOtp({ onLogin }) {
  const email = localStorage.getItem("email"); // saved by the signup page
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(30); // wait before "Resend code" works

  // Count down by 1 every second until it reaches 0
  useEffect(() => {
    if (secondsLeft === 0) return;
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/verify/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await response.json();

      if (response.ok) {
        localStorage.removeItem("email");
        onLogin(data); // saves the user, then App.jsx opens the chat
      } else {
        setError("That code is wrong or has expired.");
      }
    } catch {
      setError("Can't reach the server. Try again.");
    }

    setLoading(false);
  }

  async function handleResend() {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/verify/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setSuccess("New code sent.");
        setSecondsLeft(30);
      } else {
        setError("Couldn't send a new code. Try again.");
      }
    } catch {
      setError("Can't reach the server. Try again.");
    }

    setLoading(false);
  }

  if (!email) return <Navigate to="/signup" />;

  return (
    <AuthLayout
      className="otp-page"
      title="Check your email"
      intro={<>We sent a 6-digit code to <strong>{email}</strong>. It works for 10 minutes.</>}
      talk={["what’s the code", "six digits, check your inbox", "got it"]}
      footer={<>Wrong address? <Link to="/signup">Sign up again</Link></>}
    >
      <form onSubmit={handleSubmit}>
        {/* The 6 boxes only show the digits. One invisible input on top takes the typing. */}
        <div className="otp-code">
          <div className="otp-boxes" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <span key={index} className={index === otp.length ? "otp-next" : ""}>
                {otp[index]}
              </span>
            ))}
          </div>
          <input
            aria-label="Verification code"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} // digits only
            inputMode="numeric"
            autoComplete="one-time-code"
            minLength={6}
            required
            autoFocus
          />
        </div>
        <button className="button" disabled={loading}>
          {loading ? "One moment…" : "Verify"}
        </button>
        <button type="button" className="text-link" onClick={handleResend} disabled={loading || secondsLeft > 0}>
          {secondsLeft > 0 ? `Resend code in ${secondsLeft}s` : "Resend code"}
        </button>
        <Notice type="error" text={error} />
        <Notice type="success" text={success} />
      </form>
    </AuthLayout>
  );
}
