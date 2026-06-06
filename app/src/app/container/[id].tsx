import { useMemo } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Swipeable } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { EmptyState } from '@/components/EmptyState';
import { ProductRow } from '@/components/ProductRow';
import { fontSize, radius, spacing } from '@/constants/theme';
import { byExpiry } from '@/lib/expiry';
import { usePalette } from '@/hooks/usePalette';
import { useAuthStore } from '@/store/auth';
import { usePantryStore } from '@/store/pantry';
import { deleteContainer } from '@/services/containers';
import { deleteProduct, setProductStatus } from '@/services/products';

export default function ContainerScreen() {
  const palette = usePalette();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const uid = useAuthStore((s) => s.user?.uid);
  const container = usePantryStore((s) => s.containers.find((c) => c.id === id));
  const products = usePantryStore((s) => s.productsByContainer[id ?? '']);

  const active = useMemo(
    () => (products ?? []).filter((p) => p.status === 'active').sort(byExpiry),
    [products],
  );

  function confirmDeleteContainer() {
    if (!uid || !id) return;
    Alert.alert('Delete cabinet', 'This removes the cabinet and all its items.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteContainer(uid, id);
          router.back();
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: container ? `${container.emoji} ${container.name}` : 'Cabinet',
          headerRight: () => (
            <Pressable onPress={confirmDeleteContainer} hitSlop={12}>
              <Ionicons name="trash-outline" size={22} color={palette.danger} />
            </Pressable>
          ),
        }}
      />

      <FlatList
        data={active}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState emoji="📭" title="Empty cabinet" subtitle="Tap + to scan or add your first item." />
        }
        renderItem={({ item }) => (
          <Swipeable
            renderRightActions={() => (
              <Action color={palette.danger} label="Delete" onPress={() => uid && id && deleteProduct(uid, id, item.id)} />
            )}
            renderLeftActions={() => (
              <Action
                color={palette.ok}
                label="Used"
                onPress={() => uid && id && setProductStatus(uid, id, item.id, 'used')}
              />
            )}
          >
            <ProductRow product={item} onPress={() => router.push(`/product/${item.id}?containerId=${id}`)} />
          </Swipeable>
        )}
      />

      <Pressable
        accessibilityLabel="Add product"
        onPress={() => router.push(`/product/add?containerId=${id}`)}
        style={({ pressed }) => [styles.fab, { backgroundColor: palette.primary, opacity: pressed ? 0.85 : 1 }]}
      >
        <Ionicons name="add" size={28} color={palette.onPrimary} />
      </Pressable>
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
  list: { padding: spacing.lg, gap: spacing.sm },
  action: { justifyContent: 'center', alignItems: 'center', width: 88, borderRadius: radius.md },
  actionText: { color: '#fff', fontWeight: '700', fontSize: fontSize.sm },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
});
