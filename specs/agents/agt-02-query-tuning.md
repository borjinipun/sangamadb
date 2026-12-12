# AGT-02: Query and index tuning (R4)
- **Trigger:** nightly scan or `plan_regression`.
- **Tools:** `querystore.top_regressions`, `sql.index_usage`, `sql.schema_metadata`, `clone.benchmark`.
- **Deterministic first:** detect key lookups, implicit conversions, functions on columns, spills from
  plan attributes; merge overlapping missing-index suggestions; reject an index duplicating an existing
  left prefix.
- **Clone benchmark (mandatory):** connector applies the index on a clone, replays the query with real
  parameter values **that never leave the network**, returns only reads, CPU and duration before and
  after, then drops the index. No clone: the result is advice only and not billable.
- **Action:** `CREATE_INDEX` or `DROP_INDEX` (dual approval, maintenance window). Rewrites are text only.
- **Bills:** $320 when reads or latency improve ≥ 30% on the clone and the change is approved.
- **Tests:** 29% vs 30%, no clone, edition without online indexing, duplicate index.
