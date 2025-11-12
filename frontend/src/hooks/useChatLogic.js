import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { sendLog as logToServer } from "../utils/logServ";
import { generateECDHKeyPair } from "../utils/crypto";
import { useKeyExchange } from "./useKeyExchange";
import { useMessageHandling } from "./useMessageHandling";

export function useChatLogic() {
  const navigate = useNavigate();

  // UI state
  const [connected, setConnected] = useState(false);
  const [log, setLog] = useState([]);
  const [peer, setPeer] = useState("");
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [users, setUsers] = useState([]);

  // refs & storage
  const socketRef = useRef(null);
  const ourKeyPairRef = useRef(null); // CryptoKeyPair
  // { peerUsername: { aesKey: CryptoKey, ourKeyPair?: CryptoKeyPair, pendingMsgs: [] } }
  const keyMapRef = useRef({}); 
  const messagesEndRef = useRef(null);
  const localUsername = localStorage.getItem("chat_user");
  const sendEncryptedFuncRef = useRef(null);

  // append to UI log
  const append = useCallback((msg) => {
    setLog((l) => [...l, msg]);
  }, []);

  // log system messages and send to server log
  const sendLog = useCallback((msg) => {
    logToServer(msg);
  }, []);

  // send raw text to server (used to send TO:...|...)
  const sendRaw = useCallback((text) => {
    const s = socketRef.current;
    if (!s || s.readyState !== WebSocket.OPEN) {
      sendLog("[SYSTEM] WebSocket not open");
      return;
    }
    s.send(text);
  }, [sendLog]);

  // Combine key exchange and message handling logic
  const { sendPublicKeyTo, handleReceivedKey } = useKeyExchange(
    sendRaw,
    sendLog,
    keyMapRef,
    ourKeyPairRef,
    sendEncryptedFuncRef,
    // Pass a placeholder function; it will be updated in the effect below
    // to use the actual `sendEncrypted` from `useMessageHandling`.
    (p, t) => { console.error("sendEncrypted not yet initialized"); } 
  );
  
  const { sendEncrypted, handleIncoming } = useMessageHandling(
    sendRaw,
    sendLog,
    append,
    keyMapRef,
    setUsers,
    sendPublicKeyTo,
    handleReceivedKey,
    localUsername
  );

  useEffect(() => {
    sendEncryptedFuncRef.current = sendEncrypted; 
  }, [sendEncrypted]);


  // ----- Connection logic -----
  async function connect() {
    const token = localStorage.getItem("chat_token");
    if (!token || !localUsername) {
      append("[SYSTEM] login required");
      setStatus("Not logged in! Redirecting to login page...");
      setTimeout(() => navigate("/login"), 2500);
      return;
    }

    // checking if keypair exists
    if (!ourKeyPairRef.current) {
      ourKeyPairRef.current = await generateECDHKeyPair();
      append("[SYSTEM] ECDH keypair generated (ephemeral)");
    }

    // connect websocket
    const ws = new WebSocket(`ws://127.0.0.1:8000/ws?token=${encodeURIComponent(token)}`);
    socketRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      setStatus(`Connected as ${localUsername}`);
    };

    ws.onmessage = (ev) => {
      handleIncoming(ev.data);
    };

    ws.onclose = () => {
      setConnected(false);
      setStatus("Disconnected");
    };

    ws.onerror = (err) => {
      console.error("WS error", err);
      append("[WS] error (see console)");
    };
  }

  // Initial connection and cleanup on unmount
  useEffect(() => {
    if (!connected) {
      connect();
    }
    return () => {
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.close();
        console.log("[WS] Clean up: Socket closed on unmount.");
      }
    };
  }, []); 

  // ----- UI actions -----
  async function initiateKey() {
    if (peer === localUsername) {
      window.alert("Recipient cannot be current user. Can't initialise key exchange!");
      return;
    }
    if (!peer) {
      alert("Select recipient name first");
      return;
    }
    await sendPublicKeyTo(peer);
  }

  async function sendMsg() {
    if (!peer || !text) {
      window.alert("Both Recipient and message are required!");
      return;
    }
    if (peer === localUsername) {
      window.alert("Recipient name cannot be current username!");
      return;
    }
    await sendEncrypted(peer, text);
    setText("");
  }

  function logout() {
    localStorage.removeItem("chat_token");
    localStorage.removeItem("chat_user");
    if (socketRef.current) socketRef.current.close();
    append("[SYSTEM] logged out");
    setConnected(false);
    setStatus("Logged out");
    setTimeout(() => navigate("/login"), 100);
  }

  // Scroll to bottom effect
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollTop = messagesEndRef.current.scrollHeight;
    }
  }, [log]);

  return {
    // State
    connected,
    log,
    peer,
    setPeer,
    text,
    setText,
    status,
    users,
    messagesEndRef,
    localUsername,
    
    // Actions
    initiateKey,
    sendMsg,
    logout,
  };
}