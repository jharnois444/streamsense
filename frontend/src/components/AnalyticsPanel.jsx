import { AreaChart, Area, ResponsiveContainer, Tooltip, LineChart, Line } from "recharts";

function Section({ title, children }) {
  return (
    <div style={{ padding:"12px 14px", borderBottom:"1px solid var(--border)" }}>
      <div style={{ fontSize:10, fontFamily:"var(--mono)", color:"var(--muted)", textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:10 }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function StatPill({ label, value, color }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:2, padding:"8px 10px", background:"var(--card)", borderRadius:8, flex:1 }}>
      <span style={{ fontSize:9, fontFamily:"var(--mono)", color:"var(--muted)", textTransform:"uppercase", letterSpacing:"0.05em" }}>{label}</span>
      <span style={{ fontSize:18, fontWeight:700, color: color || "var(--text)", fontVariantNumeric:"tabular-nums" }}>{value ?? "—"}</span>
    </div>
  );
}

export default function AnalyticsPanel({ analytics }) {
  if (!analytics) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", flex:1, color:"var(--muted)", fontSize:12 }}>
      Collecting data…
    </div>
  );

  const mps = analytics.messagesPerSecond ?? [];
  const sentHist = (analytics.sentimentHistory ?? []).map((s, i) => ({ i, score: Math.round(s.score * 100) }));
  const topEmojis = analytics.topEmojis ?? [];
  const topCommenters = analytics.topCommenters ?? [];
  const latest = mps[mps.length - 1]?.count ?? 0;
  const peak = Math.max(...mps.map(m => m.count), 1);
  const sentiment = Math.round((analytics.avgSentiment ?? 0.5) * 100);
  const sentColor = sentiment > 65 ? "#00c853" : sentiment > 40 ? "#ffab00" : "#ff5252";

  return (
    <div style={{ flex:1, overflow:"auto" }}>

      {/* Stats row */}
      <Section title="Stream stats">
        <div style={{ display:"flex", gap:6 }}>
          <StatPill label="Msgs/s now" value={latest} color="#ff0000" />
          <StatPill label="Total msgs" value={analytics.totalMessages > 999 ? (analytics.totalMessages/1000).toFixed(1)+"K" : analytics.totalMessages} />
          <StatPill label="Sentiment" value={`${sentiment}%`} color={sentColor} />
        </div>
      </Section>

      {/* Chat velocity chart */}
      <Section title="Chat velocity (30s)">
        <div style={{ height:70 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={mps.slice(-30).map((m,i) => ({ i, count: m.count }))}>
              <defs>
                <linearGradient id="vg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff0000" stopOpacity={0.3}/>
                  <stop offset="100%" stopColor="#ff0000" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Tooltip formatter={v => [`${v} msg/s`]} contentStyle={{ background:"var(--card)", border:"1px solid var(--border)", fontSize:10, borderRadius:4 }} />
              <Area type="monotone" dataKey="count" stroke="#ff0000" strokeWidth={1.5} fill="url(#vg)" dot={false} isAnimationActive={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:4 }}>
          <span style={{ fontSize:9, fontFamily:"var(--mono)", color:"var(--muted)" }}>30s window</span>
          <span style={{ fontSize:9, fontFamily:"var(--mono)", color:"var(--muted)" }}>peak: {peak} msg/s</span>
        </div>
      </Section>

      {/* Sentiment trend */}
      <Section title="Audience sentiment trend">
        <div style={{ height:60 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sentHist.slice(-50)}>
              <Tooltip formatter={v => [`${v}% positive`]} contentStyle={{ background:"var(--card)", border:"1px solid var(--border)", fontSize:10, borderRadius:4 }} />
              <Line type="monotone" dataKey="score" stroke={sentColor} strokeWidth={1.5} dot={false} isAnimationActive={false}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Section>

      {/* Top commenters */}
      <Section title="Top commenters">
        {topCommenters.map((c, i) => (
          <div key={c.name} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
            <span style={{ fontFamily:"var(--mono)", fontSize:10, color:"var(--muted)", minWidth:12 }}>{i+1}</span>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:2 }}>
                <span style={{ fontSize:11, fontWeight:500 }}>{c.name}</span>
                <span style={{ fontSize:10, fontFamily:"var(--mono)", color:"var(--muted)" }}>{c.count}</span>
              </div>
              <div style={{ height:2, background:"var(--border)", borderRadius:1 }}>
                <div style={{ height:"100%", width:`${Math.round((c.count / (topCommenters[0]?.count || 1)) * 100)}%`, background:"var(--red)", borderRadius:1 }}/>
              </div>
            </div>
          </div>
        ))}
      </Section>

      {/* Emoji frequency */}
      <Section title="Top emojis">
        <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
          {topEmojis.map(e => (
            <div key={e.emoji} style={{ display:"flex", alignItems:"center", gap:4, background:"var(--card)", padding:"4px 8px", borderRadius:20, border:"1px solid var(--border)" }}>
              <span style={{ fontSize:14 }}>{e.emoji}</span>
              <span style={{ fontSize:10, fontFamily:"var(--mono)", color:"var(--muted)" }}>{e.count}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* Viral moments */}
      {analytics.peakMoments?.length > 0 && (
        <Section title="Viral moments">
          {analytics.peakMoments.slice(-5).reverse().map((p, i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5, fontSize:11 }}>
              <span style={{ color:"var(--red)" }}>🔥</span>
              <span style={{ color:"var(--muted)", fontFamily:"var(--mono)", fontSize:10 }}>
                {new Date(p.ts).toLocaleTimeString()}
              </span>
              <span style={{ color:"var(--text)" }}>×{p.intensity} msg/s burst</span>
            </div>
          ))}
        </Section>
      )}
    </div>
  );
}
