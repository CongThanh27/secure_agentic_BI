import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react'

export default function StatusBadge({ status }) {
  const normalized = status || 'idle'
  const success = normalized === 'success' || normalized === 'passed'
  const blocked = normalized === 'blocked' || normalized === 'error_ast'
  const warning = normalized === 'circuit_breaker_timeout' || normalized === 'failed_after_max_iterations'
  const label = blocked
    ? 'BLOCKED'
    : warning
      ? normalized === 'circuit_breaker_timeout' ? 'TIMEOUT' : 'FAILED'
      : success ? 'ALLOWED' : normalized.toUpperCase()

  return (
    <span className={`status-badge ${success ? 'status-success' : warning ? 'status-warning' : 'status-error'}`}>
      {success ? <CheckCircle2 size={13} /> : blocked || warning ? <AlertTriangle size={13} /> : <XCircle size={13} />}
      {label}
    </span>
  )
}
