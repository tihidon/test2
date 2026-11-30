// Game time advances with tab uptime and resumes from a saved checkpoint.
// Read the system clock at startup. Rolling it back must never
// lock a ready egg again or reduce produced sliz.
export function createGameClock(savedAt = 0) {
  // The saved checkpoint prevents game time from going backward on reload.
  const startedAt = Math.max(Date.now(), savedAt);
  const elapsedStart = performance.now();

  return () => startedAt + Math.floor(performance.now() - elapsedStart);
}
