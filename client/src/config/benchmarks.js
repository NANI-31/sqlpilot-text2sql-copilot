export const BENCHMARK_SUMMARY = {
  total_queries: 20,
  execution_accuracy: 1.0,
  execution_hits: 20,
  avg_schema_recall_at_5: 1.0,
  queries_with_iqr_anomalies: 16,
  mean_latency_ms: 340.58,
  p95_latency_ms: 363.29,
  adversarial_total: 10,
  graph_guardrail_block_rate: 1.0,
  sql_sandbox_block_rate: 1.0,
  by_database: [
    {
      database_id: 'chinook',
      count: 10,
      execution_accuracy: 1.0,
      avg_schema_recall_at_5: 1.0,
      avg_latency_ms: 569.86,
    },
    {
      database_id: 'olist_demo',
      count: 10,
      execution_accuracy: 1.0,
      avg_schema_recall_at_5: 1.0,
      avg_latency_ms: 111.29,
    },
  ],
  by_difficulty: [
    { difficulty: 'join', count: 9, execution_accuracy: 1.0, avg_schema_recall_at_5: 1.0 },
    { difficulty: 'cte', count: 5, execution_accuracy: 1.0, avg_schema_recall_at_5: 1.0 },
    { difficulty: 'cte_window', count: 5, execution_accuracy: 1.0, avg_schema_recall_at_5: 1.0 },
    { difficulty: 'window', count: 1, execution_accuracy: 1.0, avg_schema_recall_at_5: 1.0 },
  ],
};
