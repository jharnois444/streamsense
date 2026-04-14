const { v4: uuidv4 } = require("uuid");

const MAX_MESSAGES = 500;
const messages = [];
const analytics = {
  totalMessages: 0,
  messagesPerSecond: [],   // rolling 60s
  sentimentHistory: [],    // {ts, score} per message
  peakMoments: [],         // timestamps where velocity spiked
  topCommenters: {},
  emojiFrequency: {},
  avgSentiment: 0,
  viewerCount: 47320,
  chatVelocity: 0,         // msgs in last 5s
};

// Rolling window tracking
let windowCount = 0;
setInterval(() => {
  const mps = windowCount;
  analytics.messagesPerSecond.push({ ts: Date.now(), count: mps });
  if (analytics.messagesPerSecond.length > 60) analytics.messagesPerSecond.shift();

  // Detect viral moments — velocity spike > 2x rolling avg
  const avg = analytics.messagesPerSecond.slice(-10).reduce((s, x) => s + x.count, 0) / 10;
  if (mps > avg * 2.2 && mps > 4) {
    analytics.peakMoments.push({ ts: Date.now(), intensity: mps });
    if (analytics.peakMoments.length > 20) analytics.peakMoments.shift();
  }

  windowCount = 0;
}, 1000);

// 5s velocity window
setInterval(() => {
  const since = Date.now() - 5000;
  analytics.chatVelocity = messages.filter(m => new Date(m.timestamp).getTime() > since).length;
  // Slowly drift viewer count
  analytics.viewerCount += Math.floor((Math.random() - 0.48) * 120);
  analytics.viewerCount = Math.max(40000, analytics.viewerCount);
}, 5000);

// Realistic commenters with consistent usernames and styles
const USERS = [
  { name: "MusicLover92",    avatar: "🎵", bias: "positive", freq: 0.12 },
  { name: "AboveAndBeyondFan", avatar: "🚀", bias: "positive", freq: 0.10 },
  { name: "Starlight13760",  avatar: "⭐", bias: "positive", freq: 0.09 },
  { name: "Marta_kb1ck",     avatar: "🎹", bias: "positive", freq: 0.08 },
  { name: "FinnDeacon",      avatar: "🎧", bias: "neutral",  freq: 0.08 },
  { name: "throopy",         avatar: "🌊", bias: "positive", freq: 0.07 },
  { name: "IceSick90",       avatar: "❄️",  bias: "neutral",  freq: 0.07 },
  { name: "toop_star71",     avatar: "💫", bias: "positive", freq: 0.06 },
  { name: "SveaSigurdsson",  avatar: "🇸🇪", bias: "positive", freq: 0.06 },
  { name: "Luca_M11",        avatar: "🎶", bias: "positive", freq: 0.06 },
  { name: "shashankbj3804",  avatar: "🙌", bias: "positive", freq: 0.05 },
  { name: "VioletMusic_L",   avatar: "💜", bias: "positive", freq: 0.05 },
  { name: "wendylittle9452", avatar: "💚", bias: "neutral",  freq: 0.05 },
  { name: "LarryQuezada1",   avatar: "🎤", bias: "positive", freq: 0.04 },
  { name: "DJSkeptic101",    avatar: "🤔", bias: "negative", freq: 0.02 },
];

const MESSAGES_BY_BIAS = {
  positive: [
    "this is INCREDIBLE 🔥🔥🔥",
    "best drop of the night omg",
    "I've been waiting for this track all set!!",
    "the production on this is insane",
    "TUNEEE 💪🔥🎹❤️",
    "crying at how good this is",
    "above and beyond never miss 🚀",
    "this melody hits different at 2am",
    "let's goooo everyone!!",
    "chills every single time",
    "the bass on this 😭❤️",
    "group therapy in full effect",
    "hello dear fam 😊🎵👋",
    "this is why I'm here",
    "top of the world right now 🌍",
    "musical perfection honestly",
    "how we feeling my little bbys??",
    "svea hello!! 💜",
    "been listening to this for years still hits",
    "the crowd energy is unreal rn",
    "ello my duckies 🦆",
    "first time catching a live set and WOW",
    "brown noise alerts going off lmao",
    "Hi @ everyone xxxx",
    "let's go!! 🎉",
  ],
  neutral: [
    "what's the name of this track?",
    "anyone know the BPM on this?",
    "watching from Tokyo 🇯🇵",
    "how long has the set been going?",
    "what label is this on?",
    "is this the full set or edited?",
    "watching with my dog lol",
    "just tuned in, what did I miss?",
    "the visuals are so sick",
    "sound quality is great tonight",
  ],
  negative: [
    "the mix sounds a bit off tonight tbh",
    "preferred the older sound",
    "audio is clipping a bit?",
  ],
};

