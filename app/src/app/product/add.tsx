import { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { CATEGORY_META } from '@/constants/categories';
import { fontSize, radius, spacing } from '@/constants/theme';
import { parseIsoDate, toIsoDate } from '@/lib/expiry';
import { usePalette } from '@/hooks/usePalette';
import { useAuthStore } from '@/store/auth';
import { usePantryStore } from '@/store/pantry';
import { useScanStore } from '@/store/scan';
import { addProduct } from '@/services/products';
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/types/models';

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}
function addMonths(date: Date, months: number) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

const SHORTCUTS: { label: string; apply: (from: Date) => Date }[] = [
  { label: '+7 days', apply: (d) => addDays(d, 7) },
  { label: '+1 month', apply: (d) => addMonths(d, 1) },
  { label: '+3 months', apply: (d) => addMonths(d, 3) },
  { label: '+1 year', apply: (d) => addMonths(d, 12) },
];

export default function AddProductScreen() {
  const palette = usePalette();
  const router = useRouter();
  const { containerId } = useLocalSearchParams<{ containerId: string }>();
  const uid = useAuthStore((s) => s.user?.uid);
  const container = usePantryStore((s) => s.containers.find((c) => c.id === containerId));
  const scan = useScanStore();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('other');
  const [barcode, setBarcode] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [expiry, setExpiry] = useState<Date>(addDays(new Date(), 7));
  const [showPicker, setShowPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  // Consume a pending scan result (set by the scanner screen) once.
  useEffect(() => {
    if (!scan.result) return;
    const { barcode: code, lookup } = scan.result;
    setBarcode(code);
    if (lookup?.name) setName(lookup.name);
    if (lookup?.category) setCategory(lookup.category);
    scan.clear();
  }, [scan.result]);

  async function save() {
    if (!uid || !containerId) return;
    if (!name.trim()) {
      Alert.alert('Name required', 'Enter a product name.');
      return;
    }
    setSaving(true);
    try {
      await addProduct(uid, containerId, {
        name: name.trim(),
        category,
        expiryDate: toIsoDate(expiry),
        barcode,
        quantity,
        note: note.trim() || null,
      });
      router.back();
    } catch {
      Alert.alert('Could not save', 'Please try again.');
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {container ? (
          <Text style={[styles.context, { color: palette.textMuted }]}>
            Adding to {container.emoji} {container.name}
          </Text>
        ) : null}

        <Pressable
          onPress={() => router.push('/scan')}
          style={({ pressed }) => [
            styles.scanBtn,
            { borderColor: palette.primary, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Ionicons name="barcode-outline" size={22} color={palette.primary} />
          <Text style={[styles.scanText, { color: palette.primary }]}>
            {barcode ? `Scanned: ${barcode}` : 'Scan barcode'}
          </Text>
        </Pressable>

        <TextField label="Name" value={name} onChangeText={setName} placeholder="e.g. Arla milk" />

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
        <View style={styles.chips}>
          {SHORTCUTS.map((s) => (
            <Pressable
              key={s.label}
              onPress={() => setExpiry(s.apply(new Date()))}
              style={[styles.chip, { backgroundColor: palette.surface, borderColor: palette.border }]}
            >
              <Text style={{ color: palette.text, fontSize: fontSize.sm }}>{s.label}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          onPress={() => setShowPicker(true)}
          style={[styles.dateBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}
        >
          <Ionicons name="calendar-outline" size={20} color={palette.text} />
          <Text style={[styles.dateText, { color: palette.text }]}>
            {expiry.toLocaleDateString()}
          </Text>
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

        <TextField label="Note (optional)" value={note} onChangeText={setNote} placeholder="Anything to remember" />

        <Button label="Save product" onPress={save} loading={saving} style={{ marginTop: spacing.lg }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  context: { fontSize: fontSize.sm },
  scanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 50,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  scanText: { fontSize: fontSize.md, fontWeight: '600' },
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
});
