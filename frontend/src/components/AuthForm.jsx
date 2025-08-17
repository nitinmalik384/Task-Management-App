// src/components/AuthForm.jsx
import { useState } from "react";

export default function AuthForm({ onLogin, onSignup }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "login") {
        await onLogin(username.trim(), password);
      } else {
        await onSignup(username.trim(), password);
      }
    } catch (err) {
      const msg = err?.response?.data?.detail || "Something went wrong";
      setError(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-card" style={styles.card}>
      <h2 style={{ marginBottom: 8 }}>{mode === "login" ? "Login" : "Sign up"}</h2>
      <form onSubmit={submit} style={styles.form}>
        <label style={styles.label}>Username</label>
        <input
          style={styles.input}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="e.g. alice"
          required
          minLength={3}
        />
        <label style={styles.label}>Password</label>
        <input
          style={styles.input}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="•••••••"
          required
          minLength={6}
        />
        {error && <div style={styles.error}>{error}</div>}
        <button style={styles.button} disabled={busy}>
          {busy ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
        </button>
      </form>
      <div style={{ marginTop: 10, fontSize: 14 }}>
        {mode === "login" ? (
          <span>
            New here?{" "}
            <button style={styles.link} type="button" onClick={() => setMode("signup")}>
              Create an account
            </button>
          </span>
        ) : (
          <span>
            Have an account?{" "}
            <button style={styles.link} type="button" onClick={() => setMode("login")}>
              Login
            </button>
          </span>
        )}
      </div>
    </div>
  );
}

const styles = {
  card: { width: 360, margin: "80px auto", padding: 20, border: "1px solid #eee", borderRadius: 8, background: "#fff" },
  form: { display: "flex", flexDirection: "column", gap: 8 },
  label: { fontSize: 14, color: "#333" },
  input: { padding: "10px 12px", borderRadius: 6, border: "1px solid #ccc" },
  button: { marginTop: 10, padding: "10px 12px", background: "#111827", color: "white", borderRadius: 6, border: "none", cursor: "pointer" },
  link: { background: "none", border: "none", color: "#2563eb", cursor: "pointer" },
  error: { marginTop: 6, color: "#b91c1c", fontSize: 14 },
};
