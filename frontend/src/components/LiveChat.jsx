import { useState, useRef, useEffect } from "react";

function sentimentColor(score) {
  if (score > 0.7) return "rgba(0,200,83,0.15)";
  if (score < 0.3) return "rgba(255,82,82,0.15)";
  return "transparent";
}

function sentimentDot(score) {
  if (score > 0.7) return "#00c853";
  if (score < 0.3) return "#ff5252";
  return "#ffab00";
}

function ChatMessage({ msg }) {
  const isSuperChat = msg.isSuperChat;

  if (isSuperChat) {
    return (
      <div style={{
        margin:"6px 12px", padding:"10px 12px",
        background:"linear-gradient(135deg,#1565c0,#0d47a1)",
        borderRadius:8, border:"1px solid rgba(33,150,243,0.3)",
        animation:"slide-up 200ms ease",
      }}>
        <div style={{ fontSize:10, color:"rgba(255,255,255,0.6)", marginBottom:3, fontFamily:"var(--mono)" }}>
          💙 Super Chat · ${msg.superChatAmount}
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
          <span style={{ fontSize:16 }}>{msg.avatar}</span>
          <span style={{ fontWeight:700, fontSize:12, color:"white" }}>{msg.userId}</span>
        </div>
        <div style={{ fontSize:13, color:"white", marginTop:4 }}>{msg.text}</div>
      </div>
    );
  }

  return (
    <div style={{
      display:"flex", alignItems:"flex-start", gap:8,
      padding:"5px 12px",
      background: sentimentColor(msg.sentiment),
      animation:"slide-up 180ms ease",
      borderLeft: msg.isMember ? "2px solid #00c853" : "2px solid transparent",
    }}>
      <span style={{ fontSize:14, flexShrink:0, lineHeight:1.4 }}>{msg.avatar}</span>
      <div style={{ minWidth:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:5, marginBottom:1 }}>
          {msg.isMember && (
            <span style={{ fontSize:9, background:"rgba(0,200,83,0.15)", color:"#00c853", padding:"1px 4px", borderRadius:3, fontWeight:600, fontFamily:"var(--mono)" }}>
              MEMBER
            </span>
          )}
          <span style={{ fontWeight:600, fontSize:12, color: msg.isMember ? "#00c853" : "var(--text)" }}>
            {msg.userId}
          </span>
          <span style={{
            width:5, height:5, borderRadius:"50%",
            background: sentimentDot(msg.sentiment),
            flexShrink:0, opacity:0.7,
          }}/>
        </div>
        <span style={{ fontSize:13, color:"var(--text)", lineHeight:1.4, wordBreak:"break-word" }}>
          {msg.text}
        </span>
      </div>
    </div>
  );
}

export default function LiveChat({ messages, status }) {
  const [paused, setPaused] = useState(false);
  const [frozen, setFrozen] = useState([]);
  const feedRef = useRef(null);

  useEffect(() => {
    const el = feedRef.current;
    if (!el) return;
    const onScroll = () => {
      const atTop = el.scrollTop < 30;
      if (!atTop && !paused) setPaused(true);
      if (atTop && paused) { setPaused(false); setFrozen([]); }
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [paused]);

  useEffect(() => { if (paused) setFrozen(messages); }, [messages, paused]);

  const display = paused ? frozen : messages;

  return (
    <div style={{ display:"flex", flexDirection:"column", flex:1, overflow:"hidden" }}>
      {/* Header */}
      <div style={{ padding:"8px 12px", borderBottom:"1px solid var(--border)", display:"flex", justifyContent:"space-between", alignItems:"center", flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
          <span style={{ width:6, height:6, borderRadius:"50%", background:"var(--red)", animation:"pulse-live 1.5s infinite" }}/>
          <span style={{ fontSize:12, fontWeight:600 }}>Live chat</span>
          <span style={{ fontSize:10, color:"var(--muted)", fontFamily:"var(--mono)" }}>
            {messages.length} msgs
          </span>
        </div>
        <div style={{ display:"flex", gap:8, fontSize:10, color:"var(--muted)" }}>
          <span>🟢 positive</span>
          <span>🟡 neutral</span>
          <span>🔴 negative</span>
        </div>
      </div>

      {/* Pause banner */}
      {paused && (
        <div style={{
          padding:"6px 12px", background:"rgba(255,171,0,0.08)",
          borderBottom:"1px solid rgba(255,171,0,0.2)",
          display:"flex", justifyContent:"space-between", alignItems:"center",
          flexShrink:0,
        }}>
          <span style={{ fontSize:11, color:"var(--amber)", fontFamily:"var(--mono)" }}>⏸ Paused</span>
          <button onClick={() => { setPaused(false); setFrozen([]); feedRef.current.scrollTop = 0; }}
            style={{ fontSize:10, color:"var(--amber)", background:"rgba(255,171,0,0.1)", border:"1px solid rgba(255,171,0,0.3)", padding:"2px 8px", borderRadius:4, cursor:"pointer" }}>
            Resume ↑
          </button>
        </div>
      )}

      {/* Messages */}
      <div ref={feedRef} style={{ flex:1, overflow:"auto", paddingTop:4, paddingBottom:4 }}>
        {display.map(msg => <ChatMessage key={msg.id} msg={msg} />)}
        {!display.length && (
          <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"100%", color:"var(--muted)", fontSize:12 }}>
            Connecting to live chat…
          </div>
        )}
      </div>

      {/* Compose bar */}
      <div style={{ padding:"8px 12px", borderTop:"1px solid var(--border)", flexShrink:0 }}>
        <div style={{
          display:"flex", alignItems:"center", gap:8,
          background:"var(--card)", borderRadius:20, padding:"6px 14px",
          border:"1px solid var(--border2)",
        }}>
          <span style={{ fontSize:12, color:"var(--muted)" }}>💬</span>
          <span style={{ fontSize:12, color:"var(--faint)", flex:1 }}>Chat here as a viewer…</span>
          <button style={{ fontSize:10, color:"var(--red)", background:"none", border:"none", cursor:"pointer", fontWeight:600 }}>
            SEND
          </button>
        </div>
      </div>
    </div>
  );
}
