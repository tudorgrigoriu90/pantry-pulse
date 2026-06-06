import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  DEFAULT_SETTINGS,
  type UserProfile,
  type UserSettings,
} from '@/types/models';

function userDoc(uid: string) {
  return doc(db, 'users', uid);
}

/**
 * Creates the user document (profile + settings) on first sign-in. Safe to call
 * repeatedly — it only writes when the doc doesn't yet exist.
 */
export async function ensureUserDoc(uid: string, profile: UserProfile): Promise<void> {
  const ref = userDoc(uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return;
  await setDoc(ref, { profile, settings: DEFAULT_SETTINGS });
}

export async function updateSettings(
  uid: string,
  patch: Partial<UserSettings>,
): Promise<void> {
  // Dotted field paths patch individual settings without overwriting the whole
  // map. Firestore's UpdateData type can't express dynamic dotted keys, so we
  // build a plain object and pass it through the field-path update overload.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updates: Record<string, any> = {};
  for (const [key, value] of Object.entries(patch)) {
    updates[`settings.${key}`] = value;
  }
  await updateDoc(userDoc(uid), updates);
}

export async function getSettings(uid: string): Promise<UserSettings> {
  const snap = await getDoc(userDoc(uid));
  const data = snap.data() as { settings?: UserSettings } | undefined;
  return { ...DEFAULT_SETTINGS, ...(data?.settings ?? {}) };
}
