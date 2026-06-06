import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { CATEGORY_META } from '@/constants/categories';
import { EmptyState } from '@/components/EmptyState';
import { fontSize, radius, spacing } from '@/constants/theme';
import { parseIsoDate, toIsoDate } from '@/lib/expiry';
import { usePalette } from '@/hooks/usePalette';
import { useAuthStore } from '@/store/auth';
import { usePantryStore } from '@/store/pantry';
import { deleteProduct, setProductStatus, updateProduct } from '@/services/products';
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/types/models';

export default function EditProductScreen() {
  const palette = usePalette();
  const router = useRouter();
  const { id, containerId } = useLocalSearchParams<{ id: string; containerId: string }>();
  const uid = useAuthStore((s) => s.user?.uid);
  const product = usePantryStore((s) =>
    s.productsByContainer[containerId ?? '']?.find((p) => p.id === id),
  );

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('other');
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [expiry, setExpiry] = useState<Date>(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!product) return;
    setName(product.name);
    setCategory(product.category);
    setQuantity(product.quantity);
    setNote(product.note ?? '');
    setExpiry(parseIsoDate(product.expiryDate));
  }, [product?.id]);

  if (!product) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]}>
        <EmptyState emoji="🔍" title="Product not found" subtitle="It may have been removed." />
      </SafeAreaView>
    );
  }

  async function save() {
    if (!uid || !containerId || !id) return;
    setSaving(true);
    try {
      await updateProduct(uid, containerId, id, {
        name: name.trim(),
        category,
        quantity,
        note: note.trim() || null,
        expiryDate: toIsoDate(expiry),
      });
      router.back();
    } catch {
      Alert.alert('Could not save', 'Please try again.');
      setSaving(false);
    }
  }

  async function act(status: 'used' | 'discarded') {
    if (!uid || !containerId || !id) return;
    await setProductStatus(uid, containerId, id, status);
    router.back();
  }

  function confirmDelete() {
    if (!uid || !containerId || !id) return;
    Alert.alert('Delete product', 'Remove this item permanently?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteProduct(uid, containerId, id);
          router.back();
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TextField label="Name" value={name} onChangeText={setName} />

        <Text style={[styles.label, { color: palette.textMuted }]}>Category</Text>
        <View style={styles.chips}>
          {PRODUCT_CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat];
            const selected = cat === category;
            return (
              <Pressable
                key={cat}
                onPress={() => setCategory(cat)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? palette.primary : palette.surface,
                    borderColor: selected ? palette.primary : palette.border,
                  },
                ]}
              >
                <Text style={{ color: selected ? palette.onPrimary : palette.text, fontSize: fontSize.sm }}>
                  {meta.emoji} {meta.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: palette.textMuted }]}>Expiry date</Text>
        <Pressable
          onPress={() => setShowPicker(true)}
          style={[styles.dateBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}
        >
          <Ionicons name="calendar-outline" size={20} color={palette.text} />
          <Text style={[styles.dateText, { color: palette.text }]}>{expiry.toLocaleDateString()}</Text>
        </Pressable>
        {showPicker ? (
          <DateTimePicker
            value={expiry}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            onChange={(_, date) => {
              setShowPicker(Platform.OS === 'ios');
              if (date) setExpiry(date);
            }}
          />
        ) : null}

        <Text style={[styles.label, { color: palette.textMuted }]}>Quantity</Text>
        <View style={styles.qtyRow}>
          <Pressable
            onPress={() => setQuantity((q) => Math.max(1, q - 1))}
            style={[styles.qtyBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}
          >
            <Ionicons name="remove" size={20} color={palette.text} />
          </Pressable>
          <Text style={[styles.qtyValue, { color: palette.text }]}>{quantity}</Text>
          <Pressable
            onPress={() => setQuantity((q) => q + 1)}
            style={[styles.qtyBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}
          >
            <Ionicons name="add" size={20} color={palette.text} />
          </Pressable>
        </View>

        <TextField label="Note (optional)" value={note} onChangeText={setNote} />

        <Button label="Save changes" onPress={save} loading={saving} style={{ marginTop: spacing.md }} />
        <View style={styles.actionsRow}>
          <Button label="Mark used" variant="ghost" onPress={() => act('used')} style={styles.flexBtn} />
          <Button label="Wasted" variant="ghost" onPress={() => act('discarded')} style={styles.flexBtn} />
        </View>
        <Button label="Delete" variant="danger" onPress={confirmDelete} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  label: { fontSize: fontSize.sm, fontWeight: '500', marginTop: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth },
  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 50,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  dateText: { fontSize: fontSize.md },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  qtyBtn: { width: 44, height: 44, borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  qtyValue: { fontSize: fontSize.xl, fontWeight: '700', minWidth: 32, textAlign: 'center' },
  actionsRow: { flexDirection: 'row', gap: spacing.md },
  flexBtn: { flex: 1 },
});
