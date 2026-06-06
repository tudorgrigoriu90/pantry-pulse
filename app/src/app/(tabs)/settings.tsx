import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { fontSize, radius, spacing } from '@/constants/theme';
import { usePalette } from '@/hooks/usePalette';
import { useAuthStore } from '@/store/auth';
import { logOut } from '@/services/auth';
import { getSettings, updateSettings } from '@/services/user';
import { DEFAULT_SETTINGS, type UserSettings } from '@/types/models';

export default function SettingsScreen() {
  const palette = usePalette();
  const user = useAuthStore((s) => s.user);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    if (!user) return;
    getSettings(user.uid).then(setSettings).catch(() => {});
  }, [user]);

  async function patch(change: Partial<UserSettings>) {
    if (!user) return;
    setSettings((prev) => ({ ...prev, ...change })); // optimistic
    try {
      await updateSettings(user.uid, change);
    } catch {
      Alert.alert('Could not save', 'Your change may not have been saved. Check your connection.');
    }
  }

  function confirmLogout() {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => logOut() },
    ]);
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: palette.text }]}>Settings</Text>

        <Section title="Account">
          <Row label="Name" value={user?.displayName || '—'} />
          <Row label="Email" value={user?.email || '—'} />
        </Section>

        <Section title="Notifications">
          <ToggleRow
            label="Daily reminder"
            hint="A morning push only when something is expiring."
            value={settings.pushEnabled}
            onChange={(v) => patch({ pushEnabled: v })}
          />
          <ToggleRow
            label="Weekly email digest"
            hint="A Monday summary of what needs attention."
            value={settings.emailEnabled}
            onChange={(v) => patch({ emailEnabled: v })}
          />
        </Section>

        <Button label="Sign out" variant="danger" onPress={confirmLogout} style={{ marginTop: spacing.lg }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const palette = usePalette();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: palette.textMuted }]}>{title.toUpperCase()}</Text>
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        {children}
      </View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const palette = usePalette();
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: palette.text }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: palette.textMuted }]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function ToggleRow({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  const palette = usePalette();
  return (
    <View style={styles.row}>
      <View style={{ flex: 1, paddingRight: spacing.md }}>
        <Text style={[styles.rowLabel, { color: palette.text }]}>{label}</Text>
        <Text style={[styles.hint, { color: palette.textMuted }]}>{hint}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.lg },
  title: { fontSize: fontSize.xxl, fontWeight: '800' },
  section: { gap: spacing.sm },
  sectionTitle: { fontSize: fontSize.xs, fontWeight: '700', letterSpacing: 0.5 },
  card: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  rowLabel: { fontSize: fontSize.md, fontWeight: '500' },
  rowValue: { fontSize: fontSize.md, maxWidth: '60%' },
  hint: { fontSize: fontSize.xs, marginTop: 2 },
});
