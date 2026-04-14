import { useState } from "react";
import { useLiveStream } from "./hooks/useLiveStream";
import TopBar from "./components/TopBar";
import VideoPlayer from "./components/VideoPlayer";
import LiveChat from "./components/LiveChat";
import AnalyticsPanel from "./components/AnalyticsPanel";
import AISidebar from "./components/AISidebar";

export default function App() {
  const { messages, analytics, status } = useLiveStream();
  const [activeTab, setActiveTab] = useState("chat"); // chat | analytics | ai

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100vh", overflow:"hidden", background:"var(--bg)" }}>
      <TopBar status={status} viewerCount={analytics?.viewerCount} />

      <div style={{ display:"flex", flex:1, overflow:"hidden" }}>
        {/* Left: Video + info */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", minWidth:0 }}>
          <VideoPlayer analytics={analytics} messages={messages} />
        </div>

        {/* Right: Chat / Analytics / AI panel */}
        <div style={{
          width: 380,
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          borderLeft: "1px solid var(--border)",
          background: "var(--surface)",
          overflow: "hidden",
        }}>
          {/* Tab bar */}
          <div style={{ display:"flex", borderBottom:"1px solid var(--border)", flexShrink:0 }}>
            {[
              { id:"chat",      label:"Live Chat" },
              { id:"analytics", label:"Analytics" },
              { id:"ai",        label:"✦ AI Insights" },
            ].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                flex:1, padding:"10px 0", border:"none", background:"transparent",
                color: activeTab === tab.id ? "var(--text)" : "var(--muted)",
                fontSize: 12, fontWeight: activeTab === tab.id ? 600 : 400,
                fontFamily: "var(--font)", cursor:"pointer",
                borderBottom: activeTab === tab.id ? "2px solid var(--red)" : "2px solid transparent",
                transition: "all var(--trans)",
              }}>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Panel content */}
          <div style={{ flex:1, overflow:"hidden", display:"flex", flexDirection:"column" }}>
            {activeTab === "chat"      && <LiveChat messages={messages} status={status} />}
            {activeTab === "analytics" && <AnalyticsPanel analytics={analytics} />}
            {activeTab === "ai"        && <AISidebar messages={messages} analytics={analytics} />}
          </div>
        </div>
      </div>
    </div>
  );
}
