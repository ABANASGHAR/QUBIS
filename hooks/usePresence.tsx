"use client";

import { api } from "@/convex/_generated/api";
import { useMutation } from "convex/react";
import { useEffect } from "react";

const HEARTBEAT_INTERVAL_MS = 30_000; // send presence every 30 s

/**
 * Call this hook once in a provider that's always mounted while the user
 * is signed in. It:
 *  1. Stamps `lastSeen` immediately on mount.
 *  2. Repeats every 30 seconds (so "Online" means ≤ 2 min since last beat).
 *  3. Re-stamps when the tab becomes visible again after being hidden.
 */
export function usePresence() {
  const updatePresence = useMutation(api.user.updatePresence);

  useEffect(() => {
    // Fire immediately
    updatePresence().catch(() => {});

    // Repeat every 30 s
    const interval = setInterval(() => {
      updatePresence().catch(() => {});
    }, HEARTBEAT_INTERVAL_MS);

    // Fire on tab focus / visibility restore
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        updatePresence().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [updatePresence]);
}
