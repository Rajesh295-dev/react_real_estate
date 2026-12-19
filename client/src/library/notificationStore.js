import { create } from "zustand";
import apiRequest from "./apiRequest";

export const useNotificationStore = create((set) => {
  let generation = 0;

  return {
    number: 0,
    error: null,

    fetch: async (signal) => {
      const request = ++generation;

      try {
        const response = await apiRequest.get(
          "/users/notification",
          { signal }
        );

        if (signal?.aborted || request !== generation) return;

        const value = Number(response.data);

        set({
          number: Number.isFinite(value)
            ? Math.max(0, Math.floor(value))
            : 0,
          error: null,
        });
      } catch (error) {
        if (signal?.aborted || request !== generation) return;

        if (error.response?.status === 401) {
          set({ number: 0, error: null });
        } else {
          set({ error: "Unable to refresh notifications." });
        }
      }
    },

    decrease: () => {
      set((state) => ({
        number: Math.max(0, state.number - 1),
      }));
    },

    reset: () => {
      generation += 1;
      set({ number: 0, error: null });
    },
  };
});
