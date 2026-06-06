import AsyncStorage from '@react-native-async-storage/async-storage';
import { categoryFromOpenFoodFacts } from '@/constants/categories';
import type { ProductCategory } from '@/types/models';

/**
 * Open Food Facts lookup (PRD US-020). Free, ~3M+ products, good EU coverage.
 * Results are cached in AsyncStorage so previously-scanned barcodes resolve
 * offline (NFR: "Offline + barcode cache").
 */

export interface ProductLookup {
  barcode: string;
  name: string | null;
  brand: string | null;
  category: ProductCategory;
  imageUrl: string | null;
}

const API_BASE = 'https://world.openfoodfacts.org/api/v2/product';
const FIELDS = 'product_name,brands,categories_tags,image_url';
const CACHE_PREFIX = 'off:';
const REQUEST_TIMEOUT_MS = 3000; // PRD NFR: scan → result < 3s

interface OffResponse {
  status: number;
  product?: {
    product_name?: string;
    brands?: string;
    categories_tags?: string[];
    image_url?: string;
  };
}

async function readCache(barcode: string): Promise<ProductLookup | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_PREFIX + barcode);
    return raw ? (JSON.parse(raw) as ProductLookup) : null;
  } catch {
    return null;
  }
}

async function writeCache(lookup: ProductLookup): Promise<void> {
  try {
    await AsyncStorage.setItem(CACHE_PREFIX + lookup.barcode, JSON.stringify(lookup));
  } catch {
    // Caching is best-effort.
  }
}

/**
 * Look up a barcode. Returns `null` when the product is unknown (so the caller
 * can fall back to manual entry). Network failures fall back to cache, then null.
 */
export async function lookupBarcode(barcode: string): Promise<ProductLookup | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(`${API_BASE}/${encodeURIComponent(barcode)}.json?fields=${FIELDS}`, {
      signal: controller.signal,
      headers: {
        // OFF asks API users to identify themselves.
        'User-Agent': 'PulseTag/1.0 (contact@pulsetag.app)',
      },
    });
    const data = (await res.json()) as OffResponse;
    if (data.status !== 1 || !data.product) {
      return await readCache(barcode);
    }
    const lookup: ProductLookup = {
      barcode,
      name: data.product.product_name?.trim() || null,
      brand: data.product.brands?.split(',')[0]?.trim() || null,
      category: categoryFromOpenFoodFacts(data.product.categories_tags),
      imageUrl: data.product.image_url || null,
    };
    await writeCache(lookup);
    return lookup;
  } catch {
    // Timeout or offline → try cache.
    return await readCache(barcode);
  } finally {
    clearTimeout(timeout);
  }
}
