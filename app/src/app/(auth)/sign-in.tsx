import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { usePalette } from '@/hooks/usePalette';
import { fontSize, spacing } from '@/constants/theme';
import { authErrorMessage, signInEmail, signUpEmail } from '@/services/auth';

type Mode = 'signin' | 'signup';

export default function SignInScreen() {
  const palette = usePalette();
  const [mode, setMode] = useState<Mode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isSignup = mode === 'signup';

  async function submit() {
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      if (isSignup) await signUpEmail(name, email, password);
      else await signInEmail(email, password);
      // Navigation is handled by the auth gate once the user state updates.
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.logo}>🟠</Text>
            <Text style={[styles.title, { color: palette.text }]}>PulseTag</Text>
            <Text style={[styles.subtitle, { color: palette.textMuted }]}>
              Never let food expire unnoticed.
            </Text>
          </View>

          <View style={styles.form}>
            {isSignup ? (
              <TextField
                label="Name"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                textContentType="name"
                placeholder="Your name"
              />
            ) : null}
            <TextField
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              textContentType="emailAddress"
              placeholder="you@example.com"
            />
            <TextField
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              textContentType={isSignup ? 'newPassword' : 'password'}
              placeholder="••••••••"
              error={error}
            />

            <Button
              label={isSignup ? 'Create account' : 'Sign in'}
              onPress={submit}
              loading={loading}
            />

            <Pressable onPress={() => setMode(isSignup ? 'signin' : 'signup')}>
              <Text style={[styles.switch, { color: palette.primary }]}>
                {isSignup
                  ? 'Already have an account? Sign in'
                  : "New here? Create an account"}
              </Text>
            </Pressable>
          </View>

          {/* Apple / Google sign-in: deferred until OAuth providers are
              configured in the Firebase console + native build. */}
          <Text style={[styles.note, { color: palette.textMuted }]}>
            Apple & Google sign-in coming soon.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.xxl },
  header: { alignItems: 'center', gap: spacing.xs },
  logo: { fontSize: 56 },
  title: { fontSize: fontSize.xxl, fontWeight: '800' },
  subtitle: { fontSize: fontSize.md },
  form: { gap: spacing.md },
  switch: { textAlign: 'center', fontSize: fontSize.sm, fontWeight: '600', marginTop: spacing.sm },
  note: { textAlign: 'center', fontSize: fontSize.xs },
});
