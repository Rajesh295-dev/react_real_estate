import { useNotificationStore } from "../library/notificationStore";
import { AuthContext } from "./AuthContext.jsx";
import { useEffect, useRef, useState } from "react";
export const AuthContextProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(
    () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        return user && typeof user.id === "string" ? user : null;
      } catch { return null; }
    }
  );

  const session = useRef(0);
  const authBusy = useRef(false);
  const updateUser = (data) => {
    session.current += 1;
    setCurrentUser(data);
  };

  useEffect(() => {
    try { localStorage.setItem("user", JSON.stringify(currentUser)); } catch { /* storage unavailable */ }
  }, [currentUser]);

  const userId = currentUser?.id;

  useEffect(() => {
    const store = useNotificationStore.getState();
    store.reset();

    if (!userId) return;

    const controller = new AbortController();
    void store.fetch(controller.signal);

    return () => controller.abort();
  }, [userId]);

  return (
    <AuthContext.Provider value={{ currentUser, updateUser, session, authBusy }}>
      {children}
    </AuthContext.Provider>
  );
};
