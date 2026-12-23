function parseKv(input) {
  const out = {};
  for (const part of String(input || "").trim().split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}
export function generate({ input = "dagId=daily_etl schedule=@daily timeoutMin=30" } = {}) {
  const kv = parseKv(input);
  const dagId = kv.dagId || "daily_etl";
  const schedule = kv.schedule || "@daily";
  const timeoutMin = Number(kv.timeoutMin || 30);
  if (!/^[a-zA-Z0-9._-]+$/.test(dagId) || !Number.isInteger(timeoutMin) || timeoutMin < 1 || timeoutMin > 1440) {
    return { ok: false, error: "dagId must be safe ASCII and timeoutMin must be 1..1440." };
  }
  const lines = [
    "from datetime import datetime, timedelta",
    "from airflow.decorators import dag, task",
    "",
    "@dag(",
    "    dag_id=" + JSON.stringify(dagId) + ",",
    "    schedule=" + JSON.stringify(schedule) + ",",
    "    start_date=datetime(2026, 1, 1),",
    "    catchup=False,",
    "    max_active_runs=1,",
    "    default_args={\"retries\": 2, \"retry_delay\": timedelta(minutes=5), \"execution_timeout\": timedelta(minutes=" + timeoutMin + ")},",
    ")",
    "def " + dagId.replace(/[^a-zA-Z0-9_]/g, "_") + "():",
    "    @task()",
    "    def run_step(): return {\"ok\": True}",
    "    run_step()",
  ];
  return { ok: true, dagId, schedule, timeoutMin, code: lines.join("\n") + "\n" };
}
