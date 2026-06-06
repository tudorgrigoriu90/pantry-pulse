import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { fontSize, radius, spacing } from '@/constants/theme';
import { usePalette } from '@/hooks/usePalette';
import { useAuthStore } from '@/store/auth';
import { usePantryStore } from '@/store/pantry';
import { createContainer } from '@/services/containers';
import { FREE_TIER_MAX_CONTAINERS } from '@/types/models';

const EMOJIS = ['🗄️', '🧊', '🥫', '🧂', '🍞', '🧴', '🍱', '🚪', '❄️', '🍫', '☕', '💊'];
const COLORS = ['#2563EB', '#16A34A', '#EA9A0B', '#DC2626', '#7C3AED', '#0891B2', '#DB2777', '#65A30D'];

export default function NewContainerScreen() {
  const palette = usePalette();
  const router = useRouter();
  const uid = useAuthStore((s) => s.user?.uid);
  const containers = usePantryStore((s) => s.containers);

  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [color, setColor] = useState(COLORS[0]);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!uid) return;
    if (!name.trim()) {
      Alert.alert('Name required', 'Give your cabinet a name.');
      return;
    }
    if (containers.length >= FREE_TIER_MAX_CONTAINERS) {
      Alert.alert('Limit reached', `Free accounts can have up to ${FREE_TIER_MAX_CONTAINERS} cabinets.`);
      return;
    }
    setSaving(true);
    try {
      await createContainer(uid, { name: name.trim(), emoji, color, order: containers.length });
      router.back();
    } catch {
      Alert.alert('Could not save', 'Please try again.');
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: palette.text }]}>New cabinet</Text>

        <TextField label="Name" value={name} onChangeText={setName} placeholder="Kitchen cabinet" autoFocus />

        <Text style={[styles.label, { color: palette.textMuted }]}>Icon</Text>
        <View style={styles.grid}>
          {EMOJIS.map((e) => (
            <Pressable
              key={e}
              onPress={() => setEmoji(e)}
              style={[
                styles.emojiCell,
                {
                  backgroundColor: palette.surface,
                  borderColor: emoji === e ? palette.primary : palette.border,
                  borderWidth: emoji === e ? 2 : StyleSheet.hairlineWidth,
                },
              ]}
            >
              <Text style={styles.emoji}>{e}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.label, { color: palette.textMuted }]}>Color</Text>
        <View style={styles.grid}>
          {COLORS.map((c) => (
            <Pressable
              key={c}
              onPress={() => setColor(c)}
              style={[
                styles.colorCell,
                { backgroundColor: c, borderColor: color === c ? palette.text : 'transparent' },
              ]}
            />
          ))}
        </View>

        <Button label="Create cabinet" onPress={save} loading={saving} style={{ marginTop: spacing.lg }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  title: { fontSize: fontSize.xl, fontWeight: '800' },
  label: { fontSize: fontSize.sm, fontWeight: '500', marginTop: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  emojiCell: { width: 52, height: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 26 },
  colorCell: { width: 44, height: 44, borderRadius: radius.pill, borderWidth: 3 },
});