function pickUser() {
  const r = Math.random();
  let cumulative = 0;
  for (const user of USERS) {
    cumulative += user.freq;
    if (r < cumulative) return user;
  }
  return USERS[0];
}

function pickMessage(bias) {
  const pool = MESSAGES_BY_BIAS[bias];
  return pool[Math.floor(Math.random() * pool.length)];
}

// Rough client-side sentiment scoring (server will do real AI on batches)
function quickSentiment(text, bias) {
  if (bias === "positive") return 0.6 + Math.random() * 0.4;
  if (bias === "negative") return Math.random() * 0.35;
  return 0.35 + Math.random() * 0.3;
}

let broadcastFn = null;

function startChatStream(onMessage) {
  broadcastFn = onMessage;

  function emit() {
    const user = pickUser();
    const text = pickMessage(user.bias);
    const sentiment = quickSentiment(text, user.bias);

    const message = {
      id: uuidv4(),
      userId: user.name,
      avatar: user.avatar,
      text,
      timestamp: new Date().toISOString(),
      sentiment,           // 0=negative 1=positive
      isSuperChat: Math.random() < 0.03,
      superChatAmount: Math.random() < 0.03 ? [5, 10, 20, 50][Math.floor(Math.random() * 4)] : null,
      isMember: Math.random() < 0.15,
    };

    // Update analytics
    messages.push(message);
    if (messages.length > MAX_MESSAGES) messages.shift();
    analytics.totalMessages++;
    windowCount++;

    // Track top commenters
    analytics.topCommenters[user.name] = (analytics.topCommenters[user.name] || 0) + 1;

    // Track emojis
    const emojis = text.match(/\p{Emoji}/gu) || [];
    for (const e of emojis) {
      analytics.emojiFrequency[e] = (analytics.emojiFrequency[e] || 0) + 1;
    }

    // Rolling sentiment
    analytics.sentimentHistory.push({ ts: Date.now(), score: sentiment });
    if (analytics.sentimentHistory.length > 200) analytics.sentimentHistory.shift();
    analytics.avgSentiment = parseFloat(
      (analytics.sentimentHistory.reduce((s, x) => s + x.score, 0) / analytics.sentimentHistory.length).toFixed(3)
    );

    if (broadcastFn) broadcastFn(message);

    // Variable rate: faster bursts, slower lulls
    const delay = Math.floor(Math.random() * 1200) + 300;
    setTimeout(emit, delay);
  }

  emit();
  console.log("[Stream] Chat stream started");
}

function getRecentMessages(limit = 100) {
  return messages.slice(-limit);
}

function getAnalytics() {
  const topCommenters = Object.entries(analytics.topCommenters)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  const topEmojis = Object.entries(analytics.emojiFrequency)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([emoji, count]) => ({ emoji, count }));

  return {
    totalMessages: analytics.totalMessages,
    messagesPerSecond: analytics.messagesPerSecond.slice(-30),
    sentimentHistory: analytics.sentimentHistory.slice(-60),
    peakMoments: analytics.peakMoments,
    topCommenters,
    topEmojis,
    avgSentiment: analytics.avgSentiment,
    viewerCount: analytics.viewerCount,
    chatVelocity: analytics.chatVelocity,
  };
}

module.exports = { startChatStream, getRecentMessages, getAnalytics };
