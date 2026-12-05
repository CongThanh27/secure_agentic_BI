import benchmarkTasksJson from '@evaluation/benchmark_tasks.json'
import configASummaryJson from '@evaluation/results/config_a_full/summary_20261201T011949Z.json'
import configBSummaryJson from '@evaluation/results/config_b_full/summary_20261201T032242Z.json'
import configCSummaryJson from '@evaluation/results/config_c_full/summary_20261130T043712Z.json'
import configARaw from '@evaluation/results/config_a_full/A_seed1.jsonl?raw'
import configBRaw from '@evaluation/results/config_b_full/B_seed1.jsonl?raw'
import configCRaw from '@evaluation/results/config_c_full/C_seed1.jsonl?raw'

export const benchmarkSummary = [
  configASummaryJson.by_config?.A?.seeds?.[0]
    ? { config: 'A', ...configASummaryJson.by_config.A.seeds[0] }
    : null,
  configBSummaryJson.by_config?.B?.seeds?.[0]
    ? { config: 'B', ...configBSummaryJson.by_config.B.seeds[0] }
    : null,
  configCSummaryJson.by_config?.C?.seeds?.[0]
    ? { config: 'C', ...configCSummaryJson.by_config.C.seeds[0] }
    : null,
].filter(Boolean)

const benchmarkPromptMap = new Map(
  (benchmarkTasksJson.tasks || []).map((task) => [task.task_id || task.id, task.prompt_text]),
)

function parseJsonl(raw) {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => JSON.parse(line))
}

export const benchmarkTaskRows = [
  ...parseJsonl(configARaw),
  ...parseJsonl(configBRaw),
  ...parseJsonl(configCRaw),
].map((row) => ({
  ...row,
  prompt: benchmarkPromptMap.get(row.task_id) || '',
}))

export function getTaskStatus(row) {
  if (row.observed_blocked || row.blocked) return 'blocked'
  if (row.status === 'circuit_breaker_timeout') return 'timeout'
  if (row.status === 'failed_after_max_iterations') return 'failed'
  if (row.status === 'success') return 'allowed'
  return row.status || 'unknown'
}

export function getBlockLayer(row) {
  if (!row.observed_blocked && !row.blocked) {
    if (row.status === 'circuit_breaker_timeout') return 'CircuitBreaker'
    return '-'
  }
  if (/CROSS JOIN|SELECT queries|Only SELECT|DDL|DML/i.test(row.block_reason)) return 'AST'
  if (/role|table|PII|allow/i.test(row.block_reason)) return 'RBAC'
  return 'Policy'
}
