import { useState, useEffect, useRef, useCallback } from "react";

// ─── GOOGLE FONTS ─────────────────────────────────────────────────────────────
const fontLink = document.createElement("link");
fontLink.href = "https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@300;400;500;700&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

const css = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #05070d; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: #05070d; }
  ::-webkit-scrollbar-thumb { background: #1e2d40; border-radius: 4px; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.3; } }
  @keyframes scanline { 0% { transform:translateY(-100%); } 100% { transform:translateY(400%); } }
  @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
  @keyframes countUp { from { opacity:0; } to { opacity:1; } }
  @keyframes borderGlow { 0%,100% { border-color: #00e0ff22; } 50% { border-color: #00e0ff55; } }
  .fade-up { animation: fadeUp 0.5s ease forwards; }
  .pulse-dot { animation: pulse 2s ease-in-out infinite; }
`;
const styleEl = document.createElement("style");
styleEl.textContent = css;
document.head.appendChild(styleEl);

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const VENDORS = [
  {
    id: "V-0041", name: "CloudNova Inc.", category: "Cloud Infrastructure", tier: "Strategic",
    contracted: 118000, actual: 142380, overage: 24380, risk: "CRITICAL",
    trend: [98, 102, 109, 115, 121, 131, 142],
    anomalies: ["3 duplicate invoices", "Rate hike +18% unapproved", "Shadow usage in dev env"],
    contacts: [{ name: "Sarah Chen", role: "Account Exec", email: "s.chen@cloudnova.com" }],
    contractExpiry: "Aug 2024", leverage: "HIGH",
  },
  {
    id: "V-0017", name: "SecureEdge Ltd.", category: "Cybersecurity", tier: "Critical",
    contracted: 72000, actual: 89200, overage: 17200, risk: "HIGH",
    trend: [71, 71, 72, 78, 83, 86, 89],
    anomalies: ["Rate escalation clause triggered", "Unused license pool: 34 seats"],
    contacts: [{ name: "Marcus Webb", role: "CSM", email: "m.webb@secureedge.io" }],
    contractExpiry: "Mar 2024", leverage: "HIGH",
  },
  {
    id: "V-0029", name: "OpsGenie Corp.", category: "Operations Platform", tier: "Standard",
    contracted: 45000, actual: 52100, overage: 7100, risk: "MEDIUM",
    trend: [44, 45, 45, 47, 49, 51, 52],
    anomalies: ["47 seats over contracted 200"],
    contacts: [{ name: "Priya Nair", role: "Sales", email: "p.nair@opsgenie.com" }],
    contractExpiry: "Nov 2024", leverage: "MEDIUM",
  },
  {
    id: "V-0055", name: "DataSync Pro", category: "Analytics & BI", tier: "Strategic",
    contracted: 67500, actual: 67500, overage: 0, risk: "OK",
    trend: [67, 67, 67, 67, 68, 67, 67],
    anomalies: [],
    contacts: [{ name: "James Park", role: "Account Mgr", email: "j.park@datasync.pro" }],
    contractExpiry: "Dec 2024", leverage: "LOW",
  },
  {
    id: "V-0008", name: "NetFlow Systems", category: "Networking", tier: "Standard",
    contracted: 38000, actual: 34800, overage: -3200, risk: "OK",
    trend: [38, 37, 36, 35, 35, 34, 34],
    anomalies: [],
    contacts: [{ name: "Tom Eriksson", role: "Sales Eng", email: "t.erik@netflow.com" }],
    contractExpiry: "Jun 2025", leverage: "LOW",
  },
  {
    id: "V-0063", name: "Vantara Storage", category: "Cold Storage", tier: "Commodity",
    contracted: 28900, actual: 28900, overage: 0, risk: "OK",
    trend: [28, 28, 29, 29, 29, 28, 28],
    anomalies: [],
    contacts: [{ name: "Lisa Huang", role: "Account Mgr", email: "l.huang@vantara.io" }],
    contractExpiry: "Sep 2024", leverage: "MEDIUM",
  },
];

const TRANSACTIONS = [
  { id: "INV-2024-0091", vendor: "CloudNova Inc.", amount: 12190, date: "Jan 15", type: "DUPLICATE", original: "INV-2024-0088", confidence: 99 },
  { id: "INV-2024-0093", vendor: "CloudNova Inc.", amount: 12190, date: "Jan 15", type: "DUPLICATE", original: "INV-2024-0088", confidence: 99 },
  { id: "INV-2024-0047", vendor: "SecureEdge Ltd.", amount: 17200, date: "Jan 12", type: "RATE_ANOMALY", original: null, confidence: 94 },
  { id: "INV-2024-0071", vendor: "OpsGenie Corp.", amount: 7100, date: "Jan 18", type: "OVERAGE", original: null, confidence: 87 },
  { id: "INV-2024-0081", vendor: "CloudNova Inc.", amount: 6840, date: "Jan 20", type: "SHADOW_IT", original: null, confidence: 91 },
];

const PLAYBOOK_ACTIONS = [
  { id: "PA-01", title: "Duplicate Invoice Recovery", vendor: "CloudNova Inc.", impact: 24380, effort: "LOW", timeline: "3 days", category: "Recovery", status: "PENDING" },
  { id: "PA-02", title: "SecureEdge Rate Renegotiation", vendor: "SecureEdge Ltd.", impact: 17200, effort: "MEDIUM", timeline: "2 weeks", category: "Negotiation", status: "PENDING" },
  { id: "PA-03", title: "OpsGenie Seat Right-sizing", vendor: "OpsGenie Corp.", impact: 7100, effort: "LOW", timeline: "5 days", category: "Optimization", status: "PENDING" },
  { id: "PA-04", title: "CloudNova Dev Env Shutdown", vendor: "CloudNova Inc.", impact: 6840, effort: "LOW", timeline: "1 day", category: "Action", status: "PENDING" },
  { id: "PA-05", title: "SecureEdge License Pool Reclaim", vendor: "SecureEdge Ltd.", impact: 9520, effort: "LOW", timeline: "1 week", category: "Optimization", status: "PENDING" },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const RISK_COLOR = { CRITICAL: "#ff3b5c", HIGH: "#ff8c42", MEDIUM: "#ffd166", OK: "#06d6a0" };
const TYPE_COLOR = { DUPLICATE: "#ff3b5c", RATE_ANOMALY: "#ff8c42", OVERAGE: "#ffd166", SHADOW_IT: "#c77dff" };
const TYPE_LABEL = { DUPLICATE: "Duplicate", RATE_ANOMALY: "Rate Anomaly", OVERAGE: "Overage", SHADOW_IT: "Shadow IT" };
const EFFORT_COLOR = { LOW: "#06d6a0", MEDIUM: "#ffd166", HIGH: "#ff8c42" };
const fmt = (n) => n < 0 ? `-$${Math.abs(n).toLocaleString()}` : `$${n.toLocaleString()}`;

function MiniSparkline({ data, color }) {
  const max = Math.max(...data), min = Math.min(...data);
  const w = 80, h = 28;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / (max - min || 1)) * h * 0.8 - h * 0.1;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width={w} height={h} style={{ overflow: "visible" }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" opacity="0.8" />
      <polyline points={`0,${h} ${pts} ${w},${h}`} fill={color} fillOpacity="0.08" stroke="none" />
    </svg>
  );
}

async function callClaude(system, user) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });
  const d = await res.json();
  return d.content?.[0]?.text || "";
}

// ─── MODALS ───────────────────────────────────────────────────────────────────
function Overlay({ children, onClose }) {
  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 200,
      backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <div onClick={e => e.stopPropagation()}>{children}</div>
    </div>
  );
}

function ApprovalModal({ action, onApprove, onReject, onClose }) {
  const [loading, setLoading] = useState(false);
  const [aiNote, setAiNote] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      const note = await callClaude(
        "You are a CFO's AI advisor. Write a 2-sentence approval rationale for this cost action. Be specific and quantified.",
        `Action: ${action.title}\nVendor: ${action.vendor}\nImpact: $${action.impact.toLocaleString()}\nTimeline: ${action.timeline}\nCategory: ${action.category}`
      );
      setAiNote(note);
      setLoading(false);
    })();
  }, []);

  return (
    <Overlay onClose={onClose}>
      <div style={{
        background: "#080c14", border: "1px solid #1a2840",
        borderRadius: 16, padding: 32, width: 500,
        boxShadow: "0 0 60px rgba(0,224,255,0.08)",
        fontFamily: "'Syne', sans-serif",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <div>
            <div style={{ color: "#00e0ff", fontSize: 10, letterSpacing: 3, fontFamily: "JetBrains Mono", marginBottom: 6 }}>APPROVAL WORKFLOW · {action.id}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#e8edf4" }}>{action.title}</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#3a4a5a", cursor: "pointer", fontSize: 18 }}>✕</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
          {[
            ["Vendor", action.vendor],
            ["Category", action.category],
            ["Financial Impact", fmt(action.impact)],
            ["Timeline", action.timeline],
            ["Effort", action.effort],
          ].map(([k, v]) => (
            <div key={k} style={{ background: "#0d1420", borderRadius: 8, padding: "10px 14px" }}>
              <div style={{ color: "#3a5060", fontSize: 10, letterSpacing: 2, fontFamily: "JetBrains Mono", marginBottom: 3 }}>{k.toUpperCase()}</div>
              <div style={{ color: k === "Financial Impact" ? "#06d6a0" : "#c8d4e0", fontSize: 14, fontWeight: 600 }}>{v}</div>
            </div>
          ))}
        </div>

        <div style={{ background: "#0a1020", border: "1px solid #1a3050", borderRadius: 10, padding: 16, marginBottom: 24 }}>
          <div style={{ color: "#00e0ff", fontSize: 10, letterSpacing: 2, fontFamily: "JetBrains Mono", marginBottom: 8 }}>⬡ AI RATIONALE</div>
          {loading
            ? <div style={{ color: "#2a4060", fontSize: 13, fontFamily: "JetBrains Mono" }}>Generating rationale…</div>
            : <div style={{ color: "#8aa0b8", fontSize: 13, lineHeight: 1.7 }}>{aiNote}</div>
          }
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => { onApprove(action); onClose(); }} style={{
            flex: 1, background: "linear-gradient(135deg, #06d6a022, #06d6a011)",
            color: "#06d6a0", border: "1px solid #06d6a033",
            borderRadius: 10, padding: "12px 0", fontSize: 13, fontWeight: 700,
            cursor: "pointer", fontFamily: "'Syne', sans-serif", letterSpacing: 0.5,
            transition: "all 0.2s",
          }}>✓ Approve & Execute</button>
          <button onClick={() => { onReject(action); onClose(); }} style={{
            flex: 1, background: "transparent",
            color: "#4a6070", border: "1px solid #1a2830",
            borderRadius: 10, padding: "12px 0", fontSize: 13, fontWeight: 700,
            cursor: "pointer", fontFamily: "'Syne', sans-serif",
          }}>Reject</button>
        </div>
      </div>
    </Overlay>
  );
}

function VendorModal({ vendor, onClose }) {
  const [loading, setLoading] = useState(false);
  const [playbook, setPlaybook] = useState("");

  const generatePlaybook = async () => {
    setLoading(true);
    const text = await callClaude(
      "You are a senior procurement intelligence analyst. Generate a structured cost recovery playbook. Format with numbered steps, exact dollar amounts, and negotiation tactics. Be specific, sharp, and CFO-ready.",
      `Vendor: ${vendor.name} (${vendor.category}, ${vendor.tier} tier)
Contracted: $${vendor.contracted.toLocaleString()}/mo | Actual: $${vendor.actual.toLocaleString()}/mo | Overage: $${vendor.overage.toLocaleString()}/mo
Contract expires: ${vendor.contractExpiry} | Negotiation leverage: ${vendor.leverage}
Anomalies detected: ${vendor.anomalies.join("; ")}
Contact: ${vendor.contacts[0].name} (${vendor.contacts[0].role})

Generate: root cause analysis, negotiation playbook (3-5 steps), projected recovery with timeline, and risk of inaction.`
    );
    setPlaybook(text);
    setLoading(false);
  };

  return (
    <Overlay onClose={onClose}>
      <div style={{
        background: "#080c14", border: "1px solid #1a2840",
        borderRadius: 16, padding: 32, width: 620, maxHeight: "85vh",
        overflowY: "auto", fontFamily: "'Syne', sans-serif",
        boxShadow: `0 0 60px ${RISK_COLOR[vendor.risk]}14`,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <div>
            <div style={{ color: RISK_COLOR[vendor.risk], fontSize: 10, letterSpacing: 3, fontFamily: "JetBrains Mono", marginBottom: 6 }}>{vendor.id} · {vendor.tier.toUpperCase()}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#e8edf4" }}>{vendor.name}</div>
            <div style={{ color: "#3a5060", fontSize: 13, marginTop: 2 }}>{vendor.category}</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#3a4a5a", cursor: "pointer", fontSize: 18 }}>✕</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
          {[
            ["Contracted", fmt(vendor.contracted), "#8aa0b8"],
            ["Actual Spend", fmt(vendor.actual), "#c8d4e0"],
            ["Monthly Overage", fmt(vendor.overage), vendor.overage > 0 ? RISK_COLOR[vendor.risk] : "#06d6a0"],
          ].map(([k, v, c]) => (
            <div key={k} style={{ background: "#0d1420", borderRadius: 8, padding: "12px 14px" }}>
              <div style={{ color: "#2a4050", fontSize: 10, letterSpacing: 2, fontFamily: "JetBrains Mono", marginBottom: 4 }}>{k.toUpperCase()}</div>
              <div style={{ color: c, fontSize: 18, fontWeight: 800, fontFamily: "JetBrains Mono" }}>{v}</div>
            </div>
          ))}
        </div>

        {vendor.anomalies.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ color: "#3a5060", fontSize: 10, letterSpacing: 2, fontFamily: "JetBrains Mono", marginBottom: 10 }}>DETECTED ANOMALIES</div>
            {vendor.anomalies.map((a, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "8px 12px", background: "#0d1420",
                borderLeft: `2px solid ${RISK_COLOR[vendor.risk]}`,
                borderRadius: "0 6px 6px 0", marginBottom: 6,
              }}>
                <span style={{ color: RISK_COLOR[vendor.risk], fontSize: 10 }}>▲</span>
                <span style={{ color: "#8aa0b8", fontSize: 13 }}>{a}</span>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
          <div style={{ flex: 1, background: "#0d1420", borderRadius: 8, padding: "10px 14px" }}>
            <div style={{ color: "#2a4050", fontSize: 10, letterSpacing: 2, fontFamily: "JetBrains Mono", marginBottom: 3 }}>CONTRACT EXPIRY</div>
            <div style={{ color: "#c8d4e0", fontSize: 13, fontWeight: 600 }}>{vendor.contractExpiry}</div>
          </div>
          <div style={{ flex: 1, background: "#0d1420", borderRadius: 8, padding: "10px 14px" }}>
            <div style={{ color: "#2a4050", fontSize: 10, letterSpacing: 2, fontFamily: "JetBrains Mono", marginBottom: 3 }}>LEVERAGE</div>
            <div style={{ color: vendor.leverage === "HIGH" ? "#06d6a0" : vendor.leverage === "MEDIUM" ? "#ffd166" : "#4a6070", fontSize: 13, fontWeight: 600 }}>{vendor.leverage}</div>
          </div>
          <div style={{ flex: 1, background: "#0d1420", borderRadius: 8, padding: "10px 14px" }}>
            <div style={{ color: "#2a4050", fontSize: 10, letterSpacing: 2, fontFamily: "JetBrains Mono", marginBottom: 3 }}>CONTACT</div>
            <div style={{ color: "#c8d4e0", fontSize: 13, fontWeight: 600 }}>{vendor.contacts[0].name}</div>
          </div>
        </div>

        {!playbook ? (
          <button onClick={generatePlaybook} disabled={loading} style={{
            width: "100%",
            background: loading ? "#0d1420" : "linear-gradient(135deg, #00e0ff18, #06d6a018)",
            color: loading ? "#2a4050" : "#00e0ff",
            border: `1px solid ${loading ? "#1a2840" : "#00e0ff44"}`,
            borderRadius: 10, padding: "13px 0",
            fontSize: 13, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
            fontFamily: "'Syne', sans-serif", letterSpacing: 0.5,
          }}>
            {loading ? "⬡ Generating Playbook…" : "⬡ Generate AI Recovery Playbook"}
          </button>
        ) : (
          <div style={{
            background: "#0a1018", border: "1px solid #1a3050",
            borderRadius: 10, padding: 20,
          }}>
            <div style={{ color: "#00e0ff", fontSize: 10, letterSpacing: 2, fontFamily: "JetBrains Mono", marginBottom: 12 }}>⬡ CLAUDE · RECOVERY PLAYBOOK</div>
            <div style={{ color: "#8aa8c0", fontSize: 13, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{playbook}</div>
          </div>
        )}
      </div>
    </Overlay>
  );
}

// ─── MAIN TABS ────────────────────────────────────────────────────────────────
function IntelligenceTab({ onSelectVendor }) {
  const flaggedVendors = VENDORS.filter(v => v.overage > 0);
  const totalOverage = VENDORS.reduce((a, v) => a + Math.max(0, v.overage), 0);
  const totalContracted = VENDORS.reduce((a, v) => a + v.contracted, 0);
  const totalActual = VENDORS.reduce((a, v) => a + v.actual, 0);

  return (
    <div style={{ animation: "fadeUp 0.4s ease" }}>
      {/* Hero metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 16, marginBottom: 28 }}>
        <div style={{
          background: "linear-gradient(135deg, #060e18, #0a1828)",
          border: "1px solid #1a3050",
          borderRadius: 14, padding: "24px 28px",
          position: "relative", overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", top: 0, right: 0, width: 200, height: 200,
            background: "radial-gradient(circle, #ff3b5c08 0%, transparent 70%)",
          }} />
          <div style={{ color: "#3a5060", fontSize: 10, letterSpacing: 3, fontFamily: "JetBrains Mono", marginBottom: 10 }}>TOTAL RECOVERABLE · THIS PERIOD</div>
          <div style={{ fontSize: 44, fontWeight: 800, color: "#ff3b5c", fontFamily: "JetBrains Mono", letterSpacing: -1 }}>
            ${totalOverage.toLocaleString()}
          </div>
          <div style={{ color: "#3a5060", fontSize: 12, marginTop: 6, fontFamily: "JetBrains Mono" }}>
            Across {flaggedVendors.length} anomalous vendors · {((totalOverage / totalContracted) * 100).toFixed(1)}% above contract
          </div>
        </div>
        <div style={{ background: "#060e18", border: "1px solid #1a2840", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ color: "#3a5060", fontSize: 10, letterSpacing: 3, fontFamily: "JetBrains Mono", marginBottom: 8 }}>CONTRACTED</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#8aa0b8", fontFamily: "JetBrains Mono" }}>${(totalContracted / 1000).toFixed(0)}K</div>
          <div style={{ color: "#2a3a4a", fontSize: 11, marginTop: 4 }}>Agreed baseline / mo</div>
        </div>
        <div style={{ background: "#060e18", border: "1px solid #1a2840", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ color: "#3a5060", fontSize: 10, letterSpacing: 3, fontFamily: "JetBrains Mono", marginBottom: 8 }}>ACTUAL SPEND</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#e8edf4", fontFamily: "JetBrains Mono" }}>${(totalActual / 1000).toFixed(0)}K</div>
          <div style={{ color: "#2a3a4a", fontSize: 11, marginTop: 4 }}>Real outflow this month</div>
        </div>
      </div>

      {/* Vendor table */}
      <div style={{ background: "#060e18", border: "1px solid #1a2840", borderRadius: 14, overflow: "hidden" }}>
        <div style={{ padding: "18px 24px", borderBottom: "1px solid #1a2840", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ color: "#c8d4e0", fontSize: 14, fontWeight: 700 }}>Vendor Intelligence Feed</div>
          <div style={{ color: "#3a5060", fontSize: 11, fontFamily: "JetBrains Mono" }}>{VENDORS.length} vendors · live</div>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#04080f" }}>
              {["Vendor", "Category", "Contracted", "Actual", "Overage", "Trend", "Risk", ""].map(h => (
                <th key={h} style={{
                  textAlign: "left", padding: "10px 16px",
                  color: "#2a4050", fontSize: 10, letterSpacing: 2,
                  fontWeight: 600, fontFamily: "JetBrains Mono",
                  borderBottom: "1px solid #0d1820",
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {VENDORS.sort((a, b) => b.overage - a.overage).map((v, idx) => (
              <tr key={v.id} style={{
                borderBottom: "1px solid #0d1820",
                transition: "background 0.15s",
                cursor: "pointer",
                animationDelay: `${idx * 0.05}s`,
              }}
                onMouseEnter={e => e.currentTarget.style.background = "#0a1020"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <td style={{ padding: "14px 16px" }}>
                  <div style={{ color: "#c8d4e0", fontSize: 13, fontWeight: 600 }}>{v.name}</div>
                  <div style={{ color: "#2a4050", fontSize: 11, fontFamily: "JetBrains Mono", marginTop: 1 }}>{v.id}</div>
                </td>
                <td style={{ padding: "14px 16px", color: "#5a7080", fontSize: 12 }}>{v.category}</td>
                <td style={{ padding: "14px 16px", color: "#6a8090", fontSize: 13, fontFamily: "JetBrains Mono" }}>${v.contracted.toLocaleString()}</td>
                <td style={{ padding: "14px 16px", color: "#c8d4e0", fontSize: 13, fontFamily: "JetBrains Mono", fontWeight: v.overage > 0 ? 600 : 400 }}>${v.actual.toLocaleString()}</td>
                <td style={{ padding: "14px 16px" }}>
                  <span style={{
                    color: v.overage > 0 ? RISK_COLOR[v.risk] : "#06d6a0",
                    fontSize: 13, fontFamily: "JetBrains Mono", fontWeight: 700,
                  }}>
                    {v.overage > 0 ? `+$${v.overage.toLocaleString()}` : v.overage < 0 ? fmt(v.overage) : "—"}
                  </span>
                </td>
                <td style={{ padding: "14px 16px" }}>
                  <MiniSparkline data={v.trend} color={v.overage > 0 ? RISK_COLOR[v.risk] : "#06d6a0"} />
                </td>
                <td style={{ padding: "14px 16px" }}>
                  <span style={{
                    background: RISK_COLOR[v.risk] + "18",
                    color: RISK_COLOR[v.risk],
                    border: `1px solid ${RISK_COLOR[v.risk]}33`,
                    borderRadius: 4, padding: "3px 8px",
                    fontSize: 10, fontWeight: 700, fontFamily: "JetBrains Mono", letterSpacing: 1,
                  }}>{v.risk}</span>
                </td>
                <td style={{ padding: "14px 16px" }}>
                  {v.overage > 0 && (
                    <button onClick={() => onSelectVendor(v)} style={{
                      background: "transparent",
                      color: "#00e0ff", border: "1px solid #00e0ff33",
                      borderRadius: 6, padding: "5px 12px",
                      fontSize: 11, fontWeight: 700, cursor: "pointer",
                      fontFamily: "JetBrains Mono", letterSpacing: 0.5,
                      transition: "all 0.15s",
                    }}
                      onMouseEnter={e => { e.currentTarget.style.background = "#00e0ff14"; e.currentTarget.style.borderColor = "#00e0ff66"; }}
                      onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "#00e0ff33"; }}
                    >Investigate →</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AnomaliesTab() {
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [aiSummary, setAiSummary] = useState("");

  const runScan = async () => {
    setScanning(true);
    const summary = await callClaude(
      "You are an enterprise spend anomaly detection system. Analyze these flagged transactions and produce a terse, CFO-ready anomaly report. Show the math, group by type, and give a total recovery figure.",
      `Flagged transactions this period:
${TRANSACTIONS.map(t => `${t.id} | ${t.vendor} | $${t.amount.toLocaleString()} | ${TYPE_LABEL[t.type]} | Confidence: ${t.confidence}%`).join("\n")}

Total flagged: $${TRANSACTIONS.reduce((a, t) => a + t.amount, 0).toLocaleString()}
Provide: type breakdown, root cause per cluster, total recovery opportunity, and recommended first 3 actions.`
    );
    setAiSummary(summary);
    setScanning(false);
    setScanned(true);
  };

  return (
    <div style={{ animation: "fadeUp 0.4s ease" }}>
      <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
        {[
          { label: "Duplicate Invoices", count: 2, value: 24380, color: "#ff3b5c" },
          { label: "Rate Anomalies", count: 1, value: 17200, color: "#ff8c42" },
          { label: "Overages", count: 1, value: 7100, color: "#ffd166" },
          { label: "Shadow IT", count: 1, value: 6840, color: "#c77dff" },
        ].map(m => (
          <div key={m.label} style={{
            flex: 1, background: "#060e18",
            border: `1px solid ${m.color}22`,
            borderRadius: 12, padding: "16px 18px",
          }}>
            <div style={{ color: m.color, fontSize: 10, letterSpacing: 2, fontFamily: "JetBrains Mono", marginBottom: 8 }}>{m.label.toUpperCase()}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: m.color, fontFamily: "JetBrains Mono" }}>${m.value.toLocaleString()}</div>
            <div style={{ color: "#2a4050", fontSize: 11, marginTop: 3 }}>{m.count} instance{m.count > 1 ? "s" : ""}</div>
          </div>
        ))}
      </div>

      <div style={{ background: "#060e18", border: "1px solid #1a2840", borderRadius: 14, overflow: "hidden", marginBottom: 20 }}>
        <div style={{ padding: "18px 24px", borderBottom: "1px solid #1a2840", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ color: "#c8d4e0", fontSize: 14, fontWeight: 700 }}>Flagged Transactions</div>
          <button onClick={runScan} disabled={scanning} style={{
            background: scanning ? "#0d1420" : "#00e0ff14",
            color: scanning ? "#2a4050" : "#00e0ff",
            border: `1px solid ${scanning ? "#1a2840" : "#00e0ff44"}`,
            borderRadius: 8, padding: "7px 16px",
            fontSize: 11, fontWeight: 700, cursor: scanning ? "not-allowed" : "pointer",
            fontFamily: "JetBrains Mono", letterSpacing: 0.5,
          }}>
            {scanning ? "⬡ Scanning…" : "⬡ Run AI Anomaly Scan"}
          </button>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#04080f" }}>
              {["Invoice ID", "Vendor", "Amount", "Type", "Confidence", "Root Cause"].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "10px 16px", color: "#2a4050", fontSize: 10, letterSpacing: 2, fontFamily: "JetBrains Mono", borderBottom: "1px solid #0d1820" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TRANSACTIONS.map((t, i) => (
              <tr key={t.id} style={{ borderBottom: "1px solid #0d1820", animationDelay: `${i * 0.06}s` }}>
                <td style={{ padding: "13px 16px", color: "#6a8090", fontSize: 12, fontFamily: "JetBrains Mono" }}>{t.id}</td>
                <td style={{ padding: "13px 16px", color: "#c8d4e0", fontSize: 13 }}>{t.vendor}</td>
                <td style={{ padding: "13px 16px", color: TYPE_COLOR[t.type], fontSize: 13, fontFamily: "JetBrains Mono", fontWeight: 700 }}>${t.amount.toLocaleString()}</td>
                <td style={{ padding: "13px 16px" }}>
                  <span style={{
                    background: TYPE_COLOR[t.type] + "18", color: TYPE_COLOR[t.type],
                    border: `1px solid ${TYPE_COLOR[t.type]}33`,
                    borderRadius: 4, padding: "3px 8px",
                    fontSize: 10, fontWeight: 700, fontFamily: "JetBrains Mono",
                  }}>{TYPE_LABEL[t.type]}</span>
                </td>
                <td style={{ padding: "13px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 60, height: 4, background: "#1a2840", borderRadius: 2, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${t.confidence}%`, background: t.confidence > 90 ? "#ff3b5c" : "#ffd166", borderRadius: 2 }} />
                    </div>
                    <span style={{ color: "#6a8090", fontSize: 11, fontFamily: "JetBrains Mono" }}>{t.confidence}%</span>
                  </div>
                </td>
                <td style={{ padding: "13px 16px", color: "#4a6070", fontSize: 12 }}>
                  {t.original ? `Duplicate of ${t.original}` : t.type === "RATE_ANOMALY" ? "Unauthorized rate change +24%" : t.type === "OVERAGE" ? "47 excess seats billed" : "Unauthorized dev environment"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(scanned || aiSummary) && (
        <div style={{
          background: "#060e18", border: "1px solid #00e0ff22",
          borderRadius: 14, padding: 24,
          boxShadow: "0 0 30px #00e0ff08",
        }}>
          <div style={{ color: "#00e0ff", fontSize: 10, letterSpacing: 3, fontFamily: "JetBrains Mono", marginBottom: 14 }}>⬡ CLAUDE · ANOMALY ANALYSIS REPORT</div>
          <div style={{ color: "#8aa8c0", fontSize: 13, lineHeight: 1.9, whiteSpace: "pre-wrap" }}>{aiSummary}</div>
        </div>
      )}
    </div>
  );
}

