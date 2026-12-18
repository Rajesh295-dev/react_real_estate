import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { io } from "socket.io-client";
import { AuthContext } from "./AuthContext";
import apiRequest from "../library/apiRequest";

const socketUrl =
  import.meta.env.VITE_SOCKET_URL || "http://localhost:4000";

export const SocketContext = createContext();

export const SocketContextProvider = ({ children }) => {
  const { currentUser } = useContext(AuthContext);
  const userId = currentUser?.id;
  const [socket, setSocket] = useState(null);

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

          if (!disposed) {
            callback({ ticket: data.ticket });
          }
        } catch {
          if (!disposed) callback({});
        }
      },
    });

    connection.on("connect", () => {
      clearTimeout(renewalTimer);

      renewalTimer = setTimeout(() => {
        if (!disposed) {
          connection.disconnect();
          connection.connect();
        }
      }, 4 * 60 * 1000);
    });

    connection.on("disconnect", (reason) => {
      clearTimeout(renewalTimer);

      if (!disposed && reason === "io server disconnect") {
        connection.connect();
      }
    });

    connection.on("connect_error", () => {
      console.warn("Messaging connection unavailable.");
    });

    setSocket(connection);
    connection.connect();

    return () => {
      disposed = true;
      clearTimeout(renewalTimer);
      connection.off();
      connection.disconnect();
    };
  }, [userId]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};
