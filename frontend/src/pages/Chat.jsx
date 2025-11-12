import React from "react";
import { useChatLogic } from "../hooks/useChatLogic";
import { useNavigate } from "react-router-dom";

export default function Chat() {
  const {
    log,
    peer,
    setPeer,
    text,
    setText,
    status,
    users,
    messagesEndRef,
    localUsername,
    initiateKey,
    sendMsg,
    logout,
  } = useChatLogic();
  const navigate = useNavigate();

  // Render UI
  return (
    <div style={{ padding: 20, maxWidth: 900 }}>
      <h2>Encrypted Private Chat</h2>
      <div style={{ marginBottom: 8 }}>
        <strong>Status:</strong> {status}{" "}
        <button onClick={logout} style={{ marginLeft: 8 }}>Logout</button>
        <button onClick={() => navigate("/change-pwd", { state: { from: "chat-page"}})}>Reset Password</button>
      </div>

      <div style={{ marginBottom: 8 }}>
        <strong>Online users: </strong>
        <select
          value={peer}
          onChange={(e) => setPeer(e.target.value)}
          style={{ marginLeft: 8, padding: "4px 8px" }}
        >
          <option value="">-- Select a user --</option>
          {users.map((u) => (
            <option
              key={u}
              value={u}
              disabled={u === localUsername} 
            >
              {u === localUsername ? `${u} (You)` : u}
            </option>
          ))}
        </select>
      </div>

      <div
        ref={messagesEndRef}
        style={{
          border: "1px solid #ccc",
          padding: 10,
          height: 300,
          overflowY: "auto",
          background: "#fafafa",
          color: "blue",
        }}
      >
        {log.map((l, i) => (
          <div key={i} style={{ marginBottom: 6 }}>
            {l}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 8 }}>
        <input
          placeholder="Type message"
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ width: "70%", marginRight: 8 }}
          onKeyDown={(e) => {
            if (e.key === "Enter") sendMsg();
          }}
        />
        <button onClick={sendMsg}>Send</button>
      </div>

      <p style={{color: "grey"}}>Note : First message sent to any recepient will be dropped due to Key Exchange(Current issue).So send garbage message first to initiate key exchange! </p>

    </div>
  );
}