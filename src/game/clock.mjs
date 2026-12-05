// One calendar-day unit for independent day and week rules.
export const DAY_MS = 86_400_000;

// Game time advances with tab uptime and resumes from a saved checkpoint.
// Read the system clock at startup. Rolling it back must never
// lock a ready egg again or reduce produced sliz.
export function createGameClock(savedAt = 0) {
  // The saved checkpoint prevents game time from going backward on reload.
  const startedAt = Math.max(Date.now(), savedAt);
  const elapsedStart = performance.now();

  return () => startedAt + Math.floor(performance.now() - elapsedStart);
}

// Saved deadlines are positive, safe millisecond timestamps in every timed slot.
export function hasValidDeadline(entry) {
  return Number.isSafeInteger(entry?.readyAt) && entry.readyAt > 0;
}

// Missing entries have no wait; readiness still requires an existing entry.
export function remainingMs(entry, now) {
  return entry ? Math.max(0, entry.readyAt - now) : 0;
}

export function isDeadlineReady(entry, now) {
  return hasValidDeadline(entry) && Number.isFinite(now) && remainingMs(entry, now) === 0;
}
