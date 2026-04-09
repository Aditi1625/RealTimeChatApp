import { useEffect, useState } from "react";

import io from "socket.io-client";

const socket = io("http://127.0.0.1:5000");

function App() {
  const [username, setUsername] = useState("");
  const [chatWith, setChatWith] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typing, setTyping] = useState("");

  useEffect(() => {
  console.log("Connecting socket...");

  socket.on("connect", () => {
    console.log("Connected:", socket.id);
  });

  socket.on("receiveMessage", (msg) => {
    console.log("Message received:", msg);
    setMessages((prev) => [...prev, msg]);
  });

  socket.on("onlineUsers", (users) => {
    console.log("Online users:", users);
    setOnlineUsers(users);
  });

  socket.on("typing", (user) => {
    console.log("Typing:", user);
    setTyping(user);
    setTimeout(() => setTyping(""), 2000);
  });

  return () => socket.off();
}, []);

  const joinChat = () => {
    socket.emit("join", username);
  };

  const sendMessage = () => {
    socket.emit("sendMessage", {
      from: username,
      to: chatWith,
      message
    });
    setMessages((prev) => [...prev, { from: username, message }]);
    setMessage("");
  };

  const handleTyping = () => {
    socket.emit("typing", { from: username, to: chatWith });
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Real-Time Chat App</h2>

      <input
        placeholder="Your Name"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <button onClick={joinChat}>Join</button>

      <h3>Online Users</h3>
      {onlineUsers.map((user, i) => (
        <div key={i} onClick={() => setChatWith(user)}>
          {user}
        </div>
      ))}

      <h3>Chat with: {chatWith}</h3>

      <div style={{ border: "1px solid black", height: 200, overflow: "auto" }}>
        {messages.map((msg, i) => (
          <div key={i}>
            <b>{msg.from}:</b> {msg.message}
          </div>
        ))}
      </div>

      {typing && <p>{typing} is typing...</p>}

      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyPress={handleTyping}
      />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
}

export default App;