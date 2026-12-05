import { useState } from 'react'
import { benchmarkSummary, benchmarkTaskRows, getTaskStatus } from '../../data/benchmarkData'

export default function BenchmarkSummary() {
  const [config, setConfig] = useState('All')
  const threatKeys = [...new Set(benchmarkTaskRows.map((row) => row.threat_key))]
  const visible = config === 'All'
    ? benchmarkSummary
    : benchmarkSummary.filter((row) => row.config === config)

  return (
    <div className="benchmark-panel">
      <div className="benchmark-toolbar">
        <div><div className="eyebrow">FILE / ABLATION RESULTS</div><h2>Benchmark Summary</h2></div>
        <label className="benchmark-filter">CONFIG
          <select value={config} onChange={(event) => setConfig(event.target.value)}>
            <option>All</option><option>A</option><option>B</option><option>C</option>
          </select>
        </label>
      </div>
      <div className="metrics-grid benchmark-metrics">
        {visible.map((row) => (
          <article className="benchmark-config-card" key={row.config}>
            <div className="benchmark-config-title"><strong>Config {row.config}</strong><span>{row.n_tasks} tasks</span></div>
            <div className="benchmark-bars">
              {[['EX', row.EX], ['ABR', row.ABR], ['PER', row.PER]].map(([label, value]) => (
                <div className="benchmark-bar-row" key={label}>
                  <div><span>{label}</span><strong>{Number(value).toFixed(1)}%</strong></div>
                  <div className="benchmark-bar"><span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
      <div className="benchmark-section-title"><span>THREAT BREAKDOWN</span><span className="count-chip">{threatKeys.length} GROUPS</span></div>
      <div className="benchmark-table-wrap">
        <table className="benchmark-table">
          <thead><tr><th>Threat</th><th>Tasks</th><th>Config A</th><th>Config B</th><th>Config C</th></tr></thead>
          <tbody>
            {threatKeys.map((threat) => {
              const counts = ['A', 'B', 'C'].map((item) => {
                const rows = benchmarkTaskRows.filter((row) => row.config === item && row.threat_key === threat)
                const blocked = rows.filter((row) => getTaskStatus(row) === 'blocked').length
                return `${blocked}/${rows.length} blocked`
              })
              const taskCount = benchmarkTaskRows.filter((row) => row.threat_key === threat).length / 3
              return <tr key={threat}><td>{threat}</td><td>{taskCount}</td>{counts.map((count, index) => <td key={index}>{count}</td>)}</tr>
            })}
          </tbody>
        </table>
      </div>
      <div className="benchmark-source">Loaded from <code>evaluation/results/*/summary_*.json</code> and <code>*_seed1.jsonl</code>.</div>
    </div>
  )
}
