export default function Metric({ label, value, icon: Icon }) {
  return (
    <div className="metric-card">
      <div className="metric-label"><Icon size={14} /> {label}</div>
      <strong>{value}</strong>
    </div>
  )
}
