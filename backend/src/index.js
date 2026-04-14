const express = require("express");
const cors = require("cors");
const http = require("http");
const { WebSocketServer } = require("ws");
const { startChatStream, getRecentMessages, getAnalytics } = require("./stream");
const { summarizeChat, analyzeSentimentBatch } = require("./ai");

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors({ origin: "*" }));
app.use(express.json());

app.get("/health", (_, res) => res.json({ status: "ok" }));

app.get("/api/messages", (req, res) => {
  const { limit = 100 } = req.query;
  res.json(getRecentMessages(parseInt(limit)));
});

app.get("/api/analytics", (_, res) => res.json(getAnalytics()));

app.post("/api/summarize", async (req, res) => {
  const { windowSeconds = 120 } = req.body;
  try {
    const messages = getRecentMessages(200).filter(m => {
      return Date.now() - new Date(m.timestamp).getTime() < windowSeconds * 1000;
    });
    const summary = await summarizeChat(messages, windowSeconds);
    res.json({ summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });
const clients = new Set();

wss.on("connection", (ws) => {
  clients.add(ws);
  // Send recent history on connect
  const history = getRecentMessages(80);
  ws.send(JSON.stringify({ type: "history", messages: history }));
  ws.send(JSON.stringify({ type: "analytics", data: getAnalytics() }));

  ws.on("close", () => clients.delete(ws));
  ws.on("error", () => clients.delete(ws));
});

function broadcast(type, payload) {
  const msg = JSON.stringify({ type, ...payload });
  for (const client of clients) {
    if (client.readyState === 1) client.send(msg);
  }
}

// Broadcast analytics every 1.5s
setInterval(() => {
  broadcast("analytics", { data: getAnalytics() });
}, 1500);

startChatStream(async (message) => {
  // Broadcast raw message immediately
  broadcast("message", { message });
});

server.listen(PORT, () => {
  console.log(`[Server] http://0.0.0.0:${PORT}`);
});
