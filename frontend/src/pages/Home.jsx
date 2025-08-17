// src/pages/Home.jsx
import { useEffect, useState } from "react";
import { TasksAPI } from "../api/client";
import FilterBar from "../components/FilterBar";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";

export default function Home({ user, onLogout }) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await TasksAPI.list(status || undefined);
      setItems(res.data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const createTask = async (data) => {
    await TasksAPI.create(data);
    setEditing(null);
    await load();
  };

  const updateTask = async (data) => {
    await TasksAPI.update(editing.id, data);
    setEditing(null);
    await load();
  };

  const deleteTask = async (id) => {
    if (!confirm("Delete this task?")) return;
    await TasksAPI.remove(id);
    await load();
  };

  return (
    <div style={styles.wrap}>
      <header style={styles.header}>
        <div>
          <h2 style={{ margin: 0 }}>Tasks</h2>
          <div style={{ color: "#6b7280", fontSize: 14 }}>
            Logged in as {user.username}
          </div>
        </div>
        <button onClick={onLogout} style={styles.logout}>Logout</button>
      </header>

      <section style={styles.toolbar}>
        <FilterBar value={status} onChange={setStatus} onRefresh={load} />
        <button style={styles.primary} onClick={() => setEditing({})}>
          + New Task
        </button>
      </section>

      {editing && (
        <div style={styles.panel}>
          <TaskForm
            initial={editing.id ? editing : null}
            onSubmit={editing.id ? updateTask : createTask}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}

      {error && <div style={styles.error}>{error}</div>}
      {loading ? <div>Loading...</div> : <TaskList items={items} onEdit={setEditing} onDelete={deleteTask} />}
    </div>
  );
}

const styles = {
  wrap: { maxWidth: 820, margin: "30px auto", padding: "0 16px" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  toolbar: { display: "flex", justifyContent: "space-between", alignItems: "center", margin: "10px 0" },
  primary: { padding: "8px 10px", borderRadius: 6, border: "1px solid #111827", background: "#111827", color: "#fff", cursor: "pointer" },
  logout: { padding: "8px 10px", borderRadius: 6, border: "1px solid #ef4444", background: "#ef4444", color: "#fff", cursor: "pointer" },
  panel: { margin: "12px 0", padding: 12, border: "1px solid #e5e7eb", borderRadius: 8, background: "#fafafa" },
  error: { margin: "10px 0", color: "#b91c1c" },
};
