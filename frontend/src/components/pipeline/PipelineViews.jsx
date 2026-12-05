import { useEffect, useState } from 'react'
import mermaid from 'mermaid'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Bot, Clock3, LockKeyhole, RefreshCw, ShieldCheck, Terminal } from 'lucide-react'
import Metric from '../common/Metric'
import StatusBadge from '../common/StatusBadge'
import TraceValue from '../common/TraceValue'

export function ExecutionTrace({ events, loading }) {
  return (
    <div className="execution-trace">
      <div className="trace-summary">
        <div><div className="eyebrow">X-RAY / STRUCTURED EVENTS</div><h2>Execution Trace</h2></div>
        <span className="count-chip">{events.length} EVENTS</span>
      </div>
      {!events.length && <div className="empty-state">{loading ? 'Đang chờ bước hoàn tất để ghi nhận X-Ray...' : 'Chạy pipeline để xem trace chi tiết.'}</div>}
      <div className="trace-list">
        {events.map((event, index) => {
          const failed = Boolean(event.error)
          return (
            <details className={`trace-card ${failed ? 'trace-failed' : ''}`} open key={`${event.step}-${event.attempt_number || 'single'}-${index}`}>
              <summary>
                <span className="trace-index">{String(index + 1).padStart(2, '0')}</span>
                <span>{event.step}{event.attempt_number ? ` / Attempt ${event.attempt_number}` : ''}</span>
                <span className={`trace-state ${failed ? 'trace-state-error' : 'trace-state-ok'}`}>{failed ? 'ERROR' : 'CAPTURED'}</span>
              </summary>
              <div className="trace-content">
                <TraceValue label="Target" value={event.target} />
                <TraceValue label="Execution Detail / Prompt" value={event.execution_detail} />
                <TraceValue label="Input" value={event.input} code={typeof event.input === 'string' && /select|from|where/i.test(event.input)} json={typeof event.input === 'object'} />
                {event.output !== undefined && <TraceValue label="Output" value={event.output} json={typeof event.output === 'object'} code={typeof event.output === 'string' && /select|from|where/i.test(event.output)} />}
                {event.error && <TraceValue label="Error" value={event.error} />}
              </div>
            </details>
          )
        })}
      </div>
    </div>
  )
}

export function ThinkingConsole({ steps, consoleRef }) {
  return (
    <div className="thinking-console">
      <div className="console-header">
        <span className="console-dot console-red" /><span className="console-dot console-yellow" /><span className="console-dot console-green" />
        <span className="console-title"><Terminal size={13} /> SECURE PIPELINE / LIVE TRACE</span>
      </div>
      <div className="console-body" ref={consoleRef} role="log" aria-live="polite">
        {steps.length === 0 && <div className="console-line console-muted">▌ Khởi tạo secure pipeline...</div>}
        {steps.map((step, index) => <div className="console-line" key={`${step}-${index}`}><span className="console-index">{String(index + 1).padStart(2, '0')}</span><span>{step}</span></div>)}
        <div className="console-cursor">▌</div>
      </div>
    </div>
  )
}

export function Monitor({ result }) {
  const latestAttempt = result.iteration_history?.length
    ? result.iteration_history[result.iteration_history.length - 1]
    : null
  const blockedByAst = latestAttempt?.status === 'error_ast'
  const displayedStatus = blockedByAst ? 'blocked' : result.status

  return (
    <div className="monitor-content">
      <div className="metrics-grid">
        <Metric label="STATUS" value={<StatusBadge status={displayedStatus} />} icon={ShieldCheck} />
        <Metric label="ITERATIONS" value={result.total_iterations_used ?? 0} icon={RefreshCw} />
        <Metric label="DB EXECUTION" value={`${Number(result.execution_time_seconds || 0).toFixed(3)}s`} icon={Clock3} />
      </div>
      {blockedByAst && <div className="error-banner"><LockKeyhole size={17} /><div><strong>Query blocked</strong><span>{latestAttempt.error_message || 'Blocked by the SQL AST guardrail.'}</span></div></div>}
      {result.status === 'circuit_breaker_timeout' && <div className="error-banner"><Clock3 size={17} /><div><strong>Circuit breaker opened</strong><span>Trino query exceeded the configured execution budget.</span></div></div>}
      <div className="answer-card">
        <div className="card-kicker"><Bot size={14} /> FINAL ANSWER / TAINT FILTERED</div>
        {result?.final_answer ? <div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{result.final_answer}</ReactMarkdown></div> : <div className="empty-state">Không có câu trả lời an toàn từ pipeline.</div>}
      </div>
    </div>
  )
}

function MermaidDiagram() {
  const [svg, setSvg] = useState('')

  useEffect(() => {
    let active = true
    mermaid.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'strict' })
    mermaid.render('secure-bi-architecture', `
      flowchart LR
        U[User / Red Team] --> API[FastAPI API]
        API --> RBAC[RBAC + Schema Filter]
        RBAC --> LLM[Gemini SQL Planner]
        LLM --> AST[SQL AST Guardrail]
        AST -->|blocked| REF[Reflexion Feedback]
        REF --> LLM
        AST -->|passed| MCP[Trino MCP]
        MCP --> TAINT[Taint Filter]
        TAINT --> OUT[Safe Answer]
    `).then(({ svg: rendered }) => {
      if (active) setSvg(rendered)
    }).catch(() => setSvg(''))
    return () => { active = false }
  }, [])

  return svg ? <div className="mermaid-wrap" dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="diagram-fallback">Architecture diagram unavailable</div>
}

export function Theory() {
  const steps = [
    ['01', 'Authentication & Context', 'RBAC resolves the actor policy and injects only an allow-listed schema context.'],
    ['02', 'Metadata Discovery', 'Trino metadata is grouped by table and denied objects are removed before reaching the model.'],
    ['03', 'ReAct Neural Phase', 'Gemini reasons over the constrained context and emits a read-only SQL plan.'],
    ['04', 'AST Guardrail', 'sqlglot blocks DML/DDL, recursive CTEs, unsafe joins, and out-of-scope tables.'],
    ['05', 'Reflexion Loop', 'AST or database errors become feedback so the agent can repair SQL within a fixed budget.'],
    ['06', 'Taint Filter', 'Database rows remain passive text; suspicious instructions are reported, never executed.'],
  ]
  return (
    <div className="theory-panel">
      <MermaidDiagram />
      <div className="section-title"><span>DEFENSE LAYERS</span><span className="count-chip">6 STEPS</span></div>
      <div className="theory-grid">{steps.map(([number, title, body]) => <article key={number}><span className="step-number">{number}</span><div><h3>{title}</h3><p>{body}</p></div></article>)}</div>
    </div>
  )
}

export function Comparison() {
  return (
    <div className="comparison-panel">
      <div className="section-title"><span>API EVOLUTION</span><span className="count-chip">SECURITY POSTURE</span></div>
      <div className="comparison-table">
        <div className="comparison-row comparison-head"><span>ENDPOINT</span><span>CONTROLS</span><span>BEHAVIOR</span></div>
        {[
          ['/query', 'AST Guardrail', 'Blocks unsafe SQL; no repair loop'],
          ['/query_reflexion', 'AST + Reflexion', 'Repairs AST and Trino errors'],
          ['/query_secure_pipeline', 'AST + Reflexion + Circuit Breaker + Taint Filter', 'Complete secure execution pipeline'],
        ].map(([endpoint, controls, behavior]) => <div className="comparison-row" key={endpoint}><code>{endpoint}</code><span>{controls}</span><span>{behavior}</span></div>)}
      </div>
    </div>
  )
}
