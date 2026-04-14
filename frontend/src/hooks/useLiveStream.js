import { useEffect, useRef, useState, useCallback } from "react";

const WS_URL = `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`;
const MAX = 300;

export function useLiveStream() {
  const [messages, setMessages]   = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [status, setStatus]       = useState("connecting");
  const wsRef = useRef(null);
  const retryRef = useRef(null);
  const attemptsRef = useRef(0);

  const connect = useCallback(() => {
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen  = () => { setStatus("connected"); attemptsRef.current = 0; };
    ws.onclose = () => {
      setStatus("disconnected");
      const delay = Math.min(1000 * 2 ** attemptsRef.current, 16000);
      attemptsRef.current++;
      retryRef.current = setTimeout(connect, delay);
    };
    ws.onerror = () => ws.close();

    ws.onmessage = ({ data }) => {
      try {
        const msg = JSON.parse(data);
        if (msg.type === "history") {
          setMessages(msg.messages.slice().reverse());
        } else if (msg.type === "message") {
          setMessages(prev => {
            const next = [msg.message, ...prev];
            return next.length > MAX ? next.slice(0, MAX) : next;
          });
        } else if (msg.type === "analytics") {
          setAnalytics(msg.data);
        }
      } catch (_) {}
    };
  }, []);

  useEffect(() => {
    connect();
    return () => { clearTimeout(retryRef.current); wsRef.current?.close(); };
  }, [connect]);

  return { messages, analytics, status };
}
