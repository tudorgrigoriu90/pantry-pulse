import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusDot } from '@/components/StatusDot';
import { CATEGORY_META } from '@/constants/categories';
import { fontSize, radius, spacing, statusColor } from '@/constants/theme';
import { expiryLabel, expiryStatus } from '@/lib/expiry';
import { usePalette } from '@/hooks/usePalette';
import type { Product } from '@/types/models';

interface Props {
  product: Product;
  subtitle?: string;
  onPress?: () => void;
}

export function ProductRow({ product, subtitle, onPress }: Props) {
  const palette = usePalette();
  const status = expiryStatus(product.expiryDate);
  const meta = CATEGORY_META[product.category];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Text style={styles.emoji}>{meta.emoji}</Text>
      <View style={styles.middle}>
        <Text style={[styles.name, { color: palette.text }]} numberOfLines={1}>
          {product.name}
          {product.quantity > 1 ? `  ×${product.quantity}` : ''}
        </Text>
        <Text style={[styles.sub, { color: palette.textMuted }]} numberOfLines={1}>
          {subtitle ? `${subtitle} · ` : ''}
          {meta.label}
        </Text>
      </View>
      <View style={styles.right}>
        <StatusDot status={status} />
        <Text style={[styles.expiry, { color: statusColor(palette, status) }]}>
          {expiryLabel(product.expiryDate)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  emoji: { fontSize: 26 },
  middle: { flex: 1, gap: 2 },
  name: { fontSize: fontSize.md, fontWeight: '600' },
  sub: { fontSize: fontSize.xs },
  right: { alignItems: 'flex-end', gap: 4 },
  expiry: { fontSize: fontSize.xs, fontWeight: '600' },
});
