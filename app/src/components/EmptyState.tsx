import { StyleSheet, Text, View } from 'react-native';
import { usePalette } from '@/hooks/usePalette';
import { fontSize, spacing } from '@/constants/theme';

interface Props {
  emoji: string;
  title: string;
  subtitle?: string;
}

export function EmptyState({ emoji, title, subtitle }: Props) {
  const palette = usePalette();
  return (
    <View style={styles.wrap}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: palette.textMuted }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm },
  emoji: { fontSize: 48 },
  title: { fontSize: fontSize.lg, fontWeight: '700', textAlign: 'center' },
  subtitle: { fontSize: fontSize.sm, textAlign: 'center', lineHeight: 20 },
});
