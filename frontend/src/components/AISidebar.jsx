import { useState } from "react";

function SentimentMeter({ value }) {
  const pct = Math.round((value ?? 0.5) * 100);
  const color = pct > 65 ? "#00c853" : pct > 40 ? "#ffab00" : "#ff5252";
  const label = pct > 65 ? "Positive 🙌" : pct > 40 ? "Mixed 🤔" : "Negative 😤";
  return (
    <div style={{ background:"var(--card)", borderRadius:10, padding:"14px", border:"1px solid var(--border)" }}>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
        <span style={{ fontSize:11, fontWeight:600 }}>Audience Mood</span>
        <span style={{ fontSize:11, color, fontWeight:700 }}>{label}</span>
      </div>
      <div style={{ height:8, background:"var(--border)", borderRadius:4, overflow:"hidden" }}>
        <div style={{ width:`${pct}%`, height:"100%", background:`linear-gradient(90deg, #ff5252, #ffab00, #00c853)`, borderRadius:4, transition:"width 1s ease" }}/>
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", marginTop:6 }}>
        <span style={{ fontSize:9, color:"var(--muted)", fontFamily:"var(--mono)" }}>😤 Negative</span>
        <span style={{ fontSize:12, fontWeight:700, color }}>{pct}%</span>
        <span style={{ fontSize:9, color:"var(--muted)", fontFamily:"var(--mono)" }}>Positive 🙌</span>
      </div>
    </div>
  );
}

function InsightCard({ icon, title, value, sub, color }) {
  return (
    <div style={{ background:"var(--card)", borderRadius:10, padding:"12px 14px", border:"1px solid var(--border)", flex:1 }}>
      <div style={{ fontSize:18, marginBottom:4 }}>{icon}</div>
      <div style={{ fontSize:10, color:"var(--muted)", marginBottom:2, fontFamily:"var(--mono)", textTransform:"uppercase", letterSpacing:"0.05em" }}>{title}</div>
      <div style={{ fontSize:18, fontWeight:700, color: color || "var(--text)" }}>{value}</div>
      {sub && <div style={{ fontSize:10, color:"var(--muted)", marginTop:2 }}>{sub}</div>}
    </div>
  );
}

