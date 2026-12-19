import { useLocation } from "react-router-dom";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import "./chat.scss";
import { AuthContext } from "../../context/AuthContext";
import apiRequest from "../../library/apiRequest";
import { format } from "timeago.js";
import { SocketContext } from "../../context/SocketContext";
import { useNotificationStore } from "../../library/notificationStore";

function appendMessage(chat, id, message) {
  if (chat?.id !== id || chat.messages.some((entry) => entry.id === message.id)) {
    return chat;
  }
  return { ...chat, messages: [...chat.messages, message] };
}

function Chat({ chats }) {
  const [chat, setChat] = useState(null);
  const [search, setSearch] = useState("");

  const { currentUser, session } = useContext(AuthContext);
  const epoch = session.current;
  const sendLock = useRef(false);
  const { socket } = useContext(SocketContext);

  const messageEndRef = useRef();
  useEffect(() => {
    const history = messageEndRef.current?.parentElement;
    if (history) history.scrollTop = history.scrollHeight;
  }, [chat]);

  const refresh = useNotificationStore((state) => state.fetch);

  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const selection = useRef(0);
  const activeId = chat?.id;
  const [readIds, setReadIds] = useState(() => new Set());

  const closeChat = useCallback(() => {
    selection.current += 1;
    setChat(null);
    setError("");
    setSending(sendLock.current);
  }, []);

  const handleOpenChat = useCallback(async (id, receiver, reopen = false) => {
    if (id === activeId && !reopen) return;
    closeChat();
    const version = selection.current;
    try {
      const { data } = await apiRequest.get("/chats/" + id);
      if (selection.current !== version || session.current !== epoch) return;
      void refresh();
      setReadIds(prev => new Set(prev).add(id));
      setChat({ ...data, receiver });
    } catch {
      if (selection.current === version && session.current === epoch) setError("Could not open this conversation.");
    }
  }, [activeId, closeChat, epoch, refresh, session]);

  const { state, key, search: query } = useLocation();
  const inMessages = new URLSearchParams(query).get("section") === "messages";
  const opened = useRef(null);
  useEffect(() => {
    if (!inMessages || opened.current === key || (!state?.chatId && !state?.receiverId)) return;
    const target = chats.find((entry) => state.chatId
      ? entry.id === state.chatId
      : entry.receiver?.id === state.receiverId);
    opened.current = key;
    if (target) handleOpenChat(target.id, target.receiver, Boolean(state.chatId));
    else setError("Conversation unavailable. Refresh to try again.");
  }, [state, key, chats, handleOpenChat, inMessages]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const text = new FormData(form).get("text")?.trim();
    if (!text || sendLock.current || !activeId || session.current !== epoch) return;
    sendLock.current = true;
    const version = selection.current;
    setSending(true);
    setError("");
    let result;
    try {
      result = await apiRequest.post("/messages/" + activeId, { text });
    } catch {
      if (selection.current === version) {
        setError("Could not confirm delivery. Check the conversation before retrying.");
      }
      return;
    } finally {
      sendLock.current = false;
      if (session.current === epoch) setSending(false);
    }

    const { deliveryTicket, ...message } = result.data;
    if (selection.current === version && session.current === epoch) {
      setChat((prev) => appendMessage(prev, activeId, message));
      form.reset();
    }
    if (session.current === epoch && socket?.connected && deliveryTicket) {
      socket.emit("sendMessage", { deliveryTicket });
    }
  };

  useEffect(() => {
    if (!inMessages || !activeId || !socket) return;
    const version = selection.current;
    const receive = (message) => {
      if (message.chatId !== activeId || selection.current !== version || session.current !== epoch) return;
      setChat((prev) => appendMessage(prev, activeId, message));
      if (document.hidden || !document.hasFocus()) return;
      apiRequest.put("/chats/read/" + activeId).then(() => {
        if (session.current === epoch) void refresh();
      }).catch(() => {
        if (selection.current === version) setError("Unable to mark messages as read.");
      });
    };
    const reconcile = async () => {
      if (document.hidden || !document.hasFocus()) return;
      try {
        const { data } = await apiRequest.get("/chats/" + activeId);
        if (selection.current !== version || session.current !== epoch) return;
        void refresh();
        setChat((prev) => {
          if (prev?.id !== activeId) return prev;
          const messages = new Map(data.messages.map((message) => [message.id, message]));
          prev.messages.forEach((message) => messages.set(message.id, message));
          return { ...prev, messages: [...messages.values()].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)) };
        });
      } catch {
        if (selection.current === version && session.current === epoch) setError("Unable to refresh conversation.");
      }
    };
    socket.on("getMessage", receive);
    socket.on("connect", reconcile);
    return () => {
      socket.off("getMessage", receive);
      socket.off("connect", reconcile);
    };
  }, [socket, activeId, session, epoch, inMessages, refresh]);

  const filteredChats = chats.filter((conversation) =>
    `${conversation.receiver?.username || ""} ${conversation.lastMessage || ""}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  return (
    <div className={`chat ${chat ? "hasActiveChat" : ""}`}>
      <aside className="messages">
        <div className="conversationHeading">
          <h2>Messages</h2>
          <p>Your conversations</p>
        </div>

        <div className="conversationSearch">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 5 5" />
          </svg>
          <input
            type="search"
            placeholder="Search conversations"
            aria-label="Search conversations"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {!chat && error && <p className="chatError" role="alert">{error}</p>}

        <div className="conversationList">
          {!filteredChats.length && (
            <p className="conversationEmpty">
              {search.trim()
                ? "No matching conversations."
                : "No conversations yet."}
            </p>
          )}

          {filteredChats.map((c) => {
            const unread =
              !c.seenBy.includes(currentUser.id) &&
              !readIds.has(c.id) &&
              chat?.id !== c.id;

            return (
              <button
                type="button"
                className={`message ${chat?.id === c.id ? "selected" : ""}`}
                aria-pressed={chat?.id === c.id}
                key={c.id}
                onClick={() => handleOpenChat(c.id, c.receiver)}
              >
                <img
                  src={c.receiver.avatar || "/noavatar.jpg"}
                  alt=""
                />
                <div className="conversationDetails">
                  <strong>{c.receiver.username}</strong>
                  <span>{c.lastMessage || "Start a conversation"}</span>
                </div>
                {unread && (
                  <span className="unreadDot" aria-label="Unread messages" />
                )}
              </button>
            );
          })}
        </div>
      </aside>

      {chat ? (
        <section className="chatBox" aria-label="Active conversation">
          <header className="top">
            <div className="user">
              <img
                src={chat.receiver.avatar || "/noavatar.jpg"}
                alt=""
              />
              <div>
                <strong>{chat.receiver.username}</strong>
                <small>Property conversation</small>
              </div>
            </div>

            <button
              type="button"
              className="close"
              aria-label="Close conversation"
              onClick={closeChat}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </header>

          <div
            className="center"
            role="log"
            aria-label="Conversation messages"
          >
            {!chat.messages.length && (
              <div className="chatEmpty">
                <h3>Start the conversation</h3>
                <p>Send a message to discuss the property or arrange a viewing.</p>
              </div>
            )}

            {chat.messages.map((message) => (
              <div
                className={`chatMessage ${
                  message.userId === currentUser.id ? "own" : "incoming"
                }`}
                key={message.id}
              >
                <p>{message.text}</p>
                <time dateTime={message.createdAt}>
                  {format(message.createdAt)}
                </time>
              </div>
            ))}

            <div ref={messageEndRef} />
          </div>

          {error && <p className="chatError" role="alert">{error}</p>}

          <form className="bottom" onSubmit={handleSubmit}>
            <textarea
              name="text"
              aria-label="Message"
              placeholder="Type your message..."
              rows={1}
              disabled={sending}
              required
            />

            <button
              type="submit"
              disabled={sending}
              aria-label={sending ? "Sending message" : "Send message"}
              title={sending ? "Sending message" : "Send message"}
            >
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" />
              </svg>
            </button>
          </form>
        </section>
      ) : (
        <section className="chatPlaceholder">
          <div className="chatPlaceholderIcon">
            <svg
              width="36"
              height="36"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.8-4.2A8.5 8.5 0 1 1 21 11.5Z" />
            </svg>
          </div>
          <h3>Your messages</h3>
          <p>Select a conversation to view messages and connect with property owners.</p>
        </section>
      )}
    </div>
  );
}

export default Chat;
