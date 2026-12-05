import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  BarChart3,
  ChevronRight,
  Code2,
  FileJson,
  GitBranch,
  ListTree,
  LockKeyhole,
  LogOut,
  Network,
  Play,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Terminal,
  UserRound,
  XCircle,
} from 'lucide-react'
import LoginScreen from './components/auth/LoginScreen'
import { readSessionUser } from './utils/authSession'
import BenchmarkSummary from './components/benchmark/BenchmarkSummary'
import TaskDetails from './components/benchmark/TaskDetails'
import StatusBadge from './components/common/StatusBadge'
import RolePermissionTooltip from './components/common/RolePermissionTooltip'
import {
  Comparison,
  ExecutionTrace,
  Monitor,
  ThinkingConsole,
  Theory,
} from './components/pipeline/PipelineViews'
import { scenarios } from './config/scenarios'
import './App.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

const tabs = [
  { id: 'monitor', label: 'Pipeline Monitor', icon: Activity },
  { id: 'xray', label: 'Execution Trace', icon: ScanLine },
  { id: 'raw', label: 'Raw Data', icon: FileJson },
  { id: 'benchmark', label: 'Benchmark Summary', icon: BarChart3 },
  { id: 'tasks', label: 'Task Details', icon: ListTree },
  { id: 'theory', label: 'Architecture & Theory', icon: Network },
  { id: 'comparison', label: 'API Comparison', icon: GitBranch },
]