export default function AISidebar({ messages, analytics }) {
  const [summary, setSummary]     = useState(null);
  const [loading, setLoading]     = useState(false);
  const [window, setWindow]       = useState(120);
  const [error, setError]         = useState(null);
  const [highlight, setHighlight] = useState(null);

  async function fetchSummary() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ windowSeconds: window }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setSummary(data.summary);

      // Auto-detect highlight phrase
      const first = data.summary.split(".")[0];
      setHighlight(first.length > 20 ? first : null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const superChats = messages.filter(m => m.isSuperChat);
  const totalSuperValue = superChats.reduce((s, m) => s + (m.superChatAmount || 0), 0);
  const velocity = analytics?.chatVelocity ?? 0;
  const peaks = analytics?.peakMoments?.length ?? 0;
  const topUser = analytics?.topCommenters?.[0];

  return (
    <div style={{ flex:1, overflow:"auto", padding:"14px 14px", display:"flex", flexDirection:"column", gap:12 }}>

      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
        <div style={{ width:28, height:28, borderRadius:8, background:"linear-gradient(135deg,#7c3aed,#2563eb)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>✦</div>
        <div>
          <div style={{ fontWeight:700, fontSize:13 }}>AI Insights</div>
          <div style={{ fontSize:10, color:"var(--muted)" }}>Powered by Claude</div>
        </div>
      </div>

      {/* Sentiment meter */}
      <SentimentMeter value={analytics?.avgSentiment} />

      {/* Quick stats */}
      <div style={{ display:"flex", gap:8 }}>
        <InsightCard icon="🔥" title="Chat surge" value={`×${velocity}`} sub="msgs in 5s" color={velocity > 5 ? "#ff5252" : "var(--text)"} />
        <InsightCard icon="⚡" title="Viral moments" value={peaks} sub="detected" color={peaks > 0 ? "#ffab00" : "var(--text)"} />
      </div>
      <div style={{ display:"flex", gap:8 }}>
        <InsightCard icon="💙" title="Super chats" value={superChats.length} sub={`$${totalSuperValue} total`} color="#2196f3" />
        <InsightCard icon="👑" title="Top fan" value={topUser?.name?.slice(0,12) || "—"} sub={topUser ? `${topUser.count} msgs` : ""} color="#ffab00" />
      </div>

      {/* AI Summarize */}
      <div style={{ background:"var(--card)", borderRadius:10, border:"1px solid var(--border)", overflow:"hidden" }}>
        <div style={{ padding:"12px 14px", borderBottom:"1px solid var(--border)" }}>
          <div style={{ fontWeight:600, fontSize:12, marginBottom:8 }}>Catch me up ✦</div>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
            <span style={{ fontSize:11, color:"var(--muted)" }}>Last</span>
            {[60, 120, 300].map(s => (
              <button key={s} onClick={() => setWindow(s)} style={{
                padding:"3px 10px", borderRadius:20, border:"1px solid",
                borderColor: window === s ? "rgba(124,58,237,0.5)" : "var(--border)",
                background: window === s ? "rgba(124,58,237,0.15)" : "transparent",
                color: window === s ? "#a78bfa" : "var(--muted)",
                fontSize:11, cursor:"pointer", fontFamily:"var(--mono)",
              }}>
                {s === 60 ? "1m" : s === 120 ? "2m" : "5m"}
              </button>
            ))}
          </div>
          <button onClick={fetchSummary} disabled={loading} style={{
            width:"100%", padding:"8px", borderRadius:8,
            background: loading ? "rgba(124,58,237,0.1)" : "linear-gradient(135deg,#7c3aed,#2563eb)",
            border: loading ? "1px solid rgba(124,58,237,0.3)" : "none",
            color:"white", fontSize:12, fontWeight:600, cursor: loading ? "default" : "pointer",
            fontFamily:"var(--font)",
          }}>
            {loading ? "✦ Summarizing…" : "✦ Summarize Chat"}
          </button>
        </div>

        {error && (
          <div style={{ padding:"12px 14px", fontSize:12, color:"#ff5252" }}>
            ⚠ {error.includes("API") ? "Add ANTHROPIC_API_KEY to .env to enable AI features" : error}
          </div>
        )}

        {summary && !error && (
          <div style={{ padding:"14px" }}>
            {highlight && (
              <div style={{ fontWeight:600, fontSize:12, color:"#a78bfa", marginBottom:6, lineHeight:1.4 }}>
                {highlight}.
              </div>
            )}
            <div style={{ fontSize:12, color:"var(--muted)", lineHeight:1.6 }}>
              {highlight ? summary.replace(highlight + ".", "").trim() : summary}
            </div>
            <div style={{ marginTop:10, display:"flex", alignItems:"center", gap:5 }}>
              <div style={{ width:14, height:14, borderRadius:4, background:"linear-gradient(135deg,#7c3aed,#2563eb)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:8 }}>✦</div>
              <span style={{ fontSize:9, color:"var(--muted)", fontFamily:"var(--mono)" }}>Generated by Claude</span>
            </div>
          </div>
        )}
      </div>

      {/* Recent superchats */}
      {superChats.length > 0 && (
        <div>
          <div style={{ fontSize:10, fontFamily:"var(--mono)", color:"var(--muted)", textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:8 }}>Recent Super Chats</div>
          {superChats.slice(0, 4).map(m => (
            <div key={m.id} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6, padding:"8px 10px", background:"rgba(33,150,243,0.08)", borderRadius:8, border:"1px solid rgba(33,150,243,0.2)" }}>
              <span>{m.avatar}</span>
              <div style={{ minWidth:0, flex:1 }}>
                <div style={{ fontSize:11, fontWeight:600 }}>{m.userId}</div>
                <div style={{ fontSize:11, color:"var(--muted)", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{m.text}</div>
              </div>
              <span style={{ fontSize:12, fontWeight:700, color:"#2196f3", flexShrink:0 }}>${m.superChatAmount}</span>
            </div>
          ))}
        </div>
      )}

      {/* No API key hint */}
      {!process.env.ANTHROPIC_API_KEY && (
        <div style={{ fontSize:11, color:"var(--muted)", textAlign:"center", padding:"8px", background:"var(--card)", borderRadius:8, border:"1px dashed var(--border)" }}>
          Add <code style={{ fontFamily:"var(--mono)", color:"#a78bfa" }}>ANTHROPIC_API_KEY</code> to <code style={{ fontFamily:"var(--mono)", color:"#a78bfa" }}>.env</code> to unlock AI summarization
        </div>
      )}
    </div>
  );
}
