import { View } from 'react-native';
import { usePalette, } from '@/hooks/usePalette';
import { statusColor } from '@/constants/theme';
import type { ExpiryStatus } from '@/lib/expiry';

export function StatusDot({ status, size = 10 }: { status: ExpiryStatus; size?: number }) {
  const palette = usePalette();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: statusColor(palette, status),
      }}
    />
  );
}