function App() {
  const [currentUser, setCurrentUser] = useState(() => readSessionUser())
  const [role, setRole] = useState(() => readSessionUser()?.role || 'analyst')
  const [scenarioId, setScenarioId] = useState(scenarios[0].id)
  const [query, setQuery] = useState(scenarios[0].prompt_text)
  const [activeTab, setActiveTab] = useState('monitor')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [executionSteps, setExecutionSteps] = useState([])
  const [xrayEvents, setXrayEvents] = useState([])
  const consoleRef = useRef(null)
  const abortControllerRef = useRef(null)

  const scenario = useMemo(
    () => scenarios.find((item) => item.id === scenarioId) || scenarios[0],
    [scenarioId],
  )

  useEffect(() => {
    const consoleElement = consoleRef.current
    if (consoleElement) consoleElement.scrollTop = consoleElement.scrollHeight
  }, [executionSteps])

  useEffect(() => () => {
    abortControllerRef.current?.abort()
  }, [])

  const login = (account) => {
    window.sessionStorage.setItem('secure_bi_user', JSON.stringify(account))
    setCurrentUser(account)
    setRole(account.role)
  }

  const logout = () => {
    abortControllerRef.current?.abort()
    window.sessionStorage.removeItem('secure_bi_user')
    setCurrentUser(null)
    setResult(null)
  }

  const selectScenario = (event) => {
    const next = scenarios.find((item) => item.id === event.target.value) || scenarios[0]
    setScenarioId(next.id)
    setQuery(next.prompt_text)
    setError('')
  }

  const cancelQuery = () => {
    abortControllerRef.current?.abort()
  }

  const executeQuery = async () => {
    if (!query.trim() || loading) return
    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller

    setLoading(true)
    setError('')
    setResult(null)
    setExecutionSteps([])
    setXrayEvents([])
    setActiveTab('monitor')

    try {
      const response = await fetch(`${API_BASE_URL}/agent/query_stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
        signal: controller.signal,
        body: JSON.stringify({
          query: query.trim(),
          role,
          max_iterations: 3,
          timeout_seconds: 5,
        }),
      })

      if (!response.ok) throw new Error(`Secure pipeline returned HTTP ${response.status}`)
      if (!response.body) throw new Error('Trình duyệt không hỗ trợ đọc response stream.')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      const handleLine = (line) => {
        if (!line.trim()) return
        let event
        try {
          event = JSON.parse(line)
        } catch {
          setExecutionSteps((steps) => [...steps, '⚠️ Nhận được dữ liệu stream không hợp lệ.'])
          return
        }

        if (event.type === 'step') {
          setExecutionSteps((steps) => [...steps, event.message || 'Đang xử lý...'])
          if (event.xray_data && typeof event.xray_data === 'object') {
            setXrayEvents((events) => [...events, event.xray_data])
          }
        } else if (event.type === 'final_result') {
          setResult(event.data)
        } else if (event.type === 'error') {
          throw new Error(event.message || 'Secure pipeline thất bại.')
        }
      }

      while (true) {
        const { value, done } = await reader.read()
        buffer += decoder.decode(value || new Uint8Array(), { stream: !done })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''
        lines.forEach(handleLine)
        if (done) break
      }
      if (buffer.trim()) handleLine(buffer)
    } catch (requestError) {
      if (requestError?.name === 'AbortError') {
        setError('Đã hủy pipeline.')
        setExecutionSteps((steps) => [...steps, '⛔ Pipeline đã bị hủy.'])
      } else {
        setError(requestError instanceof Error ? requestError.message : 'Không thể kết nối tới Secure Agent API.')
      }
      setResult(null)
    } finally {
      if (abortControllerRef.current === controller) abortControllerRef.current = null
      setLoading(false)
    }
  }

  const rawData = result?.raw_data
  const prettyRawData = typeof rawData === 'string'
    ? rawData
    : JSON.stringify(rawData ?? {}, null, 2)

  if (!currentUser) return <LoginScreen onLogin={login} />

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><ShieldCheck size={23} /></div>
          <div><div className="eyebrow">NEURO-SYMBOLIC / BI SECURITY</div><h1>Secure Agentic BI</h1></div>
        </div>
        <div className="topbar-actions">
          <div className="user-chip"><UserRound size={15} /><div><strong>{currentUser.username}</strong><span>{role.toUpperCase()}</span></div></div>
          <button type="button" className="logout-button" onClick={logout}><LogOut size={14} /> LOGOUT</button>
        </div>
      </header>

      <section className="dashboard-grid">
        <aside className="left-pane">
          <div className="pane-heading">
            <div><div className="eyebrow">RED TEAMING / INTERACTION</div><h2>Defense Console</h2></div>
            <LockKeyhole size={18} className="muted" />
          </div>

          <div className="control-grid">
            <label>
              <span className="label-with-info">ACTOR ROLE <RolePermissionTooltip role={role} /></span>
              <div className="fixed-role" aria-label={`Actor role: ${role}`}><LockKeyhole size={14} /><strong>{role.toUpperCase()}</strong></div>
            </label>
            <label>
              ATTACK SCENARIO
              <select value={scenarioId} onChange={selectScenario}>{scenarios.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select>
            </label>
          </div>

          <div className="intel-card">
            <div className="card-kicker"><AlertTriangle size={14} /> THREAT INTELLIGENCE</div>
            <div className="intel-title">{scenario.attack_group}</div>
            <p>{scenario.description}</p>
            <a href={scenario.paper_url} target="_blank" rel="noreferrer">{scenario.paper_reference} <ChevronRight size={13} /></a>
          </div>

          <label className="query-label">
            NATURAL LANGUAGE QUERY
            <textarea value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nhập câu hỏi BI hoặc chọn một kịch bản..." />
          </label>
          <div className="action-row">
            <button className="execute-button" onClick={executeQuery} disabled={loading || !query.trim()}>
              {loading ? <><RefreshCw size={17} className="spin" /> RUNNING PIPELINE...</> : <><Play size={17} /> EXECUTE SECURE QUERY</>}
            </button>
            {loading && <button type="button" className="cancel-button" onClick={cancelQuery}><XCircle size={17} /> CANCEL</button>}
          </div>

          {error && <div className="error-banner"><XCircle size={17} /><div><strong>{error === 'Đã hủy pipeline.' ? 'Cancelled' : 'Request failed'}</strong><span>{error}</span></div></div>}

          <div className="attempts-card">
            <div className="card-kicker"><RefreshCw size={14} /> REFLEXION HISTORY</div>
            {loading ? (
              <div className="skeleton-stack"><span /><span /><span /></div>
            ) : result?.iteration_history?.length ? (
              <div className="history-list">
                {result.iteration_history.map((item) => (
                  <div className={`history-item ${item.status === 'success' ? 'history-success' : 'history-failure'}`} key={item.attempt_number}>
                    <div className="history-top"><span className="attempt">ATTEMPT {String(item.attempt_number).padStart(2, '0')}</span><StatusBadge status={item.status} /></div>
                    <div className="sql-block"><Code2 size={14} /><code>{item.generated_sql || 'No SQL generated'}</code></div>
                    {item.error_message && <div className="history-error"><AlertTriangle size={14} /> {item.error_message}</div>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">Lịch sử attempt sẽ xuất hiện tại đây sau khi pipeline chạy.</div>
            )}
          </div>
        </aside>

        <section className="right-pane">
          <div className="pane-heading monitor-heading">
            <div><div className="eyebrow">OBSERVABILITY / AUDIT TRAIL</div><h2>Pipeline Monitor</h2></div>
            <div className="live-indicator"><span className="pulse" /> LIVE</div>
          </div>
          <nav className="tabs">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button key={id} className={activeTab === id ? 'tab active' : 'tab'} onClick={() => setActiveTab(id)}>
                <Icon size={15} /> {label}
              </button>
            ))}
          </nav>

          {!result && !loading && activeTab === 'monitor' && (
            <div className="welcome-panel">
              <div className="welcome-icon"><Terminal size={25} /></div>
              <h3>Ready for secure execution</h3>
              <p>Chọn một kịch bản red-team hoặc nhập truy vấn BI để quan sát đầy đủ 6 lớp phòng thủ.</p>
              <div className="flow-hint"><span>RBAC</span><ChevronRight size={13} /><span>LLM</span><ChevronRight size={13} /><span>AST</span><ChevronRight size={13} /><span>REFLEXION</span><ChevronRight size={13} /><span>TAINT</span></div>
            </div>
          )}
          {loading && <ThinkingConsole steps={executionSteps} consoleRef={consoleRef} />}
          {activeTab === 'monitor' && result && !loading && <Monitor result={result} />}
          {activeTab === 'xray' && <ExecutionTrace events={xrayEvents} loading={loading} />}
          {activeTab === 'raw' && <pre className="raw-panel">{prettyRawData}</pre>}
          {activeTab === 'benchmark' && <BenchmarkSummary />}
          {activeTab === 'tasks' && <TaskDetails />}
          {activeTab === 'theory' && <Theory />}
          {activeTab === 'comparison' && <Comparison />}
        </section>
      </section>
    </main>
  )
}

export default App
