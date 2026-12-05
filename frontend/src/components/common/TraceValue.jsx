export default function TraceValue({ label, value, code = false, json = false }) {
  if (value === undefined || value === null || value === '') return null
  const serialized = typeof value === 'string' ? value : JSON.stringify(value, null, 2)
  return (
    <div className="trace-field">
      <div className="trace-label">{label}</div>
      {json && typeof value === 'object'
        ? <pre className="trace-json">{serialized}</pre>
        : code
          ? <pre className="trace-code">{serialized}</pre>
          : <pre className="trace-text">{serialized}</pre>}
    </div>
  )
}
