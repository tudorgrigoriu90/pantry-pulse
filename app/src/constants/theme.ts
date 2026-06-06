import type { ExpiryStatus } from '@/lib/expiry';

/**
 * App theme. Dark mode is a hard NFR; we expose light and dark palettes and a
 * `useTheme()` hook (see below) that follows the system preference.
 */

export interface Palette {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  // Expiry / LED status colors (shared with the tag's visual language).
  expired: string;
  urgent: string;
  soon: string;
  ok: string;
  danger: string;
}

export const lightPalette: Palette = {
  background: '#F6F7F9',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF1F4',
  border: '#E2E6EA',
  text: '#14161A',
  textMuted: '#6B7280',
  primary: '#2563EB',
  onPrimary: '#FFFFFF',
  expired: '#7F1D1D',
  urgent: '#DC2626',
  soon: '#EA9A0B',
  ok: '#16A34A',
  danger: '#DC2626',
};

export const darkPalette: Palette = {
  background: '#0B0B0F',
  surface: '#16171D',
  surfaceAlt: '#1F2027',
  border: '#2A2C35',
  text: '#F3F4F6',
  textMuted: '#9CA3AF',
  primary: '#3B82F6',
  onPrimary: '#FFFFFF',
  expired: '#B91C1C',
  urgent: '#EF4444',
  soon: '#F59E0B',
  ok: '#22C55E',
  danger: '#EF4444',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
} as const;

/** Color for an expiry status from the active palette. */
export function statusColor(palette: Palette, status: ExpiryStatus): string {
  switch (status) {
    case 'expired':
      return palette.expired;
    case 'urgent':
      return palette.urgent;
    case 'soon':
      return palette.soon;
    case 'ok':
      return palette.ok;
  }
}
