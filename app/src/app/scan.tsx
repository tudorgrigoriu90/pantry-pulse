import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '@/components/Button';
import { fontSize, spacing } from '@/constants/theme';
import { lookupBarcode } from '@/lib/openfoodfacts';
import { usePalette } from '@/hooks/usePalette';
import { useScanStore } from '@/store/scan';

export default function ScanScreen() {
  const palette = usePalette();
  const router = useRouter();
  const setResult = useScanStore((s) => s.setResult);
  const [permission, requestPermission] = useCameraPermissions();
  const [busy, setBusy] = useState(false);
  const handled = useRef(false);

  async function onScanned(data: string) {
    if (handled.current) return;
    handled.current = true;
    setBusy(true);
    const lookup = await lookupBarcode(data);
    setResult({ barcode: data, lookup });
    router.back();
  }

  if (!permission) {
    return (
      <View style={[styles.center, { backgroundColor: '#000' }]}>
        <ActivityIndicator color="#fff" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: palette.background, padding: spacing.xl }]}>
        <Ionicons name="camera-outline" size={48} color={palette.textMuted} />
        <Text style={[styles.permTitle, { color: palette.text }]}>Camera access needed</Text>
        <Text style={[styles.permText, { color: palette.textMuted }]}>
          PulseTag uses the camera to scan product barcodes.
        </Text>
        <Button label="Grant access" onPress={requestPermission} style={{ alignSelf: 'stretch' }} />
        <Button label="Cancel" variant="ghost" onPress={() => router.back()} style={{ alignSelf: 'stretch' }} />
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.flex}>
      <CameraView
        style={StyleSheet.absoluteFill}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'],
        }}
        onBarcodeScanned={busy ? undefined : ({ data }) => onScanned(data)}
      />
      <SafeAreaView style={styles.overlay}>
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} hitSlop={12} style={styles.closeBtn}>
            <Ionicons name="close" size={28} color="#fff" />
          </Pressable>
        </View>
        <View style={styles.reticle} />
        <Text style={styles.hint}>{busy ? 'Looking up product…' : 'Point at a barcode'}</Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  permTitle: { fontSize: fontSize.lg, fontWeight: '700' },
  permText: { fontSize: fontSize.sm, textAlign: 'center' },
  overlay: { flex: 1, justifyContent: 'space-between', alignItems: 'center' },
  topBar: { width: '100%', flexDirection: 'row', justifyContent: 'flex-end', padding: spacing.lg },
  closeBtn: { padding: spacing.xs },
  reticle: {
    width: 260,
    height: 160,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.9)',
    borderRadius: 16,
  },
  hint: {
    color: '#fff',
    fontSize: fontSize.md,
    fontWeight: '600',
    marginBottom: spacing.xxl,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
  },
});
