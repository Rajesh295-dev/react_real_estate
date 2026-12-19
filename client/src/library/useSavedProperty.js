import { useContext, useEffect, useSyncExternalStore } from "react";
import { useLocation, useNavigate, useRevalidator } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import apiRequest from "./apiRequest";

const stores = new WeakMap();
const listeners = new Set();
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
function storeFor(session, epoch) {
  let store = stores.get(session);
  if (!store || store.epoch !== epoch) {
    store = { epoch, entries: new Map() };
    stores.set(session, store);
  }
  return store.entries;
}
function publish(entries, id, value) {
  entries.set(id, value);
  listeners.forEach((listener) => listener());
}
async function refresh(entries, id, session, epoch) {
  if (session.current !== epoch || entries.get(id)?.saving) return;
  const previous = entries.get(id);
  publish(entries, id, { saved: previous?.saved ?? false, saving: true, unknown: true });
  try {
    const { data } = await apiRequest.get(`/posts/${encodeURIComponent(id)}`);
    if (data?.id !== id || typeof data.isSaved !== "boolean") throw new Error("Invalid property response");
    if (session.current === epoch) publish(entries, id, { saved: data.isSaved });
  } catch {
    if (session.current === epoch) publish(entries, id, { saved: previous?.saved ?? false, unknown: true, feedback: "Unable to confirm saved status. Select again to refresh." });
  }
}
export function useSavedProperty(post) {
  const { currentUser, session } = useContext(AuthContext);
  const navigate = useNavigate();
  const revalidator = useRevalidator();
  const { pathname } = useLocation();
  const epoch = session.current;
  const entries = storeFor(session, epoch);
  const id = post.id;
  const userId = currentUser?.id;
  const entry = useSyncExternalStore(subscribe, () => entries.get(id));
  // Never seed authenticated state from a loader that may belong to an older session.
  useEffect(() => {
    if (userId && id) void refresh(entries, id, session, epoch);
  }, [entries, id, session, epoch, userId]);
  const saved = !!userId && entry?.saved === true;
  const unknown = !!userId && (!entry || !!entry.unknown);
  const handleSave = async () => {
    if (!userId) return navigate("/login");
    if (!id || session.current !== epoch || entries.get(id)?.saving) return;
    const previous = entries.get(id);
    if (!previous || previous.unknown) {
      await refresh(entries, id, session, epoch);
      return;
    }
    const before = previous.saved;
    publish(entries, id, { saved: before, saving: true });
    try {
      const url = `/users/saved/${encodeURIComponent(id)}`;
      const { data } = await (before ? apiRequest.delete(url) : apiRequest.put(url));
      if (data?.postId !== id || typeof data.isSaved !== "boolean") throw new Error("Invalid save response");
      if (session.current === epoch) publish(entries, id, { saved: data.isSaved, feedback: data.isSaved ? "Property saved." : "Property removed." });
    } catch (error) {
      if (session.current === epoch) {
        publish(entries, id, { saved: before, unknown: true, feedback: "Status uncertain. Select again to refresh without changing it." });
        if (error.response?.status === 401) navigate("/login");
      }
    } finally {
      if (session.current === epoch && pathname === "/profile") {
        revalidator.revalidate();
      }
    }
  };
  return { saved, saving: !!userId && (!entry || !!entry.saving), unknown, feedback: userId ? entry?.feedback : undefined, handleSave };
}
