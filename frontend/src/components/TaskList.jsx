// src/components/TaskList.jsx
import dayjs from "dayjs";

export default function TaskList({ items, onEdit, onDelete }) {
  if (!items?.length) {
    return <div style={{ color: "#6b7280" }}>No tasks found.</div>;
  }

  return (
    <div style={styles.list}>
      {items.map((t) => (
        <div key={t.id} style={styles.card}>
          <div style={styles.header}>
            <div>
              <div style={styles.title}>{t.title}</div>
              <div style={styles.meta}>
                <span>{t.status}</span>
                {t.due_date && (
                  <span> • Due {dayjs(t.due_date).format("DD MMM, HH:mm")}</span>
                )}
              </div>
            </div>
            <div style={styles.actions}>
              <button style={styles.link} onClick={() => onEdit(t)}>Edit</button>
              <button style={styles.danger} onClick={() => onDelete(t.id)}>Delete</button>
            </div>
          </div>
          {t.description && <div style={styles.desc}>{t.description}</div>}
        </div>
      ))}
    </div>
  );
}

const styles = {
  list: { display: "grid", gap: 12, marginTop: 12 },
  card: { padding: 12, border: "1px solid #e5e7eb", borderRadius: 8, background: "#fff" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 16, fontWeight: 600 },
  meta: { fontSize: 13, color: "#6b7280", marginTop: 2 },
  actions: { display: "flex", gap: 8 },
  link: { border: "1px solid #d1d5db", background: "#fff", padding: "6px 10px", borderRadius: 6, cursor: "pointer" },
  danger: { border: "1px solid #b91c1c", background: "#b91c1c", color: "#fff", padding: "6px 10px", borderRadius: 6, cursor: "pointer" },
  desc: { marginTop: 8, color: "#374151", whiteSpace: "pre-wrap" },
};
