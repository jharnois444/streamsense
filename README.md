![ytdemo](https://github.com/user-attachments/assets/7aa415ab-b21c-45c8-87dc-deb6b5576f39)
# StreamSense — AI-Powered YouTube Live Clone

A YouTube live stream clone that treats live chat as a real-time event stream — with AI-powered summarization, sentiment analysis, viral moment detection, and live analytics.

![CI](https://github.com/your-username/streamsense/actions/workflows/ci.yml/badge.svg)

---

## Quick start

```bash
cp .env.example .env
# Add your Anthropic API key to .env (optional — stream works without it)

docker compose up --build
```

Open **http://localhost:5174**

---

## Features

### Live chat as an event stream
Every chat message is an event on a WebSocket stream — same architectural pattern as Apache Kafka. The backend maintains a ring buffer of 500 messages and broadcasts to all connected clients in real time.

### AI Insights (Claude-powered)
- **Catch me up** — summarizes the last 1, 2, or 5 minutes of chat in natural language
- **Audience mood meter** — rolling sentiment score across all messages
- **Super Chat tracker** — highlights paid messages with totals

### Real-time analytics
- **Chat velocity chart** — 30-second rolling messages/sec area chart
- **Viral moment detection** — flags when message rate spikes >2.2× the rolling average, marked on the video timeline
- **Sentiment trend line** — continuous mood tracking across the chat window
- **Top commenters** — leaderboard with message counts and bar charts
- **Emoji frequency** — top 8 emojis ranked by usage

### Video player
- Simulated live playback with timeline scrubbing
- Sentiment heatmap on the progress bar (green → amber → red)
- Viral moment markers (red spikes) on the timeline
- Chat surge overlay when velocity is high
- Super Chat popup on the video frame

---

## Architecture

```
Browser (React)
    │
    │  WebSocket /ws  (real-time events)
    │  REST /api      (history, analytics, AI)
    ▼
Node/Express Backend
    │
    ├── Chat stream simulator
    │   Weighted user selection, realistic messages
    │   Sentiment scoring, emoji tracking
    │   Viral moment detection (velocity spike algorithm)
    │
    ├── WebSocket broadcaster
    │   Ring buffer: 500 messages
    │   Broadcasts: message | analytics | history
    │
    └── Claude API
        ├── /api/summarize  — natural language chat summary
        └── Sentiment batch analysis
```

### Why this impresses FAANG engineers

| Pattern | What this demonstrates |
|---|---|
| Event stream | Live chat as a pub/sub stream, same model as Kafka topics |
| Ring buffer | Bounded memory with O(1) append and sliding window analytics |
| Velocity spike detection | Streaming algorithm — compares current rate to rolling average |
| WebSocket fan-out | Stateful server push to N clients, same challenge as YouTube at scale |
| AI integration | LLM as a real-time data processor, not just a chatbot |
| Sentiment as a time series | Treating NLP output as a streaming metric |

---

## Environment

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | No | Enables AI summarization. Stream works fully without it. |
| `PORT` | No | Backend port (default 3002) |

---

## Stack

- **Frontend:** React 18, Vite, Recharts
- **Backend:** Node.js, Express, ws (WebSockets)
- **AI:** Anthropic Claude (claude-sonnet-4)
- **Infrastructure:** Docker, Docker Compose, nginx, GitHub Actions

---

## License

MIT
