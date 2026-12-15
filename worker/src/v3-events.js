export const V3_SEASONS = Object.freeze(["spring", "summer", "autumn", "winter"]);

export function getV3SeasonUtc(date = new Date()) {
  const month = date.getUTCMonth();
  return month <= 2 ? "spring" : month <= 5 ? "summer" : month <= 8 ? "autumn" : "winter";
}

export function validateV3NamedEventWindow(event, now = Date.now()) {
  if (!event || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(event.id || "")) || !String(event.title || "").trim() || /^monthly event$/i.test(String(event.title || "").trim())) return { ok: false, error: "A named event needs a valid identifier and a specific player-facing title, not a generic monthly label." };
  const start = Number(event.startsAt), end = Number(event.endsAt), current = Number(now);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start || !Number.isFinite(current)) return { ok: false, error: "Event UTC schedule is invalid." };
  return { ok: true, status: current < start ? "upcoming" : current >= end ? "ended" : "active", startsAt: start, endsAt: end, title: String(event.title).trim() };
}

export function validateV3EventRewardClaim({ event, now = Date.now(), alreadyClaimed = false, eligibilityVerified = false, requestId }) {
  const window = validateV3NamedEventWindow(event, now);
  if (!window.ok || window.status !== "active") return { ok: false, error: "This event is not active." };
  if (alreadyClaimed) return { ok: false, error: "This event reward has already been claimed." };
  if (!eligibilityVerified) return { ok: false, error: "Complete the event objectives before claiming a reward." };
  if (!/^[A-Za-z0-9_-]{12,80}$/.test(String(requestId || ""))) return { ok: false, error: "A valid unique claim identifier is required." };
  return { ok: true, eventId: event.id, requestId: String(requestId) };
}