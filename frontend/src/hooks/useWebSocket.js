import { useEffect, useRef, useState } from "react";

export default function useWebSocket(url, onMessage) {
  const wsRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!url) return;

    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onmessage = (e) => onMessage(e.data);
    ws.onclose = () => setConnected(false);
    ws.onerror = (err) => {
      console.error("WebSocket error:", err);
      setConnected(false);
    };

    return () => ws.close();
  }, [url, onMessage]);

  function send(data) {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(data);
    }
  }

  return { connected, send };
}
