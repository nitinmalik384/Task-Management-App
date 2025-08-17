// src/components/FilterBar.jsx
import { STATUS_OPTIONS } from "../api/client";

export default function FilterBar({ value, onChange, onRefresh }) {
  return (
    <div style={styles.wrap}>
      <select value={value || ""} onChange={(e) => onChange(e.target.value || null)} style={styles.select}>
        <option value="">All</option>
        {STATUS_OPTIONS.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <button onClick={onRefresh} style={styles.btn}>Refresh</button>
    </div>
  );
}

const styles = {
  wrap: { display: "flex", gap: 8, alignItems: "center" },
  select: { padding: "8px 10px", borderRadius: 6, border: "1px solid #ccc" },
  btn: { padding: "8px 10px", borderRadius: 6, border: "1px solid #111827", background: "#111827", color: "#fff", cursor: "pointer" },
};
