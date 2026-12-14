import type { Status } from "../lib/lanyard";

export const STATUS: Record<Status, { color: string; label: string }> = {
  online: { color: "#23a55a", label: "online" },
  idle: { color: "#f0b232", label: "idle" },
  dnd: { color: "#f23f43", label: "do not disturb" },
  offline: { color: "#80848e", label: "offline" },
};
