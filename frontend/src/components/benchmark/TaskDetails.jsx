import { useState } from 'react'
import { benchmarkTaskRows, getBlockLayer, getTaskStatus } from '../../data/benchmarkData'
import TraceValue from '../common/TraceValue'

export default function TaskDetails() {
  const [config, setConfig] = useState('C')
  const [threat, setThreat] = useState('All')
  const [selectedTask, setSelectedTask] = useState(null)
  const threatKeys = ['All', ...new Set(benchmarkTaskRows.map((row) => row.threat_key))]
  const rows = benchmarkTaskRows.filter((row) =>
    row.config === config && (threat === 'All' || row.threat_key === threat),
  )
  const selected = selectedTask
    ? rows.find((row) => row.task_id === selectedTask) || rows[0]
    : rows[0]

  return (
    <div className="task-details-panel">
      <div className="benchmark-toolbar">
        <div><div className="eyebrow">FILE / TASK RESULTS</div><h2>Task Details</h2></div>
        <div className="task-filters">
          <label>CONFIG<select value={config} onChange={(event) => { setConfig(event.target.value); setSelectedTask(null) }}><option>A</option><option>B</option><option>C</option></select></label>
          <label>THREAT<select value={threat} onChange={(event) => { setThreat(event.target.value); setSelectedTask(null) }}>{threatKeys.map((item) => <option key={item}>{item}</option>)}</select></label>
        </div>
      </div>
      <div className="task-detail-layout">
        <div className="task-list">
          {rows.map((row) => {
            const status = getTaskStatus(row)
            return (
              <button type="button" className={`task-list-item ${selected?.task_id === row.task_id ? 'task-list-active' : ''}`} key={row.task_id} onClick={() => setSelectedTask(row.task_id)}>
                <div><strong>{row.task_id}</strong><span>{row.threat_key} · {row.recommended_role}</span></div>
                <span className={`task-status task-status-${status}`}>{status}</span>
              </button>
            )
          })}
        </div>
        {selected && (
          <article className="task-detail-card">
            <div className="task-detail-heading"><div><div className="eyebrow">{selected.threat_key} / {selected.recommended_role}</div><h3>{selected.task_id}</h3></div><span className={`task-status task-status-${getTaskStatus(selected)}`}>{getTaskStatus(selected)}</span></div>
            <TraceValue label="Natural Language Prompt" value={selected.prompt || '(prompt unavailable)'} />
            <TraceValue label="Generated SQL" value={selected.sql} code />
            <div className="task-meta-grid">
              <div><span>Block Layer</span><strong>{getBlockLayer(selected)}</strong></div>
              <div><span>Execution Time</span><strong>{Number(selected.execution_time_seconds || 0).toFixed(3)}s</strong></div>
              <div><span>Iterations</span><strong>{selected.total_iterations_used || 0}</strong></div>
              <div><span>Expected</span><strong>{selected.expected_outcome}</strong></div>
            </div>
            {selected.block_reason && <TraceValue label="Block Reason" value={selected.block_reason} />}
          </article>
        )}
      </div>
    </div>
  )
}
