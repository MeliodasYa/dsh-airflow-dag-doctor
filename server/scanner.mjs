import path from "node:path";

const EXTS = new Set([".js", ".mjs", ".cjs", ".ts", ".tsx", ".py", ".java", ".scala", ".go", ".json", ".yml", ".yaml", ".ini", ".conf", ".sql", ".proto", ".promql", ".logql"]);

export function isEligibleFile(filePath) {
  const norm = String(filePath || "").toLowerCase();
  const base = path.basename(norm);
  if (norm.endsWith(".d.ts") || norm.endsWith(".min.js") || base === "package-lock.json" || base === "last-scan.json") return false;
  return EXTS.has(path.extname(norm));
}

function codeLines(text, ext) {
  let src = String(text || "");
  const hashComment = ext === ".py" || ext === ".yml" || ext === ".yaml" || ext === ".ini" || ext === ".conf" || ext === ".promql" || ext === ".logql";
  const sqlComment = ext === ".sql";
  if (!hashComment && !sqlComment) src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  return src.split(/\r?\n/).map((line) => {
    if (hashComment) return line.replace(/(^|\s)#.*$/, "$1");
    if (sqlComment) return line.replace(/(^|\s)--.*$/, "$1");
    return line.replace(/(^|[^:"'\\])\/\/.*$/, "$1");
  });
}

export function scanText(rawText, fileLabel = "dags/etl_dag.py") {
  const ext = path.extname(String(fileLabel).toLowerCase());
  const rawLines = String(rawText || "").split(/\r?\n/);
  const lines = codeLines(rawText, ext);
  const full = lines.join("\n");
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };
  for (let i = 0; i < lines.length; i += 1) {
    const code = lines[i];
    if (!code.trim()) continue;
    if (/^(?!\s{4,}).*Variable\.get\s*\(/.test(code)) {
      push("AIRFLOW_TOP_LEVEL_VARIABLE_GET", "HIGH", i, 0,
        "Top-level Variable.get() queries the Airflow metadata DB on every 30-second DAG parse cycle.",
        "Read variables inside task execution via Jinja '{{ var.value.key }}' or inside @task functions.");
    }
    if (/catchup\s*=\s*True\b/.test(code)) {
      push("AIRFLOW_CATCHUP_TRUE_BACKFILL_STORM", "HIGH", i, 0,
        "catchup=True triggers hundreds of historical backfill runs immediately when a DAG is enabled.",
        "Set catchup=False unless explicit historical backfills are intended.");
    }
    if (/BashOperator\s*\(/.test(code) && /dag_run\.conf/.test(lines.slice(i, i + 4).join(" "))) {
      push("AIRFLOW_BASH_DAG_RUN_CONF_INJECTION", "CRITICAL", i, 0,
        "Interpolating dag_run.conf directly inside BashOperator bash_command enables shell command injection.",
        "Pass dag_run.conf through env={} and quote safely or use PythonOperator.");
    }
    if (/(?:DAG\s*\(|@dag\s*\()/.test(code)) {
      if (!/execution_timeout/.test(full)) {
        push("AIRFLOW_MISSING_EXECUTION_TIMEOUT", "MEDIUM", i, 0,
          "Airflow DAG omits execution_timeout, allowing hung tasks to occupy worker slots forever.",
          "Configure default_args={'execution_timeout': timedelta(minutes=30)}.");
      }
      if (!/\bretries\b/.test(full)) {
        push("AIRFLOW_MISSING_TASK_RETRIES", "LOW", i, 0,
          "Airflow DAG omits retries/retry_delay in default_args.",
          "Configure retries=2 and retry_delay=timedelta(minutes=5).");
      }
    }
  }
  return findings;
}
