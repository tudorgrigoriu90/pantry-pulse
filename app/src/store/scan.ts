import { create } from 'zustand';
import type { ProductLookup } from '@/lib/openfoodfacts';

interface ScanResult {
  barcode: string;
  lookup: ProductLookup | null;
}

interface ScanState {
  /** The most recent scan, consumed by the add-product form. */
  result: ScanResult | null;
  setResult: (result: ScanResult) => void;
  clear: () => void;
}

/** Transient hand-off channel from the scanner screen back to the add form. */
export const useScanStore = create<ScanState>((set) => ({
  result: null,
  setResult: (result) => set({ result }),
  clear: () => set({ result: null }),
}));
