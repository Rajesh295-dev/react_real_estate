import { useContext, useEffect, useRef, useState } from "react";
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
  const { currentUser, session } = useContext(AuthContext);
  const epoch = session.current;
  const sendLock = useRef(false);
  const { socket } = useContext(SocketContext);

  const messageEndRef = useRef();
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const decrease = useNotificationStore((state) => state.decrease);

  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const selection = useRef(0);
  const activeId = chat?.id;
  const [readIds, setReadIds] = useState(() => new Set());

  const closeChat = () => {
    selection.current += 1;
    setChat(null);
    setError("");
    setSending(sendLock.current);
  };

  const handleOpenChat = async (id, receiver) => {
    if (id === activeId) return;
    closeChat();
    const version = selection.current;
    try {
      const { data } = await apiRequest.get("/chats/" + id);
      if (selection.current !== version || session.current !== epoch) return;
      if (!readIds.has(id) && !data.seenBy.includes(currentUser.id)) decrease();
      setReadIds(prev => new Set(prev).add(id));
      setChat({ ...data, receiver });
    } catch {
      if (selection.current === version && session.current === epoch) setError("Could not open this conversation.");
    }
  };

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
    if (!activeId || !socket) return;
    const version = selection.current;
    const receive = (message) => {
      if (message.chatId !== activeId || selection.current !== version || session.current !== epoch) return;
      setChat((prev) => appendMessage(prev, activeId, message));
      apiRequest.put("/chats/read/" + activeId).catch(() => {
        if (selection.current === version) setError("Unable to mark messages as read.");
      });
    };
    const reconcile = async () => {
      try {
        const { data } = await apiRequest.get("/chats/" + activeId);
        if (selection.current !== version || session.current !== epoch) return;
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
  }, [socket, activeId, session, epoch]);

  return (
    <div className="chat">
      <div className="messages">
        <h1>Messages</h1>
        {!chat && error && <p role="alert">{error}</p>}
        {!chats.length && <p>No conversations yet.</p>}
        {chats.map((c) => (
          <div
            className="message"
            key={c.id}
            style={{
              backgroundColor:
                c.seenBy.includes(currentUser.id) || readIds.has(c.id) || chat?.id === c.id
                  ? "white"
                  : "#e6f4f1",
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); handleOpenChat(c.id, c.receiver); } }}
            onClick={() => handleOpenChat(c.id, c.receiver)}
          >
            <img src={c.receiver.avatar || "./noavatar.jpg"} alt="" />
            <span>{c.receiver.username}</span>
            <p>{c.lastMessage}</p>
          </div>
        ))}
      </div>

      {chat && (
        <div className="chatBox">
          <div className="top">
            <div className="user">
              <img src={chat.receiver.avatar || "./noavatar.jpg"} alt="" />
              <span>{chat.receiver.username}</span>
            </div>
            <button type="button" className="close" aria-label="Close conversation" onClick={closeChat}>
              X
            </button>
          </div>

          <div className="center" role="log" aria-label="Conversation messages">
            {chat.messages.map((message) => (
              <div
                className="chatMessage"
                style={{
                  alignSelf:
                    message.userId === currentUser.id
                      ? "flex-end"
                      : "flex-start",
                  textAlign:
                    message.userId === currentUser.id ? "right" : "left",
                }}
                key={message.id}
              >
                <p>{message.text} </p>
                <span>{format(message.createdAt)}</span>
              </div>
            ))}

            <div ref={messageEndRef}></div>
          </div>
          {error && <p role="alert">{error}</p>}
          <form className="bottom" onSubmit={handleSubmit}>
            <textarea name="text" aria-label="Message" disabled={sending} required />
            <button disabled={sending}>{sending ? "Sending..." : "Send"}</button>
          </form>
        </div>
      )}
    </div>
  );
}

export default Chat;
