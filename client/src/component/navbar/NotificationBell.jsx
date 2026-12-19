import { useContext, useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { SocketContext } from "../../context/SocketContext";
import apiRequest from "../../library/apiRequest";
import { useNotificationStore } from "../../library/notificationStore";

function MessageNotifications({ userId, close }) {
  const { socket } = useContext(SocketContext);
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const number = useNotificationStore((state) => state.number);

  useEffect(() => {
    let request;
    async function load() {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      try {
        const { data } = await apiRequest.get("/chats", { signal: controller.signal });
        if (controller.signal.aborted) return;
        setItems(data.filter(chat => chat.receiver && chat.lastMessage &&
          !chat.seenBy?.includes(userId)));
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void load();
    socket?.on("getMessage", load);
    return () => {
      request?.abort();
      socket?.off("getMessage", load);
    };
  }, [userId, socket, number, retry]);

  return (
    <section aria-label="Unread messages">
      {failed ? (
        <div role="alert">
          Could not load messages.{" "}
          <button type="button" onClick={() => setRetry(n => n + 1)}>Retry</button>
        </div>
      ) : items === null ? (
        <p role="status">Loading messages…</p>
      ) : items.length === 0 ? (
        <p role="status">No unread messages</p>
      ) : (
        <>
          <h3>Messages</h3>
          {items.map(({ id, receiver, lastMessage }) => (
            <Link key={id} className="notificationItem" to="/profile?section=messages"
              state={{ chatId: id }} onClick={close}>
              <img src={receiver.avatar || "/noavatar.jpg"} alt="" />
              <span>
                <strong>{receiver.username}</strong>
                <span>{lastMessage}</span>
              </span>
            </Link>
          ))}
        </>
      )}
      <Link className="inboxLink" to="/profile?section=messages" onClick={close}>
        View all messages
      </Link>
    </section>
  );
}

export default function NotificationBell({ userId, closeMenus }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const panelId = useId();
  const location = useLocation();
  const number = useNotificationStore((state) => state.number);
  const close = () => setOpen(false);

  useEffect(() => { setOpen(false); }, [location]);
  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div className="notificationCenter" ref={root}>
      <button type="button" className="bellTrigger" ref={trigger}
        aria-label={number ? `Notifications, ${number} unread` : "Notifications"}
        aria-expanded={open} aria-controls={open ? panelId : undefined}
        onClick={() => { closeMenus(); setOpen(value => !value); }}>
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
          data-navbar-bell="true"
        >
          <path d="M18 9a6 6 0 0 0-12 0c0 5-2 6-2 8h16c0-2-2-3-2-8Z" />
          <path d="M10 20a2.5 2.5 0 0 0 4 0M12 2v1" />
        </svg>

        {number > 0 && (
          <span className="notification" aria-hidden="true">
            {number > 99 ? "99+" : number}
          </span>
        )}
      </button>
      {open && (
        <div className="notificationPanel" id={panelId} role="region" aria-label="Notifications">
          <h2>Notifications</h2>
          <MessageNotifications userId={userId} close={close} />
        </div>
      )}
    </div>
  );
}
