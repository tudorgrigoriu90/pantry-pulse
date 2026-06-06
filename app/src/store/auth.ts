import { create } from 'zustand';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';

interface AuthState {
  user: User | null;
  /** True until the first auth state callback fires (avoids a sign-in flash). */
  initializing: boolean;
}

export const useAuthStore = create<AuthState>(() => ({
  user: null,
  initializing: true,
}));

// Subscribe once at module load; persistence (AsyncStorage) restores sessions.
onAuthStateChanged(auth, (user) => {
  useAuthStore.setState({ user, initializing: false });
});
