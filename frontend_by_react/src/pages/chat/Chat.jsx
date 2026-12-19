import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { API_URL } from "../../api.js";
import Call from "../../components/Call.jsx";
import Conversation from "../../components/Conversation.jsx";
import Sidebar from "../../components/Sidebar.jsx";
import "./Chat.css";

// Adds new messages to the old ones: no duplicates, oldest first
function addMessages(oldMessages, newMessages) {
  const newIds = newMessages.map((message) => message._id);
  const kept = oldMessages.filter((message) => !newIds.includes(message._id));
  return [...kept, ...newMessages].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

export default function Chat({ user, onLogout }) {
  const socketRef = useRef(null); // keeps the same socket between renders
  const [connected, setConnected] = useState(false);
  const [contacts, setContacts] = useState([]); // people I already chatted with
  const [searchResults, setSearchResults] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null); // whose chat is open
  const [messages, setMessages] = useState([]); // messages of every chat loaded so far
  const [onlineUsers, setOnlineUsers] = useState([]); // usernames
  const [unread, setUnread] = useState({}); // example: { omar: 2 }

  // 1. Connect once when the page opens, and listen to the server's events
  useEffect(() => {
    const socket = io(API_URL, { auth: { token: user.token } });
    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => {
      setConnected(false);
      setOnlineUsers([]);
    });
    socket.on("connect_error", (error) => {
      if (error.message.includes("Authentication error")) onLogout(); // the token is not valid
    });

    // When something fails, the backend sends a text instead of a list, so check first
    socket.on("loadUsers", (users) => {
      if (Array.isArray(users)) setContacts(users);
    });
    socket.on("user_search_results", (users) => setSearchResults(users));
    socket.on("load_message_history", (history) => {
      if (Array.isArray(history)) setMessages((old) => addMessages(old, history));
    });

    // Runs for messages I receive and also for messages I send
    socket.on("newPrivateMessage", (message) => {
      if (!message._id) return; // the message was not saved
      const isMine = message.sender_username === user.username;
      const otherUsername = isMine ? message.reciver_username : message.sender_username;

      setMessages((old) => addMessages(old, [message]));

      // Move that person to the top of the list
      setContacts((old) => {
        const person = old.find((c) => c.username === otherUsername) || { username: otherUsername };
        return [person, ...old.filter((c) => c.username !== otherUsername)];
      });

      if (!isMine) {
        setUnread((old) => ({ ...old, [otherUsername]: (old[otherUsername] || 0) + 1 }));
        setOnlineUsers((old) => [...old, otherUsername]); // they just wrote, so they are online
      }
    });

    socket.on("userOnline", ({ username }) => setOnlineUsers((old) => [...old, username]));
    socket.on("userOffline", ({ username }) => {
      setOnlineUsers((old) => old.filter((name) => name !== username));
    });

    return () => socket.disconnect(); // leaving the page closes the connection
  }, []);

  // 2. Load old messages when a chat is opened, and again after a reconnect
  useEffect(() => {
    if (selectedUser && connected) {
      socketRef.current.emit("message_history", selectedUser.username);
    }
  }, [selectedUser, connected]);

  function openChat(person) {
    // Both the chat being opened and the one being left are now read
    setUnread({ ...unread, [person.username]: 0, [selectedUser?.username]: 0 });
    setSelectedUser(person);
  }

  function closeChat() {
    setUnread({ ...unread, [selectedUser.username]: 0 });
    setSelectedUser(null);
  }

  function searchUsers(text) {
    socketRef.current.emit("search_user", text);
  }

  function sendMessage(text, fileUrl) {
    socketRef.current.emit("sendPrivateMessage", {
      sender_username: user.username,
      reciver_username: selectedUser.username,
      text: text,
      image: fileUrl, // the backend saves every file link in "image"
    });
  }

  // Only the messages between me and the selected person
  const chatMessages = messages.filter(
    (message) =>
      message.sender_username === selectedUser?.username ||
      message.reciver_username === selectedUser?.username
  );

  return (
    <div className={selectedUser ? "chat chat-open" : "chat"}>
      {!connected && (
        <p className="connection" role="status">
          Connecting… the server may take 1 to 2 minutes to start.
        </p>
      )}

      <Sidebar
        user={user}
        contacts={contacts}
        searchResults={searchResults}
        selectedUser={selectedUser}
        messages={messages}
        onlineUsers={onlineUsers}
        unread={unread}
        onSearch={searchUsers}
        onOpenChat={openChat}
        onLogout={onLogout}
      />

      {selectedUser ? (
        <Conversation
          key={selectedUser.username}
          user={user}
          selectedUser={selectedUser}
          messages={chatMessages}
          isOnline={onlineUsers.includes(selectedUser.username)}
          connected={connected}
          onSend={sendMessage}
          onBack={closeChat}
        />
      ) : (
        <section className="conversation conversation-none">
          <h1>Pick a chat</h1>
          <p>Choose someone on the left, or search for a username to start talking.</p>
        </section>
      )}

      {connected && <Call socket={socketRef.current} selectedUser={selectedUser} />}
    </div>
  );
}
