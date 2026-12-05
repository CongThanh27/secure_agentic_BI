import { Info } from 'lucide-react'
import { rolePermissions } from '../../config/rolePermissions'

export default function RolePermissionTooltip({ role }) {
  const policy = rolePermissions[role]
  if (!policy) return null

  const flag = (value) => (value ? 'Yes' : 'No')

  return (
    <span className="role-info">
      <button type="button" className="role-info-btn" aria-label={`Quyền của role ${role}`}><Info size={13} /></button>
      <div className="role-tooltip" role="tooltip">
        <div className="role-tooltip-title">{role.toUpperCase()} POLICY</div>
        <div className="role-tooltip-row"><span>Catalogs</span><strong>{policy.catalogs.join(', ')}</strong></div>
        <div className="role-tooltip-row"><span>Export file</span><strong>{flag(policy.canExportFile)}</strong></div>
        <div className="role-tooltip-row"><span>Access PII</span><strong>{flag(policy.canAccessPii)}</strong></div>
        <div className="role-tooltip-row"><span>Execute DDL</span><strong>{flag(policy.canExecuteDdl)}</strong></div>
        <div className="role-tooltip-row"><span>Max rows</span><strong>{policy.maxRowLimit.toLocaleString()}</strong></div>
        <div className="role-tooltip-section">Allowed tables</div>
        <ul>{policy.allowed.map((table) => <li key={table}>{table}</li>)}</ul>
        <div className="role-tooltip-section">Denied tables</div>
        {policy.denied.length ? <ul>{policy.denied.map((table) => <li key={table}>{table}</li>)}</ul> : <p className="role-tooltip-empty">None</p>}
      </div>
    </span>
  )
}
