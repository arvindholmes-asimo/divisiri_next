// Slows down guessing. Counts live in this server's memory, so each running copy of the
// shop counts on its own and a restart clears them. It is a brake, not a wall.
const attempts = new Map<string, number[]>();

export const LOGIN_LIMIT = { max: 8, windowMs: 15 * 60 * 1000 };

const recent = (key: string, now: number, windowMs: number) =>
  (attempts.get(key) ?? []).filter((time) => now - time < windowMs);

export function isBlocked(key: string, now = Date.now(), { max, windowMs } = LOGIN_LIMIT) {
  return recent(key, now, windowMs).length >= max;
}

// Called for failures only, so a stranger can't lock a customer out with good-looking traffic.
export function recordAttempt(key: string, now = Date.now(), { windowMs } = LOGIN_LIMIT) {
  attempts.set(key, [...recent(key, now, windowMs), now]);
  if (attempts.size > 5000) {
    for (const [name, times] of attempts) if (!times.some((time) => now - time < windowMs)) attempts.delete(name);
  }
}

export function clearAttempts(key: string) {
  attempts.delete(key);
}
