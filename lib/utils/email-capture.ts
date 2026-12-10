export const EMAIL_GATE_TTL_SEC = 86_400; // 24h Instagram messaging window

export const DEFAULT_EMAIL_PROMPT =
  "Hey, it's on the way! Just enter your email address below and I'll send the links right here 👇";

const EMAIL_REGEX = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

/**
 * Extract and normalize the first email address from a free-text DM reply.
 */
export function extractEmail(text: string): string | null {
  const match = text.match(EMAIL_REGEX);
  return match ? match[0].toLowerCase() : null;
}

export function emailGateKey(instagramAccountId: string, userId: string): string {
  return `emailgate:${instagramAccountId}:${userId}`;
}

/**
 * Escape a single CSV cell per RFC 4180 (defending against formula prefixes too).
 */
export function escapeCsvCell(value: string | null | undefined): string {
  const raw = value ?? "";
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}
