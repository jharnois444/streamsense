function fmt(n) {
  if (!n) return "—";
  if (n >= 1000000) return (n/1000000).toFixed(1)+"M";
  if (n >= 1000) return (n/1000).toFixed(1)+"K";
  return String(n);
}

export default function TopBar({ status, viewerCount }) {
  const connected = status === "connected";
  return (
    <div style={{
      display:"flex", alignItems:"center", justifyContent:"space-between",
      padding:"0 20px", height:52, background:"var(--surface)",
      borderBottom:"1px solid var(--border)", flexShrink:0, zIndex:10,
    }}>
      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
        <svg width="28" height="20" viewBox="0 0 28 20">
          <rect width="28" height="20" rx="4" fill="#ff0000"/>
          <polygon points="11,5 22,10 11,15" fill="white"/>
        </svg>
        <span style={{ fontWeight:700, fontSize:16, letterSpacing:"-0.02em" }}>StreamSense</span>
        <span style={{ fontSize:10, color:"var(--muted)", background:"var(--card)", padding:"2px 6px", borderRadius:3, fontFamily:"var(--mono)" }}>
          AI-POWERED LIVE
        </span>
      </div>

      <div style={{ display:"flex", alignItems:"center", gap:16 }}>
        {viewerCount && (
          <div style={{ display:"flex", alignItems:"center", gap:5, fontSize:12, color:"var(--muted)" }}>
            <span style={{ width:6, height:6, borderRadius:"50%", background:"var(--red)", display:"inline-block", animation:"pulse-live 1.5s infinite" }}/>
            <span style={{ fontWeight:600, color:"var(--text)" }}>{fmt(viewerCount)}</span>
            <span>watching</span>
          </div>
        )}
        <div style={{
          display:"flex", alignItems:"center", gap:5,
          padding:"4px 10px", borderRadius:20,
          background: connected ? "rgba(0,200,83,0.1)" : "rgba(255,171,0,0.1)",
          border: `1px solid ${connected ? "rgba(0,200,83,0.3)" : "rgba(255,171,0,0.3)"}`,
        }}>
          <span style={{ width:6, height:6, borderRadius:"50%", background: connected ? "var(--green)" : "var(--amber)", animation:"pulse-live 1.8s infinite" }}/>
          <span style={{ fontSize:10, fontFamily:"var(--mono)", fontWeight:700, color: connected ? "var(--green)" : "var(--amber)", letterSpacing:"0.06em" }}>
            {status.toUpperCase()}
          </span>
        </div>
      </div>
    </div>
  );
}
