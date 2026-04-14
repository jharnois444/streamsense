const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function summarizeChat(messages, windowSeconds) {
  if (!messages.length) return "No messages in this window yet.";

  const chatText = messages
    .map(m => `${m.userId}: ${m.text}`)
    .join("\n");

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 300,
    messages: [{
      role: "user",
      content: `You are summarizing a YouTube live chat during a music livestream. 
Here are the last ${windowSeconds} seconds of chat messages:

${chatText}

Write a 2-3 sentence summary of what the audience is feeling and talking about. 
Be specific about any tracks, moments, or reactions mentioned. Keep it lively and fun.
Start directly with the summary, no preamble.`,
    }],
  });

  return response.content[0].text;
}

async function analyzeSentimentBatch(messages) {
  if (!messages.length) return [];

  const texts = messages.map(m => m.text).join("\n---\n");

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 500,
    messages: [{
      role: "user",
      content: `Rate the sentiment of each chat message below on a scale of 0.0 (very negative) to 1.0 (very positive).
Return ONLY a JSON array of numbers, one per message, in the same order.

Messages:
${texts}`,
    }],
  });

  try {
    const text = response.content[0].text.trim();
    const clean = text.replace(/```json|```/g, "").trim();
    return JSON.parse(clean);
  } catch {
    return messages.map(() => 0.5);
  }
}

module.exports = { summarizeChat, analyzeSentimentBatch };
