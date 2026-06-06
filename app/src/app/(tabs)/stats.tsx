import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fontSize, radius, spacing } from '@/constants/theme';
import { usePalette } from '@/hooks/usePalette';
import { flattenProducts, usePantryStore } from '@/store/pantry';

/**
 * Rough value of a saved item, in EUR. OQ-4 (fixed per-category vs. user input)
 * is still open in the PRD — this single average is a placeholder.
 */
const ESTIMATED_VALUE_EUR = 3;

export default function StatsScreen() {
  const palette = usePalette();
  const productsByContainer = usePantryStore((s) => s.productsByContainer);

  const stats = useMemo(() => {
    const all = flattenProducts(productsByContainer);
    const saved = all.filter((p) => p.status === 'used').length;
    const wasted = all.filter((p) => p.status === 'discarded').length;
    const resolved = saved + wasted;
    const rate = resolved === 0 ? 0 : Math.round((saved / resolved) * 100);
    return { saved, wasted, rate, savedEur: saved * ESTIMATED_VALUE_EUR };
  }, [productsByContainer]);

  const message =
    stats.saved === 0
      ? 'Mark items as used before they expire to start building your savings.'
      : stats.rate >= 80
        ? `Outstanding — ${stats.rate}% of resolved items were used in time! 🎉`
        : `You're saving ${stats.rate}% of your items. Keep it up!`;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: palette.text }]}>Stats</Text>

        <View style={styles.row}>
          <StatCard label="Saved" value={String(stats.saved)} accent={palette.ok} />
          <StatCard label="Wasted" value={String(stats.wasted)} accent={palette.danger} />
        </View>
        <View style={styles.row}>
          <StatCard label="Save rate" value={`${stats.rate}%`} accent={palette.primary} />
          <StatCard label="Est. saved" value={`€${stats.savedEur}`} accent={palette.soon} />
        </View>

        <View style={[styles.banner, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.bannerText, { color: palette.text }]}>{message}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string; accent: string }) {
  const palette = usePalette();
  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <Text style={[styles.cardValue, { color: accent }]}>{value}</Text>
      <Text style={[styles.cardLabel, { color: palette.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  title: { fontSize: fontSize.xxl, fontWeight: '800', marginBottom: spacing.xs },
  row: { flexDirection: 'row', gap: spacing.md },
  card: { flex: 1, padding: spacing.lg, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, gap: spacing.xs },
  cardValue: { fontSize: fontSize.xxl, fontWeight: '800' },
  cardLabel: { fontSize: fontSize.sm },
  banner: { padding: spacing.lg, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, marginTop: spacing.sm },
  bannerText: { fontSize: fontSize.md, lineHeight: 22 },
});
