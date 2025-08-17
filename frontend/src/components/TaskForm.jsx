// src/components/TaskForm.jsx
import { useEffect, useState } from "react";
import { STATUS_OPTIONS } from "../api/client";
import dayjs from "dayjs";

export default function TaskForm({ initial, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [status, setStatus] = useState(initial?.status || "Pending");
  const [dueDate, setDueDate] = useState(() => {
    if (!initial?.due_date) return "";
    // Convert ISO to local datetime-local input value
    const d = dayjs(initial.due_date);
    return d.format("YYYY-MM-DDTHH:mm");
  });

  useEffect(() => {
    setTitle(initial?.title || "");
    setDescription(initial?.description || "");
    setStatus(initial?.status || "Pending");
    if (initial?.due_date) setDueDate(dayjs(initial.due_date).format("YYYY-MM-DDTHH:mm"));
  }, [initial]);

  const submit = (e) => {
    e.preventDefault();
    const payload = {
      title,
      description: description || null,
      status,
      due_date: dueDate ? new Date(dueDate).toISOString() : null,
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={submit} style={styles.form}>
      <input style={styles.input} placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
      <textarea style={styles.textarea} placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
      <select style={styles.select} value={status} onChange={(e) => setStatus(e.target.value)}>
        {STATUS_OPTIONS.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <input style={styles.input} type="datetime-local" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      <div style={{ display: "flex", gap: 8 }}>
        <button style={styles.primary} type="submit">{initial ? "Update" : "Create"}</button>
        {onCancel && (
          <button style={styles.secondary} type="button" onClick={onCancel}>Cancel</button>
        )}
      </div>
    </form>
  );
}

const styles = {
  form: { display: "flex", flexDirection: "column", gap: 8 },
  input: { padding: "10px 12px", borderRadius: 6, border: "1px solid #ccc" },
  textarea: { padding: "10px 12px", borderRadius: 6, border: "1px solid #ccc", minHeight: 80 },
  select: { padding: "10px 12px", borderRadius: 6, border: "1px solid #ccc" },
  primary: { padding: "10px 12px", borderRadius: 6, border: "1px solid #111827", background: "#111827", color: "#fff", cursor: "pointer" },
  secondary: { padding: "10px 12px", borderRadius: 6, border: "1px solid #ccc", background: "#fff", color: "#111827", cursor: "pointer" },
};
