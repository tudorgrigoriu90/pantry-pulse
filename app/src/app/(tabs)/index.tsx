import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { EmptyState } from '@/components/EmptyState';
import { fontSize, radius, spacing } from '@/constants/theme';
import { expiryStatus, isUrgent } from '@/lib/expiry';
import { usePalette } from '@/hooks/usePalette';
import { usePantryStore } from '@/store/pantry';
import type { Container, Product } from '@/types/models';

function counts(products: Product[] | undefined) {
  let urgent = 0;
  let soon = 0;
  for (const p of products ?? []) {
    if (p.status !== 'active') continue;
    const status = expiryStatus(p.expiryDate);
    if (isUrgent(status)) urgent += 1;
    else if (status === 'soon') soon += 1;
  }
  return { urgent, soon, total: (products ?? []).filter((p) => p.status === 'active').length };
}

export default function DashboardScreen() {
  const palette = usePalette();
  const router = useRouter();
  const containers = usePantryStore((s) => s.containers);
  const productsByContainer = usePantryStore((s) => s.productsByContainer);
  const loading = usePantryStore((s) => s.loading);

  const data = useMemo(
    () => containers.map((c) => ({ container: c, ...counts(productsByContainer[c.id]) })),
    [containers, productsByContainer],
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]} edges={['top']}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: palette.text }]}>Pantry</Text>
        <Pressable
          accessibilityLabel="Add container"
          onPress={() => router.push('/container/new')}
          style={({ pressed }) => [styles.addBtn, { backgroundColor: palette.primary, opacity: pressed ? 0.8 : 1 }]}
        >
          <Ionicons name="add" size={24} color={palette.onPrimary} />
        </Pressable>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.container.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          loading ? null : (
            <EmptyState
              emoji="🗄️"
              title="No cabinets yet"
              subtitle="Add your first cabinet or shelf to start tracking what's inside."
            />
          )
        }
        renderItem={({ item }) => (
          <ContainerCard
            container={item.container}
            urgent={item.urgent}
            soon={item.soon}
            total={item.total}
            onPress={() => router.push(`/container/${item.container.id}`)}
          />
        )}
      />
    </SafeAreaView>
  );
}

function ContainerCard({
  container,
  urgent,
  soon,
  total,
  onPress,
}: {
  container: Container;
  urgent: number;
  soon: number;
  total: number;
  onPress: () => void;
}) {
  const palette = usePalette();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={[styles.emojiWrap, { backgroundColor: container.color + '22' }]}>
        <Text style={styles.cardEmoji}>{container.emoji || '🗄️'}</Text>
      </View>
      <View style={styles.cardMiddle}>
        <Text style={[styles.cardName, { color: palette.text }]} numberOfLines={1}>
          {container.name}
        </Text>
        <Text style={[styles.cardSub, { color: palette.textMuted }]}>
          {total} {total === 1 ? 'item' : 'items'}
        </Text>
      </View>
      <View style={styles.badges}>
        {urgent > 0 ? (
          <View style={[styles.badge, { backgroundColor: palette.urgent }]}>
            <Text style={styles.badgeText}>🔴 {urgent}</Text>
          </View>
        ) : null}
        {soon > 0 ? (
          <View style={[styles.badge, { backgroundColor: palette.soon }]}>
            <Text style={styles.badgeText}>🟠 {soon}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: { fontSize: fontSize.xxl, fontWeight: '800' },
  addBtn: { width: 40, height: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  list: { padding: spacing.lg, paddingTop: 0, gap: spacing.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  emojiWrap: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  cardEmoji: { fontSize: 26 },
  cardMiddle: { flex: 1, gap: 2 },
  cardName: { fontSize: fontSize.lg, fontWeight: '700' },
  cardSub: { fontSize: fontSize.sm },
  badges: { flexDirection: 'row', gap: spacing.xs },
  badge: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 4 },
  badgeText: { color: '#fff', fontSize: fontSize.xs, fontWeight: '700' },
});
