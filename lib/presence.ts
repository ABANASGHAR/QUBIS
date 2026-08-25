/**
 * Determines online/last-seen status from a lastSeen timestamp.
 *
 * "Online"   → last heartbeat within 2 minutes
 * "X min ago" / "X hr ago" / "X days ago" → otherwise
 * "Offline"  → no lastSeen record at all
 */

const ONLINE_THRESHOLD_MS = 2 * 60 * 1000; // 2 minutes

export type PresenceStatus = {
  label: string;
  isOnline: boolean;
};

export function getPresenceStatus(lastSeen?: number | null): PresenceStatus {
  if (!lastSeen) return { label: "Offline", isOnline: false };

  const diff = Date.now() - lastSeen;

  if (diff < ONLINE_THRESHOLD_MS) {
    return { label: "Online", isOnline: true };
  }

  const minutes = Math.floor(diff / 60_000);
  if (minutes < 60) {
    return { label: `${minutes}m ago`, isOnline: false };
  }

  const hours = Math.floor(diff / 3_600_000);
  if (hours < 24) {
    return { label: `${hours}h ago`, isOnline: false };
  }

  const days = Math.floor(diff / 86_400_000);
  return { label: `${days}d ago`, isOnline: false };
}
