import type { IsoDate, Product, TagColor } from '@/types/models';

/**
 * Expiry status thresholds.
 *
 * NOTE: the source docs conflict slightly — the Roadmap lists Orange as
 * "8–30 days" and Red as "<30 days" (overlapping), while the Hardware doc says
 * Red = "in the expiry month, not yet expired". We resolve this into four
 * non-overlapping app-side buckets below. These are the single source of truth;
 * adjust here if the product spec is finalized differently.
 */
export const EXPIRY_THRESHOLDS = {
  /** <= this many days left (and not expired) => urgent / red. */
  urgentDays: 7,
  /** <= this many days left => soon / orange. */
  soonDays: 30,
} as const;

export type ExpiryStatus = 'expired' | 'urgent' | 'soon' | 'ok';

/** Local "today" as a date-only value (midnight, local tz). */
function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Parse an ISO date-only string ("YYYY-MM-DD") as a local midnight Date. */
export function parseIsoDate(iso: IsoDate): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

/** Format a Date as an ISO date-only string ("YYYY-MM-DD"). */
export function toIsoDate(date: Date): IsoDate {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Whole calendar days until `expiry`. Negative when already expired.
 * 0 means "expires today".
 */
export function daysUntil(expiry: IsoDate, from: Date = startOfToday()): number {
  const target = parseIsoDate(expiry);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((target.getTime() - from.getTime()) / msPerDay);
}

export function expiryStatus(
  expiry: IsoDate,
  from: Date = startOfToday(),
): ExpiryStatus {
  const days = daysUntil(expiry, from);
  if (days < 0) return 'expired';
  if (days <= EXPIRY_THRESHOLDS.urgentDays) return 'urgent';
  if (days <= EXPIRY_THRESHOLDS.soonDays) return 'soon';
  return 'ok';
}

/** A product is "urgent" (drives badges, push, the Urgent tab) when expired or red. */
export function isUrgent(status: ExpiryStatus): boolean {
  return status === 'expired' || status === 'urgent';
}

/**
 * Aggregate the LED color for a set of products, matching the firmware's
 * priority: red > orange > off. (Blue = low battery, owned by the tag, not here.)
 * Only active products are considered.
 */
export function tagColorForProducts(products: Product[]): TagColor {
  let hasSoon = false;
  for (const p of products) {
    if (p.status !== 'active') continue;
    const status = expiryStatus(p.expiryDate);
    if (status === 'expired' || status === 'urgent') return 'red';
    if (status === 'soon') hasSoon = true;
  }
  return hasSoon ? 'orange' : 'off';
}

/** Sort comparator: most urgent first (PRD US-031). */
export function byExpiry(a: Product, b: Product): number {
  return daysUntil(a.expiryDate) - daysUntil(b.expiryDate);
}

/** Human-friendly relative expiry label, e.g. "expired 2 days ago", "in 5 days". */
export function expiryLabel(expiry: IsoDate, from: Date = startOfToday()): string {
  const days = daysUntil(expiry, from);
  if (days === 0) return 'expires today';
  if (days === 1) return 'expires tomorrow';
  if (days === -1) return 'expired yesterday';
  if (days < 0) return `expired ${Math.abs(days)} days ago`;
  return `in ${days} days`;
}