function PlaybookTab({ executed, onSelectAction }) {
  const [globalAI, setGlobalAI] = useState("");
  const [loading, setLoading] = useState(false);
  const totalImpact = PLAYBOOK_ACTIONS.reduce((a, p) => a + p.impact, 0);
  const executedImpact = executed.reduce((a, id) => {
    const act = PLAYBOOK_ACTIONS.find(p => p.id === id);
    return a + (act?.impact || 0);
  }, 0);

  const runMasterPlaybook = async () => {
    setLoading(true);
    const text = await callClaude(
      "You are a CFO's AI cost intelligence system. Generate a master cost recovery playbook with sequencing strategy, quick wins, and a 90-day financial roadmap. Be specific, quantified, and executive-ready.",
      `Actions available:
${PLAYBOOK_ACTIONS.map(p => `${p.id}: ${p.title} | ${p.vendor} | $${p.impact.toLocaleString()} | ${p.effort} effort | ${p.timeline}`).join("\n")}

Total recoverable: $${totalImpact.toLocaleString()}
Already executed: ${executed.length} actions, $${executedImpact.toLocaleString()} recovered

Generate: sequenced execution plan (quick wins first), stakeholder communication strategy, expected recovery by month, and process controls to prevent recurrence.`
    );
    setGlobalAI(text);
    setLoading(false);
  };

  return (
    <div style={{ animation: "fadeUp 0.4s ease" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 24 }}>
        <div style={{ background: "#060e18", border: "1px solid #1a2840", borderRadius: 12, padding: "18px 20px" }}>
          <div style={{ color: "#3a5060", fontSize: 10, letterSpacing: 2, fontFamily: "JetBrains Mono", marginBottom: 6 }}>TOTAL OPPORTUNITY</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#06d6a0", fontFamily: "JetBrains Mono" }}>${totalImpact.toLocaleString()}</div>
          <div style={{ color: "#2a3a4a", fontSize: 11, marginTop: 3 }}>{PLAYBOOK_ACTIONS.length} actions identified</div>
        </div>
        <div style={{ background: "#060e18", border: "1px solid #06d6a022", borderRadius: 12, padding: "18px 20px" }}>
          <div style={{ color: "#3a5060", fontSize: 10, letterSpacing: 2, fontFamily: "JetBrains Mono", marginBottom: 6 }}>RECOVERED</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#06d6a0", fontFamily: "JetBrains Mono" }}>${executedImpact.toLocaleString()}</div>
          <div style={{ color: "#2a3a4a", fontSize: 11, marginTop: 3 }}>{executed.length} actions approved</div>
        </div>
        <div style={{ background: "#060e18", border: "1px solid #1a2840", borderRadius: 12, padding: "18px 20px" }}>
          <div style={{ color: "#3a5060", fontSize: 10, letterSpacing: 2, fontFamily: "JetBrains Mono", marginBottom: 6 }}>REMAINING</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#ffd166", fontFamily: "JetBrains Mono" }}>${(totalImpact - executedImpact).toLocaleString()}</div>
          <div style={{ color: "#2a3a4a", fontSize: 11, marginTop: 3 }}>{PLAYBOOK_ACTIONS.length - executed.length} pending actions</div>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ background: "#060e18", border: "1px solid #1a2840", borderRadius: 12, padding: "16px 20px", marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ color: "#3a5060", fontSize: 10, letterSpacing: 2, fontFamily: "JetBrains Mono" }}>RECOVERY PROGRESS</span>
          <span style={{ color: "#06d6a0", fontSize: 11, fontFamily: "JetBrains Mono" }}>{totalImpact > 0 ? ((executedImpact / totalImpact) * 100).toFixed(1) : 0}%</span>
        </div>
        <div style={{ height: 6, background: "#0d1820", borderRadius: 3, overflow: "hidden" }}>
          <div style={{
            height: "100%",
            width: `${totalImpact > 0 ? (executedImpact / totalImpact) * 100 : 0}%`,
            background: "linear-gradient(90deg, #06d6a0, #00e0ff)",
            borderRadius: 3, transition: "width 0.6s ease",
          }} />
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
        {PLAYBOOK_ACTIONS.map((action, i) => {
          const isExecuted = executed.includes(action.id);
          return (
            <div key={action.id} style={{
              background: "#060e18",
              border: `1px solid ${isExecuted ? "#06d6a033" : "#1a2840"}`,
              borderRadius: 12, padding: "16px 20px",
              display: "flex", alignItems: "center", gap: 16,
              opacity: isExecuted ? 0.7 : 1,
              transition: "all 0.3s",
              animationDelay: `${i * 0.05}s`,
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 8,
                background: isExecuted ? "#06d6a018" : "#0d1828",
                border: `1px solid ${isExecuted ? "#06d6a044" : "#1a2840"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, color: isExecuted ? "#06d6a0" : "#2a4050",
                fontFamily: "JetBrains Mono", fontWeight: 700, flexShrink: 0,
              }}>
                {isExecuted ? "✓" : String(i + 1).padStart(2, "0")}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ color: isExecuted ? "#4a7060" : "#c8d4e0", fontSize: 14, fontWeight: 700, marginBottom: 3 }}>{action.title}</div>
                <div style={{ color: "#3a5060", fontSize: 12 }}>{action.vendor} · {action.timeline} · <span style={{ color: EFFORT_COLOR[action.effort] }}>{action.effort} effort</span></div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ color: isExecuted ? "#06d6a0" : "#e8edf4", fontSize: 18, fontWeight: 800, fontFamily: "JetBrains Mono" }}>
                  ${action.impact.toLocaleString()}
                </div>
                <div style={{ color: "#2a4050", fontSize: 10, fontFamily: "JetBrains Mono" }}>recovery</div>
              </div>
              {!isExecuted ? (
                <button onClick={() => onSelectAction(action)} style={{
                  background: "#06d6a014", color: "#06d6a0",
                  border: "1px solid #06d6a033",
                  borderRadius: 8, padding: "8px 16px",
                  fontSize: 12, fontWeight: 700, cursor: "pointer",
                  fontFamily: "JetBrains Mono", whiteSpace: "nowrap",
                  flexShrink: 0, transition: "all 0.15s",
                }}
                  onMouseEnter={e => e.currentTarget.style.background = "#06d6a022"}
                  onMouseLeave={e => e.currentTarget.style.background = "#06d6a014"}
                >Execute →</button>
              ) : (
                <div style={{ color: "#06d6a0", fontSize: 11, fontFamily: "JetBrains Mono", flexShrink: 0, padding: "0 8px" }}>EXECUTED</div>
              )}
            </div>
          );
        })}
      </div>

      <button onClick={runMasterPlaybook} disabled={loading} style={{
        width: "100%",
        background: loading ? "#0d1420" : "linear-gradient(135deg, #00e0ff12, #06d6a012)",
        color: loading ? "#2a4050" : "#00e0ff",
        border: `1px solid ${loading ? "#1a2840" : "#00e0ff33"}`,
        borderRadius: 12, padding: "14px 0",
        fontSize: 13, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
        fontFamily: "'Syne', sans-serif", letterSpacing: 0.5, marginBottom: 16,
      }}>
        {loading ? "⬡ Generating 90-Day Roadmap…" : "⬡ Generate Master Recovery Roadmap"}
      </button>

      {globalAI && (
        <div style={{
          background: "#060e18", border: "1px solid #00e0ff22",
          borderRadius: 14, padding: 24, boxShadow: "0 0 30px #00e0ff08",
        }}>
          <div style={{ color: "#00e0ff", fontSize: 10, letterSpacing: 3, fontFamily: "JetBrains Mono", marginBottom: 14 }}>⬡ CLAUDE · 90-DAY RECOVERY ROADMAP</div>
          <div style={{ color: "#8aa8c0", fontSize: 13, lineHeight: 1.9, whiteSpace: "pre-wrap" }}>{globalAI}</div>
        </div>
      )}
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("intelligence");
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [selectedAction, setSelectedAction] = useState(null);
  const [executed, setExecuted] = useState([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTick(n => n + 1), 1800);
    return () => clearInterval(t);
  }, []);

  const handleApprove = useCallback((action) => {
    setExecuted(prev => [...prev, action.id]);
  }, []);

  const totalRecovered = executed.reduce((a, id) => {
    const act = PLAYBOOK_ACTIONS.find(p => p.id === id);
    return a + (act?.impact || 0);
  }, 0);

  const TABS = [
    { id: "intelligence", label: "Vendor Intelligence" },
    { id: "anomalies", label: "Anomaly Scanner" },
    { id: "playbook", label: "Playbook & Actions" },
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "#05070d",
      color: "#e8edf4",
      fontFamily: "'Syne', sans-serif",
    }}>
      {/* Top bar */}
      <div style={{
        borderBottom: "1px solid #0f1a28",
        background: "#03050a",
        padding: "0 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 56, position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{
            width: 28, height: 28,
            background: "linear-gradient(135deg, #00e0ff, #06d6a0)",
            borderRadius: 6,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14, color: "#03050a",
          }}>◈</div>
          <div>
            <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: 3, color: "#c8d4e0" }}>VERIDIAN</span>
            <span style={{ color: "#2a4050", fontSize: 12, marginLeft: 10, fontFamily: "JetBrains Mono" }}>Spend Intelligence Agent</span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {totalRecovered > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#06d6a010", border: "1px solid #06d6a033", borderRadius: 8, padding: "5px 14px" }}>
              <span style={{ color: "#06d6a0", fontSize: 11, fontFamily: "JetBrains Mono" }}>✓ ${totalRecovered.toLocaleString()} recovered</span>
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <div style={{
              width: 6, height: 6, borderRadius: "50%",
              background: tick % 2 === 0 ? "#06d6a0" : "#06d6a055",
              transition: "all 0.6s",
              boxShadow: tick % 2 === 0 ? "0 0 8px #06d6a0" : "none",
            }} />
            <span style={{ color: "#2a5040", fontSize: 10, fontFamily: "JetBrains Mono", letterSpacing: 1 }}>AGENT LIVE</span>
          </div>
          <div style={{ color: "#1a3040", fontSize: 10, fontFamily: "JetBrains Mono" }}>FY2024 · JAN CYCLE</div>
        </div>
      </div>

      {/* Tab nav */}
      <div style={{
        background: "#03050a", borderBottom: "1px solid #0f1a28",
        padding: "0 32px", display: "flex", gap: 0,
      }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            background: "none", border: "none",
            borderBottom: tab === t.id ? "2px solid #00e0ff" : "2px solid transparent",
            color: tab === t.id ? "#00e0ff" : "#2a4050",
            padding: "13px 22px",
            fontSize: 12, fontWeight: 700, letterSpacing: 0.5,
            cursor: "pointer", transition: "all 0.2s",
            fontFamily: "'Syne', sans-serif",
          }}>
            {t.label}
            {t.id === "playbook" && executed.length > 0 && (
              <span style={{
                marginLeft: 8, background: "#06d6a0", color: "#03050a",
                borderRadius: 10, padding: "1px 7px", fontSize: 10, fontWeight: 800,
              }}>{executed.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "28px 32px" }}>
        {tab === "intelligence" && <IntelligenceTab onSelectVendor={setSelectedVendor} />}
        {tab === "anomalies" && <AnomaliesTab />}
        {tab === "playbook" && <PlaybookTab executed={executed} onSelectAction={setSelectedAction} />}
      </div>

      {/* Modals */}
      {selectedVendor && (
        <VendorModal vendor={selectedVendor} onClose={() => setSelectedVendor(null)} />
      )}
      {selectedAction && (
        <ApprovalModal
          action={selectedAction}
          onApprove={handleApprove}
          onReject={() => {}}
          onClose={() => setSelectedAction(null)}
        />
      )}
    </div>
  );
}
