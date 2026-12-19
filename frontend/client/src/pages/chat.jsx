
import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { io } from "socket.io-client";

import API from "../api/axios";
import UserInfo from "../components/UserInfo";
import Logout from "../components/Logout";
import "../App.css";

function Chat() {
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  const token = localStorage.getItem("token");

  const currentStudent = JSON.parse(
    localStorage.getItem("student") || "null"
  );

  const currentStudentId =
    currentStudent?.id || currentStudent?._id;

  const selectedUserId = selectedUser?._id;

  // Fetch accepted connections AND previous conversations
  async function fetchConversations() {
    try {
      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [connectionsResponse, conversationsResponse] =
        await Promise.all([
          API.get("/connections/connections", { headers }),
          API.get("/chat/conversations", { headers })
        ]);

      // Get accepted connections
      const connectionData = connectionsResponse.data;

      const connectedStudents = Array.isArray(connectionData)
        ? connectionData
        : connectionData.connections || [];

      // Get existing conversations
      const existingConversations = Array.isArray(
        conversationsResponse.data
      )
        ? conversationsResponse.data
        : [];

      // Create a map of all accepted connections
      const studentMap = new Map();

      connectedStudents.forEach((student) => {
        if (!student?._id) return;

        studentMap.set(String(student._id), {
          user: student,
          lastMessage: null,
          unreadCount: 0
        });
      });

      // Add previous conversation details
      existingConversations.forEach((conversation) => {
        const user = conversation.user;

        if (!user?._id) return;

        studentMap.set(String(user._id), {
          user,
          lastMessage: conversation.lastMessage || null,
          unreadCount: conversation.unreadCount || 0
        });
      });

      setConversations(Array.from(studentMap.values()));

    } catch (err) {
      console.error("Chat loading error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load connected students"
      );
    } finally {
      setLoading(false);
    }
  }

  // Socket connection
  useEffect(() => {
    if (!token) return;

    const socket = io(
  import.meta.env.VITE_SOCKET_URL || "http://localhost:5000",
  {
    auth: { token }
  }
);;

    socketRef.current = socket;

    socket.on("online_users", (users) => {
      setOnlineUsers(users);
    });

    socket.on("user_online", (userId) => {
      setOnlineUsers((previous) =>
        previous.includes(userId)
          ? previous
          : [...previous, userId]
      );
    });

    socket.on("user_offline", (userId) => {
      setOnlineUsers((previous) =>
        previous.filter((id) => id !== userId)
      );
    });

    socket.on("new_message", (message) => {
      const senderId =
        message.sender?._id || message.sender;

      const receiverId =
        message.receiver?._id || message.receiver;

      const otherUserId =
        String(senderId) === String(currentStudentId)
          ? receiverId
          : senderId;

      if (String(otherUserId) === String(selectedUserId)) {
        setMessages((previous) => {
          if (
            previous.some(
              (item) => item._id === message._id
            )
          ) {
            return previous;
          }

          return [...previous, message];
        });

        if (
          String(senderId) === String(selectedUserId) &&
          String(receiverId) === String(currentStudentId)
        ) {
          API.patch(
            `/chat/read/${selectedUserId}`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
          ).catch(console.error);
        }
      }

      fetchConversations();
    });

    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, selectedUserId]);

  // Load connections when page opens
  useEffect(() => {
    fetchConversations();
  }, []);

  // Load selected student's messages
  useEffect(() => {
    if (!selectedUserId) {
      setMessages([]);
      return;
    }

    async function fetchMessages() {
      try {
        setError("");

        const response = await API.get(
          `/chat/${selectedUserId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setMessages(response.data);

        await API.patch(
          `/chat/read/${selectedUserId}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        fetchConversations();

      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load messages"
        );
      }
    }

    fetchMessages();
  }, [selectedUserId, token]);

  // Scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages]);

  // Send message
  function handleSend(e) {
    e.preventDefault();

    const text = messageText.trim();

    if (!text || !selectedUserId || sending) return;

    if (!socketRef.current?.connected) {
      alert("Chat server is not connected. Please try again.");
      return;
    }

    setSending(true);

    socketRef.current.emit(
      "send_message",
      {
        receiverId: selectedUserId,
        text
      },
      (response) => {
        setSending(false);

        if (!response?.success) {
          alert(response?.message || "Message could not be sent");
          return;
        }

        setMessages((previous) => {
          if (
            previous.some(
              (item) => item._id === response.message._id
            )
          ) {
            return previous;
          }

          return [...previous, response.message];
        });

        setMessageText("");
        fetchConversations();
      }
    );
  }

  if (loading) {
    return <p>Loading chats...</p>;
  }

  return (
    <div className="chat-page">

      {/* Navbar */}
      <nav className="discover-navbar">
        <Link to="/" className="profile-logo">
          SkillSync
        </Link>

        <div className="discover-nav-links">
          <Link to="/discover">Discover</Link>
          <Link to="/profile">My Profile</Link>
          <Link to="/requests">Requests</Link>
          <Link to="/connections">Connections</Link>
          <Link to="/chat">Messages</Link>
          <UserInfo />
          <Logout />
        </div>
      </nav>

      <div className="chat-container">

        {/* Sidebar */}
        <aside className="chat-sidebar">

          <h2>Messages</h2>

          <p className="chat-subtitle">
            Your connected students
          </p>

          {conversations.length === 0 ? (
            <div className="chat-empty">
              <p>No connections yet.</p>
              <Link to="/discover">
                Discover students
              </Link>
            </div>
          ) : (
            conversations.map((conversation) => {
              const user = conversation.user;

              const isOnline = onlineUsers.includes(
                String(user._id)
              );

              return (
                <button
                  key={user._id}
                  className={`conversation-item ${
                    String(selectedUserId) === String(user._id)
                      ? "active"
                      : ""
                  }`}
                  onClick={() => {
                    setSelectedUser(user);
                    setError("");
                  }}
                >
                <div className="conversation-avatar">
  {user.profilePicture ? (
    <img src={user.profilePicture} alt={user.name} />
  ) : (
    user.name?.charAt(0).toUpperCase()
  )}

  <span
    className={`online-dot ${isOnline ? "online" : ""}`}
  />
</div>

                  <div className="conversation-info">
                    <strong>{user.name}</strong>

                    <small>{user.college}</small>

                    <p>
                      {conversation.lastMessage?.text ||
                        "Start a conversation"}
                    </p>
                  </div>

                  {conversation.unreadCount > 0 && (
                    <span className="unread-count">
                      {conversation.unreadCount}
                    </span>
                  )}
                </button>
              );
            })
          )}

        </aside>

        {/* Chat Window */}
        <main className="chat-main">

          {!selectedUser ? (
            <div className="chat-welcome">
              <div className="chat-welcome-icon">
                <span>💬</span>
              </div>

              <h2>Welcome to SkillSync Chat</h2>

              <p>
                Select a connection to start a conversation.
              </p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="chat-header">

                <div className="conversation-avatar">
  {selectedUser.profilePicture ? (
    <img
      src={selectedUser.profilePicture}
      alt={selectedUser.name}
    />
  ) : (
    selectedUser.name?.charAt(0).toUpperCase()
  )}
</div>

                <div>
                  <h3>{selectedUser.name}</h3>

                  <p>
                    {onlineUsers.includes(String(selectedUser._id))
                      ? "Online"
                      : "Offline"}
                  </p>
                </div>

                <Link
                  to={`/student/${selectedUser._id}`}
                  className="chat-profile-link"
                >
                  View Profile
                </Link>

              </div>

              {/* Messages */}
              <div className="chat-messages">

                {error && (
                  <p className="chat-error">{error}</p>
                )}

                {messages.length === 0 ? (
                  <div className="no-messages">
                    <p>No messages yet.</p>
                    <span>Say hello and start chatting!</span>
                  </div>
                ) : (
                  messages.map((message) => {
                    const senderId =
                      message.sender?._id || message.sender;

                    const isMine =
                      String(senderId) === String(currentStudentId);

                    return (
                      <div
                        key={message._id}
                        className={`message-row ${
                          isMine ? "mine" : "theirs"
                        }`}
                      >
                        <div className="message-bubble">
                          <p>{message.text}</p>

                          <small>
                            {new Date(
                              message.createdAt
                            ).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit"
                            })}
                          </small>
                        </div>
                      </div>
                    );
                  })
                )}

                <div ref={bottomRef} />

              </div>

              {/* Input */}
              <form
                className="chat-input-area"
                onSubmit={handleSend}
              >
                <input
                  type="text"
                  value={messageText}
                  onChange={(e) =>
                    setMessageText(e.target.value)
                  }
                  placeholder="Write a message..."
                  maxLength={5000}
                />

                <button
                  type="submit"
                  disabled={!messageText.trim() || sending}
                >
                  {sending ? "Sending..." : "Send"}
                </button>
              </form>
            </>
          )}

        </main>
      </div>
    </div>
  );
}

export default Chat;
