/**
 * PulseTag data model — mirrors the Firestore schema in the PRD:
 *
 *   users/{userId}/
 *     profile, settings
 *     containers/{containerId}/
 *       products/{productId}/
 *     tags/{tagId}/
 *
 * Dates that represent a calendar day (expiry) are stored as ISO date-only
 * strings ("YYYY-MM-DD") so they are timezone-stable and trivially serialized
 * to the LED tags over BLE. Event timestamps (addedAt, usedAt, ...) are epoch
 * milliseconds.
 */

/** ISO date-only string, e.g. "2026-06-15". */
export type IsoDate = string;

/** Epoch milliseconds. */
export type EpochMs = number;

// ---------------------------------------------------------------------------
// Product categories (PRD Epic 3)
// ---------------------------------------------------------------------------

export type ProductCategory =
  | 'dairy'
  | 'meat'
  | 'produce'
  | 'canned'
  | 'spices'
  | 'beverages'
  | 'medicine'
  | 'other';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'dairy',
  'meat',
  'produce',
  'canned',
  'spices',
  'beverages',
  'medicine',
  'other',
];

// ---------------------------------------------------------------------------
// Product lifecycle status
// ---------------------------------------------------------------------------

/**
 * - active:    in the pantry, counts toward expiry alerts
 * - used:      consumed before expiry (a "save")
 * - discarded: thrown away (waste — counts against stats)
 */
export type ProductStatus = 'active' | 'used' | 'discarded';

// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------

export interface UserProfile {
  name: string;
  email: string;
  /** BCP-47 language tag, e.g. "en", "sv", "ro". */
  locale: string;
  /** IANA timezone, e.g. "Europe/Stockholm". */
  timezone: string;
}

export interface UserSettings {
  pushEnabled: boolean;
  /** Local hour 6–10 for the daily push (PRD US-040). */
  pushHour: number;
  emailEnabled: boolean;
  /** 0 = Sunday … 1 = Monday (default) … 6 = Saturday. */
  emailDayOfWeek: number;
  /** FCM registration token; set by the device, consumed by Cloud Functions. */
  fcmToken: string | null;
}

export const DEFAULT_SETTINGS: UserSettings = {
  pushEnabled: true,
  pushHour: 7,
  emailEnabled: true,
  emailDayOfWeek: 1,
  fcmToken: null,
};

export interface Container {
  id: string;
  name: string;
  emoji: string;
  /** Hex accent color used in the UI. */
  color: string;
  /** Sort order for drag & drop (PRD US-012). */
  order: number;
  /** BLE id of the paired PulseTag, if any (PRD Epic 9). */
  tagBleId: string | null;
}

export interface Product {
  id: string;
  name: string;
  barcode: string | null;
  category: ProductCategory;
  /** Calendar day the product expires. */
  expiryDate: IsoDate;
  /** When an opened item was opened (optional, future shelf-life logic). */
  openedAt: EpochMs | null;
  quantity: number;
  note: string | null;
  status: ProductStatus;
  addedAt: EpochMs;
  /** Set when status moves to used/discarded. */
  usedAt: EpochMs | null;
}

/** Current LED color reported/derived for a tag (mirrors firmware states). */
export type TagColor = 'off' | 'orange' | 'red' | 'blue';

export interface Tag {
  id: string;
  bleId: string;
  containerId: string | null;
  lastSync: EpochMs | null;
  batteryMv: number | null;
  currentColor: TagColor | null;
}

// ---------------------------------------------------------------------------
// Free-tier limits (PRD US-010; OQ-2 still open — 50 vs 100 products)
// ---------------------------------------------------------------------------

export const FREE_TIER_MAX_CONTAINERS = 20;
export const FREE_TIER_MAX_PRODUCTS = 100;
