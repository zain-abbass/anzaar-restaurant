/**
 * Deal scheduling, Pakistan Standard Time (PKT · UTC+05:00) formatting,
 * and promotional notification frequency-capping utilities.
 */

export const PKT_TIMEZONE = 'Asia/Karachi';
export const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;
export const DEAL_NOTIFICATION_DELAY_MS = 17_000;
export const DEAL_NOTIFICATION_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export const DEAL_NOTIFICATION_STORAGE_KEY = 'anzaar_deal_notification_state_v1';
export const DEAL_NOTIFICATION_SESSION_KEY = 'anzaar_deal_notification_session_v1';

export type DealScheduleStatus =
  | 'live'
  | 'scheduled'
  | 'expired'
  | 'unpublished'
  | 'inactive';

export interface SchedulableDealLike {
  readonly is_active?: boolean;
  readonly isActive?: boolean;
  readonly is_published?: boolean;
  readonly isPublished?: boolean;
  readonly starts_at?: string | null;
  readonly startsAt?: string | null;
  readonly expires_at?: string | null;
  readonly expiresAt?: string | null;
}

export interface DealNotificationStorageState {
  readonly lastShownAt: number | null;
  readonly lastDealId: string | null;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function parseIsoTimestampMs(value?: string | null): number | null {
  if (!value || value.trim().length === 0) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

/**
 * Converts a stored ISO/UTC timestamp string into a `YYYY-MM-DDTHH:mm`
 * string expressed strictly in Pakistan Standard Time (UTC+05:00).
 */
export function toPktDateTimeLocalInput(isoString?: string | null): string {
  const utcMs = parseIsoTimestampMs(isoString);
  if (utcMs === null) return '';
  const pktDate = new Date(utcMs + PKT_OFFSET_MS);
  const year = pktDate.getUTCFullYear();
  const month = pad2(pktDate.getUTCMonth() + 1);
  const day = pad2(pktDate.getUTCDate());
  const hours = pad2(pktDate.getUTCHours());
  const minutes = pad2(pktDate.getUTCMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Converts a `YYYY-MM-DDTHH:mm` admin input entered in PKT (UTC+05:00)
 * into a canonical UTC ISO timestamp string for database storage.
 */
export function fromPktDateTimeLocalInput(localInput: string): string | null {
  const trimmed = localInput.trim();
  if (!trimmed) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(trimmed);
  if (!match) {
    throw new Error('Invalid date and time format.');
  }
  const isoWithOffset = `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:00+05:00`;
  const parsedMs = Date.parse(isoWithOffset);
  if (!Number.isFinite(parsedMs)) {
    throw new Error('Provided date and time is invalid.');
  }
  return new Date(parsedMs).toISOString();
}

/**
 * Formats an ISO timestamp strictly in Pakistan Standard Time (UTC+05:00).
 */
export function formatPktDateTime(isoString?: string | null): string | null {
  const ms = parseIsoTimestampMs(isoString);
  if (ms === null) return null;
  try {
    const formatted = new Intl.DateTimeFormat('en-PK', {
      timeZone: PKT_TIMEZONE,
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(ms));
    return `${formatted} PKT`;
  } catch {
    const pktLocal = toPktDateTimeLocalInput(isoString).replace('T', ' ');
    return `${pktLocal} PKT`;
  }
}

export function formatDealValidityPeriod(
  startsAt?: string | null,
  expiresAt?: string | null
): string {
  const startLabel = formatPktDateTime(startsAt);
  const expiryLabel = formatPktDateTime(expiresAt);

  if (startLabel && expiryLabel) {
    return `Valid ${startLabel} – ${expiryLabel}`;
  }
  if (startLabel) {
    return `Starts ${startLabel}`;
  }
  if (expiryLabel) {
    return `Valid until ${expiryLabel}`;
  }
  return 'Currently Available · Limited Time';
}

export function getDealScheduleStatus(
  deal: SchedulableDealLike,
  nowMs: number = Date.now()
): DealScheduleStatus {
  const isActive = deal.is_active ?? deal.isActive ?? true;
  if (!isActive) return 'inactive';

  const isPublished = deal.is_published ?? deal.isPublished ?? true;
  if (!isPublished) return 'unpublished';

  const startsAtMs = parseIsoTimestampMs(deal.starts_at ?? deal.startsAt);
  if (startsAtMs !== null && nowMs < startsAtMs) {
    return 'scheduled';
  }

  const expiresAtMs = parseIsoTimestampMs(deal.expires_at ?? deal.expiresAt);
  if (expiresAtMs !== null && nowMs >= expiresAtMs) {
    return 'expired';
  }

  return 'live';
}

export function isDealCurrentlyLive(
  deal: SchedulableDealLike,
  nowMs: number = Date.now()
): boolean {
  return getDealScheduleStatus(deal, nowMs) === 'live';
}

export function readDealNotificationState(): DealNotificationStorageState {
  if (typeof window === 'undefined') {
    return { lastShownAt: null, lastDealId: null };
  }
  try {
    const raw = window.localStorage.getItem(DEAL_NOTIFICATION_STORAGE_KEY);
    if (!raw) return { lastShownAt: null, lastDealId: null };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return { lastShownAt: null, lastDealId: null };
    }
    const record = parsed as Partial<DealNotificationStorageState>;
    const lastShownAt =
      typeof record.lastShownAt === 'number' && Number.isFinite(record.lastShownAt)
        ? record.lastShownAt
        : null;
    const lastDealId =
      typeof record.lastDealId === 'string' && record.lastDealId.trim().length > 0
        ? record.lastDealId
        : null;
    return { lastShownAt, lastDealId };
  } catch {
    return { lastShownAt: null, lastDealId: null };
  }
}

export function hasShownNotificationThisSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(DEAL_NOTIFICATION_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function shouldShowDealNotification(nowMs: number = Date.now()): boolean {
  if (hasShownNotificationThisSession()) return false;
  const state = readDealNotificationState();
  if (
    state.lastShownAt !== null &&
    nowMs - state.lastShownAt < DEAL_NOTIFICATION_COOLDOWN_MS
  ) {
    return false;
  }
  return true;
}

export function recordDealNotificationShown(
  dealId: string,
  nowMs: number = Date.now()
): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(DEAL_NOTIFICATION_SESSION_KEY, '1');
  } catch {
    // Ignore restricted sessionStorage errors.
  }
  try {
    const payload: DealNotificationStorageState = {
      lastShownAt: nowMs,
      lastDealId: dealId,
    };
    window.localStorage.setItem(
      DEAL_NOTIFICATION_STORAGE_KEY,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore restricted localStorage errors.
  }
}
