import { useState } from "react";
import api from "../api.js";

export default function AuthPage({ onAuth, initialNotice = "" }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(initialNotice);

  const isSignup = mode === "signup";

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
    setNotice("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const endpoint = isSignup ? "/auth/signup" : "/auth/login";
      const payload = isSignup
        ? { name: form.name.trim(), email: form.email.trim(), password: form.password }
        : { email: form.email.trim(), password: form.password };
      const { data } = await api.post(endpoint, payload);
      if (isSignup) {
        setNotice(data.message || "Account successfully created. Go and login.");
        setForm({ name: "", email: "", password: "" });
        return;
      }
      onAuth(data.token, data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to authenticate. Check the API URL and backend.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="panel auth-card">
        <div className="auth-brand">
          <p className="eyebrow">MERN STACK • CRUD PROJECT</p>
          <h1>Student Management</h1>
          <p className="subtitle">
            {isSignup ? "Create an account to manage student records." : "Sign in to access student records."}
          </p>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={!isSignup}
            className={`auth-tab ${!isSignup ? "active" : ""}`}
            onClick={() => switchMode("login")}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSignup}
            className={`auth-tab ${isSignup ? "active" : ""}`}
            onClick={() => switchMode("signup")}
          >
            Sign up
          </button>
        </div>

        {error && <div className="alert error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {isSignup && (
            <label>
              Full name
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                minLength="2"
                maxLength="80"
                required
                autoComplete="name"
                placeholder="e.g. Ananya Rao"
              />
            </label>
          )}
          <label>
            Email address
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              maxLength="120"
              required
              autoComplete="email"
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <div className="password-field">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                minLength={isSignup ? "6" : undefined}
                required
                autoComplete={isSignup ? "new-password" : "current-password"}
                placeholder={isSignup ? "At least 6 characters" : "Enter your password"}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((value) => !value)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </label>
          <button className="button primary auth-submit" disabled={submitting}>
            {submitting ? (isSignup ? "Creating account..." : "Signing in...") : (isSignup ? "Create account" : "Sign in")}
          </button>
        </form>

        {notice && <div className="alert success" role="status">{notice}</div>}

        <p className="auth-switch">
          {isSignup ? "Already have an account?" : "New here?"}{" "}
          <button
            type="button"
            className="link-button"
            onClick={() => switchMode(isSignup ? "login" : "signup")}
          >
            {isSignup ? "Login" : "Create an account"}
          </button>
        </p>
      </section>
      <footer>Secured with MongoDB &amp; JWT (1d session)</footer>
    </main>
  );
}
