import "./adminCard.css"; // optional styling

export default function AdminCard({ title, value, icon, color }) {
  return (
    <div className="admin-card" style={{ borderLeftColor: color || "#2563eb" }}>
      <div className="admin-card-icon">{icon}</div>
      <div className="admin-card-content">
        <h4>{title}</h4>
        <h2>{value}</h2>
      </div>
    </div>
  );
}
