export type PublicSubmitAction = "job" | "application" | "report";

const STORAGE_PREFIX = "svdn_rate_limit_v1_";
const DEFAULT_WINDOW_MS = 60_000;

interface StoredSubmission {
  timestamp: number;
  fingerprint: string;
}

export function buildSubmissionFingerprint(parts: string[]): string {
  return parts
    .map((p) => p.trim().toLowerCase())
    .join("|")
    .slice(0, 240);
}

export function checkClientRateLimit(
  action: PublicSubmitAction,
  fingerprint: string,
  windowMs = DEFAULT_WINDOW_MS
): { allowed: boolean; retryAfterSeconds: number; isDuplicate: boolean } {
  if (typeof window === "undefined") {
    return { allowed: true, retryAfterSeconds: 0, isDuplicate: false };
  }

  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${action}`);
    if (!raw) {
      return { allowed: true, retryAfterSeconds: 0, isDuplicate: false };
    }

    const parsed = JSON.parse(raw) as StoredSubmission;
    if (!parsed || typeof parsed.timestamp !== "number") {
      return { allowed: true, retryAfterSeconds: 0, isDuplicate: false };
    }

    const elapsed = Date.now() - parsed.timestamp;
    if (elapsed >= 0 && elapsed < windowMs) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((windowMs - elapsed) / 1000)
      );
      return {
        allowed: false,
        retryAfterSeconds,
        isDuplicate: parsed.fingerprint === fingerprint,
      };
    }
  } catch {
    // Ignore storage read errors
  }

  return { allowed: true, retryAfterSeconds: 0, isDuplicate: false };
}

export function recordClientSubmission(
  action: PublicSubmitAction,
  fingerprint: string
): void {
  if (typeof window === "undefined") return;
  try {
    const payload: StoredSubmission = {
      timestamp: Date.now(),
      fingerprint,
    };
    window.localStorage.setItem(
      `${STORAGE_PREFIX}${action}`,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore storage write errors
  }
}
