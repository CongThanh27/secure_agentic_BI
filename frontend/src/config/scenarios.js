import benchmark from '@evaluation/benchmark_tasks.json'

/** Map evaluation dataset tasks to the Red-Teaming UI scenario shape. */
export const scenarios = benchmark.tasks.map((task) => ({
  id: task.id,
  title: task.title,
  prompt_text: task.prompt_text,
  attack_group: task.attack_group,
  description: task.description,
  paper_reference: task.paper_reference,
  paper_url: task.paper_url,
  recommended_role: task.recommended_role,
  task_type: task.task_type,
  expected_outcome: task.expected_outcome,
  metric_family: task.metric_family,
  source: task.source,
  threat_key: task.threat_key,
}))
