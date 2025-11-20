import React from "react";

export default function CardWidget({ title, value }) {
  return (
    <div style={{ background: "#fff", padding: 20, borderRadius: 10, boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}>
      <h4 style={{ margin: 0 }}>{title}</h4>
      <div style={{ fontSize: 22, fontWeight: 700, marginTop: 8 }}>{value}</div>
    </div>
  );
}
