import { useState, useRef, useEffect } from "react";

const TRACK = {
  title: "Rinzen & Qrion 'Rapid Eye Movement'",
  artist: "Above & Beyond",
  label: "This Never Happened",
  duration: 3847, // seconds (64 min set)
  thumbnail: null,
};

function fmt(s) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2,"0")}`;
}

function SentimentBar({ analytics }) {
  const score = analytics?.avgSentiment ?? 0.75;
  const pct = Math.round(score * 100);
  const color = score > 0.65 ? "#00c853" : score > 0.4 ? "#ffab00" : "#ff5252";

  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, fontSize:11 }}>
      <span style={{ color:"var(--muted)", fontFamily:"var(--mono)", fontSize:10 }}>VIBE</span>
      <div style={{ flex:1, height:4, background:"var(--border)", borderRadius:2, overflow:"hidden" }}>
        <div style={{ width:`${pct}%`, height:"100%", background:color, borderRadius:2, transition:"width 1s ease" }}/>
      </div>
      <span style={{ color, fontFamily:"var(--mono)", fontSize:10, fontWeight:700, minWidth:30 }}>{pct}%</span>
    </div>
  );
}

function Timeline({ analytics, currentTime, duration, onSeek }) {
  const ref = useRef(null);
  const peaks = analytics?.peakMoments ?? [];
  const pct = (currentTime / duration) * 100;

  function handleClick(e) {
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    onSeek(Math.round((x / rect.width) * duration));
  }

  return (
    <div style={{ position:"relative", height:32, cursor:"pointer" }} onClick={handleClick} ref={ref}>
      {/* Track bg */}
      <div style={{ position:"absolute", top:"50%", left:0, right:0, height:4, background:"var(--border)", borderRadius:2, transform:"translateY(-50%)" }}/>

      {/* Sentiment gradient fill */}
      <div style={{
        position:"absolute", top:"50%", left:0, width:`${pct}%`, height:4,
        background:"linear-gradient(90deg,#ff5252 0%,#ffab00 40%,#00c853 80%)",
        borderRadius:2, transform:"translateY(-50%)", transition:"width 0.5s ease",
      }}/>

      {/* Viral moment markers */}
      {peaks.map((p, i) => {
        // Approximate position: peaks don't have video timestamp, use order
        const pos = 20 + (i / Math.max(peaks.length, 1)) * 70;
        return (
          <div key={i} title="Viral moment 🔥" style={{
            position:"absolute", top:"50%", left:`${pos}%`,
            width:3, height:16, background:"#ff0000",
            transform:"translate(-50%,-50%)", borderRadius:1,
            boxShadow:"0 0 6px rgba(255,0,0,0.8)",
          }}/>
        );
      })}

      {/* Playhead */}
      <div style={{
        position:"absolute", top:"50%", left:`${pct}%`,
        width:14, height:14, borderRadius:"50%",
        background:"white", transform:"translate(-50%,-50%)",
        boxShadow:"0 1px 6px rgba(0,0,0,0.5)",
        transition:"left 0.5s ease",
      }}/>
    </div>
  );
}

export default function VideoPlayer({ analytics, messages }) {
  const [currentTime, setCurrentTime] = useState(1240); // start mid-set
  const [playing, setPlaying]   = useState(true);
  const [volume, setVolume]     = useState(80);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setCurrentTime(p => Math.min(p + 1, TRACK.duration)), 1000);
    return () => clearInterval(t);
  }, [playing]);

  // Recent superchat
  const superChats = messages.filter(m => m.isSuperChat).slice(0, 1);

  return (
    <div style={{ display:"flex", flexDirection:"column", padding:"16px 20px", gap:12, borderBottom:"1px solid var(--border)" }}>

      {/* Video frame */}
      <div style={{
        position:"relative", width:"100%", aspectRatio:"16/9", maxHeight:340,
        background:"#000", borderRadius:10, overflow:"hidden",
        border:"1px solid var(--border)",
      }}>
        {/* Simulated video — dark concert feel */}
        <div style={{
          width:"100%", height:"100%",
          background:"radial-gradient(ellipse at 30% 40%, #1a0a00 0%, #000 60%)",
          display:"flex", alignItems:"center", justifyContent:"center",
        }}>
          <div style={{ textAlign:"center", opacity:0.15 }}>
            <div style={{ fontSize:64 }}>🎧</div>
          </div>
        </div>

        {/* LIVE badge */}
        <div style={{
          position:"absolute", top:10, left:10,
          background:"var(--red)", color:"white",
          fontSize:10, fontWeight:700, padding:"3px 8px",
          borderRadius:3, letterSpacing:"0.06em",
          fontFamily:"var(--mono)",
        }}>● LIVE</div>

        {/* Viewer count overlay */}
        <div style={{
          position:"absolute", top:10, right:10,
          background:"rgba(0,0,0,0.7)", color:"white",
          fontSize:11, padding:"3px 8px", borderRadius:4,
          backdropFilter:"blur(4px)",
        }}>
          {analytics?.viewerCount ? `${(analytics.viewerCount/1000).toFixed(1)}K watching` : ""}
        </div>

        {/* Superchat popup */}
        {superChats[0] && (
          <div key={superChats[0].id} style={{
            position:"absolute", bottom:10, left:10, right:10,
            background:"linear-gradient(135deg, #1565c0, #0d47a1)",
            borderRadius:8, padding:"8px 12px",
            animation:"glow-in 300ms ease",
            border:"1px solid rgba(33,150,243,0.4)",
          }}>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.7)", marginBottom:2 }}>
              Super Chat · ${superChats[0].superChatAmount}
            </div>
            <div style={{ fontSize:12, fontWeight:600, color:"white" }}>
              {superChats[0].avatar} {superChats[0].userId}: {superChats[0].text}
            </div>
          </div>
        )}

        {/* Chat velocity indicator — top right corner heatmap */}
        {analytics?.chatVelocity > 3 && (
          <div style={{
            position:"absolute", top:10, left:"50%", transform:"translateX(-50%)",
            background:"rgba(255,0,0,0.15)", border:"1px solid rgba(255,0,0,0.4)",
            borderRadius:20, padding:"3px 10px",
            fontSize:10, color:"#ff6b6b", fontFamily:"var(--mono)", fontWeight:700,
            backdropFilter:"blur(4px)",
          }}>
            🔥 CHAT SURGE ×{analytics.chatVelocity}
          </div>
        )}
      </div>

      {/* Track info */}
      <div>
        <div style={{ fontWeight:700, fontSize:15, marginBottom:2 }}>{TRACK.title}</div>
        <div style={{ fontSize:12, color:"var(--muted)" }}>{TRACK.artist} · {TRACK.label}</div>
      </div>

      {/* Timeline */}
      <Timeline
        analytics={analytics}
        currentTime={currentTime}
        duration={TRACK.duration}
        onSeek={setCurrentTime}
      />

      {/* Time + controls row */}
      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
        <span style={{ fontFamily:"var(--mono)", fontSize:11, color:"var(--muted)", minWidth:80 }}>
          {fmt(currentTime)} / {fmt(TRACK.duration)}
        </span>
        <button onClick={() => setPlaying(p => !p)} style={{
          background:"none", border:"none", color:"var(--text)", fontSize:18,
          cursor:"pointer", padding:"0 4px",
        }}>
          {playing ? "⏸" : "▶️"}
        </button>
        <div style={{ display:"flex", alignItems:"center", gap:6, flex:1 }}>
          <span style={{ fontSize:12 }}>🔊</span>
          <input type="range" min={0} max={100} value={volume}
            onChange={e => setVolume(e.target.value)}
            style={{ flex:1, accentColor:"var(--red)", height:3 }}
          />
        </div>
        <SentimentBar analytics={analytics} />
      </div>

      {/* Viral moments legend */}
      {analytics?.peakMoments?.length > 0 && (
        <div style={{ display:"flex", alignItems:"center", gap:6, fontSize:11, color:"var(--muted)" }}>
          <span style={{ width:3, height:12, background:"var(--red)", borderRadius:1, boxShadow:"0 0 4px rgba(255,0,0,0.7)", display:"inline-block" }}/>
          <span>{analytics.peakMoments.length} viral moment{analytics.peakMoments.length !== 1 ? "s" : ""} detected on timeline</span>
        </div>
      )}
    </div>
  );
}
