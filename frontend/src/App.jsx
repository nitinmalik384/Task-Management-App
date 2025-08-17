// src/App.jsx
import AuthForm from "./components/AuthForm";
import { useAuth } from "./hooks/useAuth";
import Home from "./pages/Home";

function App() {
  const { user, ready, login, signup, logout } = useAuth();

  if (!ready) return <div style={{ padding: 20 }}>Loading...</div>;

  return (
    <div style={{ minHeight: "100vh", width: "100vw", background: "#f9fafb" }}>
      {user ? (
        <Home user={user} onLogout={logout} />
      ) : (
        <AuthForm onLogin={login} onSignup={signup} />
      )}
      <footer style={{ textAlign: "center", color: "#9ca3af", fontSize: 12, padding: 20 }}>
        Built for assignment • FastAPI + React • SQLite
      </footer>
    </div>
  );
}

export default App;
