import { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Swipeable } from 'react-native-gesture-handler';
import { Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { EmptyState } from '@/components/EmptyState';
import { ProductRow } from '@/components/ProductRow';
import { fontSize, spacing, radius } from '@/constants/theme';
import { byExpiry, expiryStatus, isUrgent } from '@/lib/expiry';
import { usePalette } from '@/hooks/usePalette';
import { useAuthStore } from '@/store/auth';
import { flattenProducts, usePantryStore } from '@/store/pantry';
import { deleteProduct, setProductStatus } from '@/services/products';

export default function UrgentScreen() {
  const palette = usePalette();
  const router = useRouter();
  const uid = useAuthStore((s) => s.user?.uid);
  const containers = usePantryStore((s) => s.containers);
  const productsByContainer = usePantryStore((s) => s.productsByContainer);

  const containerName = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of containers) map[c.id] = c.name;
    return map;
  }, [containers]);

  const urgent = useMemo(
    () =>
      flattenProducts(productsByContainer)
        .filter((p) => p.status === 'active' && isUrgent(expiryStatus(p.expiryDate)))
        .sort(byExpiry),
    [productsByContainer],
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]} edges={['top']}>
      <Text style={[styles.title, { color: palette.text }]}>Urgent</Text>
      <FlatList
        data={urgent}
        keyExtractor={(item) => `${item.containerId}/${item.id}`}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState emoji="✅" title="All clear" subtitle="Nothing is expiring soon. Nice work!" />
        }
        renderItem={({ item }) => (
          <Swipeable
            renderRightActions={() => (
              <Action
                color={palette.danger}
                label="Delete"
                onPress={() => uid && deleteProduct(uid, item.containerId, item.id)}
              />
            )}
            renderLeftActions={() => (
              <Action
                color={palette.ok}
                label="Used"
                onPress={() => uid && setProductStatus(uid, item.containerId, item.id, 'used')}
              />
            )}
          >
            <ProductRow
              product={item}
              subtitle={containerName[item.containerId]}
              onPress={() => router.push(`/container/${item.containerId}`)}
            />
          </Swipeable>
        )}
      />
    </SafeAreaView>
  );
}

function Action({ color, label, onPress }: { color: string; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.action, { backgroundColor: color }]}>
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  title: { fontSize: fontSize.xxl, fontWeight: '800', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  list: { padding: spacing.lg, paddingTop: 0, gap: spacing.sm },
  action: { justifyContent: 'center', alignItems: 'center', width: 88, borderRadius: radius.md, marginVertical: 0 },
  actionText: { color: '#fff', fontWeight: '700', fontSize: fontSize.sm },
});
