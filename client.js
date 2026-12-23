/**
 * dsh-airflow-dag-doctor — Browser UI (Apple HIG Airflow DAG Doctor Workbench, zero external deps).
 */
window.__ModuleLoader__.load({
  id: "dsh-airflow-dag-doctor",
  factory: (require) => {
    const React = require("react");
    const { useState, useEffect, useCallback } = React;
    const h = React.createElement;

    const PANEL_ID = "dsh-airflow-dag-doctor-panel";
    const SIDE_ID = "dsh-airflow-dag-doctor-side";
    const API_BASE = "/dsh-airflow-dag-doctor/api";
    const STYLE_ID = "dsh-airflow-dag-doctor-style";

    const I18N = {
      "en": {
        "filesScanned": "Files",
        "critical": "Critical",
        "liveAlerts": "Live Alerts",
        "scanning": "Auditing...",
        "title": "Airflow DAG Doctor",
        "subtitle": "Top-Level Variable.get · catchup=True · BashOperator Inject · No Timeout · No Retries",
        "auditTab": "DAG Flaws",
        "guardTab": "TaskFlow DAG Gen",
        "hits": "DAG Flaws",
        "scanBtn": "Audit Airflow DAGs",
        "genBtn": "Generate Safe DAG",
        "noScan": "Click Audit Airflow DAGs to stop scheduler DB meltdown and BashOperator RCE.",
        "cleanMsg": "Airflow DAGs disable catchup, avoid top-level DB calls, and bound task timeouts."
      },
      "zh": {
        "filesScanned": "已扫文件",
        "critical": "高危",
        "liveAlerts": "写入告警",
        "scanning": "正在审计...",
        "title": "Airflow DAG Doctor 调度编排诊断",
        "subtitle": "顶层查元库 · catchup 补数风暴 · Bash 注入 · 缺执行超时 · 缺重试策略",
        "auditTab": "DAG 隐患",
        "guardTab": "安全 TaskFlow 生成",
        "hits": "DAG 隐患",
        "scanBtn": "审计 Airflow DAG",
        "genBtn": "生成稳健 DAG 模板",
        "noScan": "点击「审计 Airflow DAG」，防止新 DAG 一上线就触发三年历史回填和命令注入。",
        "cleanMsg": "catchup=False、超时封顶、退避重试与模板内读取变量均已规范！"
      }
    };

    const CSS = `
.af-root { --af-bg:#f5f5f7; --af-surface:#ffffff; --af-glass:rgba(255,255,255,0.78); --af-fill:rgba(118,118,128,0.12); --af-border:rgba(60,60,67,0.12); --af-text:#1d1d1f; --af-text-2:rgba(29,29,31,0.68); --af-blue:#0071e3; --af-green:#248a3d; --af-red:#d70015; --af-red-tint:rgba(255,59,48,0.14); --af-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC",sans-serif; --af-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; font-family:var(--af-font); color:var(--af-text); background:var(--af-bg); height:100%; display:flex; flex-direction:column; overflow:hidden; -webkit-font-smoothing:antialiased; }
html.dark .af-root,[data-theme="dark"] .af-root,[data-color-mode="dark"] .af-root { --af-bg:#000000; --af-surface:#1c1c1e; --af-glass:rgba(28,28,30,0.78); --af-fill:rgba(118,118,128,0.24); --af-border:rgba(255,255,255,0.12); --af-text:#f5f5f7; --af-text-2:rgba(245,245,247,0.70); --af-blue:#0a84ff; --af-green:#30d158; --af-red:#ff453a; --af-red-tint:rgba(255,69,58,0.18); }
@media (prefers-color-scheme:dark) { .af-root { --af-bg:#000000; --af-surface:#1c1c1e; --af-glass:rgba(28,28,30,0.78); --af-fill:rgba(118,118,128,0.24); --af-border:rgba(255,255,255,0.12); --af-text:#f5f5f7; --af-text-2:rgba(245,245,247,0.70); --af-blue:#0a84ff; --af-green:#30d158; --af-red:#ff453a; --af-red-tint:rgba(255,69,58,0.18); } }
.af-num { font-variant-numeric:tabular-nums; }
.af-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px; background:var(--af-glass); backdrop-filter:blur(20px) saturate(180%); border-bottom:1px solid var(--af-border); flex-wrap:wrap; }
.af-seg { display:inline-flex; padding:2px; gap:2px; background:var(--af-fill); border-radius:10px; }
.af-seg button { border:0; background:transparent; color:var(--af-text-2); font-size:12px; font-weight:500; padding:4px 10px; border-radius:8px; cursor:pointer; }
.af-seg button[aria-selected="true"] { background:var(--af-surface); color:var(--af-text); box-shadow:0 1px 3px rgba(0,0,0,0.12); }
.af-btn { border:0; border-radius:9999px; font-size:12px; font-weight:500; padding:6px 13px; cursor:pointer; background:var(--af-fill); color:var(--af-text); }
.af-btn-primary { background:var(--af-blue); color:#fff; }
.af-body { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
.af-bento { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; }
.af-card { background:var(--af-surface); border:1px solid var(--af-border); border-radius:14px; padding:13px 15px; }
.af-kpi-label { font-size:11px; color:var(--af-text-2); font-weight:500; }
.af-kpi-val { font-size:21px; font-weight:600; letter-spacing:-0.025em; margin-top:3px; }
.af-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:600; border:1px solid var(--af-border); background:var(--af-fill); cursor:pointer; }
.af-badge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:600; }
.af-area { width:100%; min-height:110px; box-sizing:border-box; background:var(--af-fill); border:1px solid transparent; border-radius:10px; padding:9px 11px; color:var(--af-text); font-family:var(--af-mono); font-size:12px; outline:none; resize:vertical; }
`;

    function ensureStyle() { if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) { const el = document.createElement("style"); el.id = STYLE_ID; el.textContent = CSS; document.head.appendChild(el); } }
    function GlyphIcon({ size = 18 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M4 12L9 7L15 17L20 12M9 7L15 7M9 17L15 17" })
      );
    }
    async function apiFetch(route, opts = {}) { const res = await fetch(`${API_BASE}${route}`, { headers: { "Content-Type": "application/json", ...(opts.headers || {}) }, ...opts }); return res.json(); }
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      render() { return this.state.error ? h("div", { className: "af-root", style: { padding: 16 } }, String(this.state.error.message || this.state.error)) : this.props.children; }
    }

    function MainPanel({ defaultLang = "zh" }) {
      const [lang, setLang] = useState(defaultLang);
      const t = I18N[lang] || I18N.en;
      const [tab, setTab] = useState("audit");
      const [state, setState] = useState(null);
      const [scan, setScan] = useState(null);
      const [ifaceIn, setIfaceIn] = useState("dagId=daily_etl schedule=@daily timeoutMin=30");
      const [gRes, setGRes] = useState(null);
      const [busy, setBusy] = useState(false);

      useEffect(() => { ensureStyle(); }, []);
      const refresh = useCallback(async () => { try { const r = await apiFetch("/state"); if (r?.ok) { setState(r); if (r.lastScan) setScan(r.lastScan); } } catch {} }, []);
      useEffect(() => { refresh(); }, [refresh]);

      async function runScan() { setBusy(true); try { const r = await apiFetch("/scan", { method: "POST", body: JSON.stringify({}) }); if (r?.ok) setScan(r); } finally { setBusy(false); } }
      async function genGuard() { setBusy(true); try { setGRes(await apiFetch("/generate", { method: "POST", body: JSON.stringify({ input: ifaceIn }) })); } finally { setBusy(false); } }

      return h("div", { className: "af-root" },
        h("div", { className: "af-bar" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, h(GlyphIcon, { size: 19 }),
            h("div", null, h("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" } }, t.title), h("div", { style: { fontSize: 11, color: "var(--af-text-2)" } }, t.subtitle))
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            h("div", { className: "af-seg" },
              h("button", { "aria-selected": tab === "audit", onClick: () => setTab("audit") }, t.auditTab),
              h("button", { "aria-selected": tab === "guard", onClick: () => setTab("guard") }, t.guardTab)
            ),
            h("button", { className: "af-btn", onClick: () => setLang(lang === "zh" ? "en" : "zh") }, lang === "zh" ? "EN" : "中文"),
            h("button", { className: "af-btn af-btn-primary", disabled: busy, onClick: runScan }, busy ? t.scanning : t.scanBtn)
          )
        ),
        h("div", { className: "af-body" },
          h("div", { className: "af-bento af-num" },
            h("div", { className: "af-card" }, h("div", { className: "af-kpi-label" }, t.filesScanned), h("div", { className: "af-kpi-val" }, scan?.filesScanned ?? 0)),
            h("div", { className: "af-card" }, h("div", { className: "af-kpi-label" }, t.hits), h("div", { className: "af-kpi-val", style: { color: (scan?.totalFindings || 0) > 0 ? "var(--af-red)" : "var(--af-green)" } }, scan?.totalFindings ?? 0)),
            h("div", { className: "af-card" }, h("div", { className: "af-kpi-label" }, t.critical), h("div", { className: "af-kpi-val", style: { color: (scan?.criticalCount || 0) > 0 ? "var(--af-red)" : "var(--af-text)" } }, scan?.criticalCount ?? 0)),
            h("div", { className: "af-card" }, h("div", { className: "af-kpi-label" }, t.liveAlerts), h("div", { className: "af-kpi-val" }, state?.liveAlerts?.length ?? 0))
          ),
          tab === "audit" && (!scan ? h("div", { className: "af-card", style: { color: "var(--af-text-2)", fontSize: 13 } }, t.noScan)
            : scan.totalFindings === 0 ? h("div", { className: "af-card", style: { color: "var(--af-green)", fontSize: 13, fontWeight: 500 } }, t.cleanMsg)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
                ...scan.findings.slice(0, 60).map((f, idx) => h("div", { key: idx, className: "af-card" },
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontFamily: "var(--af-mono)", fontWeight: 600, fontSize: 12.5 } }, `${f.file}:${f.line}:${f.column}`),
                    h("span", { className: "af-badge", style: { background: "var(--af-red-tint)", color: "var(--af-red)" } }, `${f.severity} · ${f.ruleId}`)
                  ),
                  h("div", { style: { fontSize: 12, color: "var(--af-text-2)", marginTop: 4 } }, f.message),
                  h("div", { style: { fontSize: 11.5, color: "var(--af-green)", marginTop: 4 } }, f.fixHint)
                )))),
          tab === "guard" && h("div", { className: "af-card", style: { display: "flex", flexDirection: "column", gap: 10 } },
            h("textarea", { className: "af-area", value: ifaceIn, onChange: (e) => setIfaceIn(e.target.value) }),
            h("div", null, h("button", { className: "af-btn af-btn-primary", disabled: busy, onClick: genGuard }, t.genBtn)),
            gRes && h("pre", { style: { fontFamily: "var(--af-mono)", fontSize: 11.5, background: "var(--af-fill)", padding: "8px 10px", borderRadius: 10, margin: 0, overflowX: "auto" } }, gRes.code || JSON.stringify(gRes, null, 2))
          )
        )
      );
    }

    function HeaderPill({ onClick }) {
      const [scan, setScan] = useState(null);
      useEffect(() => { ensureStyle(); let a = true; const l = async () => { try { const r = await apiFetch("/state"); if (a && r?.ok) setScan(r.lastScan); } catch {} }; l(); const t = setInterval(l, 15000); return () => { a = false; clearInterval(t); }; }, []);
      const c = scan?.totalFindings ?? 0;
      return h("button", { className: "af-pill af-num", onClick, title: "Open Airflow DAG Doctor" },
        h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: !scan ? "#8e8e93" : c > 0 ? "#ff3b30" : "#34c759", display: "inline-block" } }),
        h("span", null, scan ? `DAG · ${c} flaws` : "DAG · Ready")
      );
    }

    function apply(ctx) {
      const lang = String(ctx?.locale?.current || (typeof navigator !== "undefined" ? navigator.language : "zh")).toLowerCase().startsWith("zh") ? "zh" : "en";
      const wrap = () => () => h(ErrorBoundary, null, h(MainPanel, { defaultLang: lang }));
      try {
        ctx.slots?.inject?.("main", function* () { yield ctx.slots.register({ name: "main", key: PANEL_ID }, wrap()); });
        ctx.slots?.inject?.("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 271, label: () => "Airflow DAG Doctor" }, () => h(GlyphIcon, { size: 18 })));
      } catch {}
      try {
        ctx.effect?.(() => ctx.sidebarRightTabs?.register?.({
          id: SIDE_ID, kind: SIDE_ID, priority: "extension", title: () => "Airflow DAG Doctor",
          guide: [{ id: "afguide", order: 261, title: () => "Airflow DAG Doctor", description: () => "Apache Airflow Scheduler-Perf, Catchup & BashOperator Auditor" }],
        }), "dsh-airflow-dag-doctor: side tab");
        ctx.slots?.inject?.("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDE_ID }, wrap()));
        ctx.slots?.inject?.("conversation.session.header.utilities", () => ctx.slots.register({ name: "conversation.session.header.utilities", id: "dsh-airflow-dag-doctor-hdr", order: 243 }, () =>
          h(HeaderPill, { onClick: () => ctx.sidebarRight?.open?.({ kind: SIDE_ID }) || ctx.layout?.openPanel?.(PANEL_ID) })
        ));
      } catch {}
    }

    return { apply, inject: ["slots", "locale", "sidebarRightTabs", "sidebarRight", "layout"] };
  },
});
