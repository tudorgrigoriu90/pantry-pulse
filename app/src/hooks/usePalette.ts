import { useColorScheme } from 'react-native';
import { darkPalette, lightPalette, type Palette } from '@/constants/theme';

/** Returns the active palette, following the system light/dark preference. */
export function usePalette(): Palette {
  return useColorScheme() === 'dark' ? darkPalette : lightPalette;
}
