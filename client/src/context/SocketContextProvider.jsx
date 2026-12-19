import { SocketContext } from "./SocketContext.jsx";
import {
  useContext,
  useEffect,
  useState,
} from "react";
import { io } from "socket.io-client";
import { AuthContext } from "./AuthContext";
import apiRequest from "../library/apiRequest";

const socketUrl =
  import.meta.env.VITE_SOCKET_URL || "http://localhost:4000";

export const SocketContextProvider = ({ children }) => {
  const { currentUser, session } = useContext(AuthContext);
  const userId = currentUser?.id;
  const epoch = session.current;
  const [active, setSocket] = useState(null);

  useEffect(() => {
    setSocket(null);

    if (!userId) return;

    let disposed = false;
    let renewalTimer;

    const connection = io(socketUrl, {
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 5,
      timeout: 10000,
      auth: async (callback) => {
        try {
          const { data } = await apiRequest.post(
            "/auth/socket-ticket"
          );

          if (!disposed && session.current === epoch) {
            callback({ ticket: data.ticket });
          }
        } catch {
          if (!disposed && session.current === epoch) callback({});
        }
      },
    });

    connection.on("connect", () => {
      clearTimeout(renewalTimer);

      renewalTimer = setTimeout(() => {
        if (!disposed && session.current === epoch) {
          connection.disconnect();
          connection.connect();
        }
      }, 4 * 60 * 1000);
    });

    connection.on("disconnect", (reason) => {
      clearTimeout(renewalTimer);

      if (!disposed && session.current === epoch && reason === "io server disconnect") {
        connection.connect();
      }
    });

    connection.on("connect_error", () => {
      console.warn("Messaging connection unavailable.");
    });

    setSocket({ connection, epoch });
    connection.connect();

    return () => {
      disposed = true;
      clearTimeout(renewalTimer);
      connection.off();
      connection.disconnect();
    };
  }, [userId, epoch, session]);

  return (
    <SocketContext.Provider value={{ socket: active?.epoch === epoch && userId ? active.connection : null }}>
      {children}
    </SocketContext.Provider>
  );
};
