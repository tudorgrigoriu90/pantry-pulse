import { create } from 'zustand';
import { subscribeContainers } from '@/services/containers';
import { subscribeProducts } from '@/services/products';
import type { Container, Product } from '@/types/models';

export interface ProductWithContainer extends Product {
  containerId: string;
}

interface PantryState {
  uid: string | null;
  containers: Container[];
  productsByContainer: Record<string, Product[]>;
  loading: boolean;
  error: string | null;
}

export const usePantryStore = create<PantryState>(() => ({
  uid: null,
  containers: [],
  productsByContainer: {},
  loading: false,
  error: null,
}));

// Subscription handles live at module scope (the store is a singleton).
let unsubContainers: (() => void) | null = null;
const productUnsubs = new Map<string, () => void>();

/** Begin live syncing the signed-in user's pantry. Idempotent per uid. */
export function startPantry(uid: string): void {
  if (usePantryStore.getState().uid === uid) return;
  stopPantry();
  usePantryStore.setState({ uid, loading: true, error: null });

  unsubContainers = subscribeContainers(
    uid,
    (containers) => {
      const liveIds = new Set(containers.map((c) => c.id));

      // Drop listeners (and cached products) for removed containers.
      for (const [cid, unsub] of productUnsubs) {
        if (!liveIds.has(cid)) {
          unsub();
          productUnsubs.delete(cid);
          usePantryStore.setState((s) => {
            const next = { ...s.productsByContainer };
            delete next[cid];
            return { productsByContainer: next };
          });
        }
      }

      // Add listeners for newly-seen containers.
      for (const c of containers) {
        if (productUnsubs.has(c.id)) continue;
        const unsub = subscribeProducts(uid, c.id, (products) => {
          usePantryStore.setState((s) => ({
            productsByContainer: { ...s.productsByContainer, [c.id]: products },
          }));
        });
        productUnsubs.set(c.id, unsub);
      }

      usePantryStore.setState({ containers, loading: false });
    },
    (error) => usePantryStore.setState({ error: error.message, loading: false }),
  );
}

/** Tear down all listeners (on sign-out). */
export function stopPantry(): void {
  unsubContainers?.();
  unsubContainers = null;
  for (const unsub of productUnsubs.values()) unsub();
  productUnsubs.clear();
  usePantryStore.setState({
    uid: null,
    containers: [],
    productsByContainer: {},
    loading: false,
  });
}

/** Flatten the per-container product map into one list, tagging each with its container. */
export function flattenProducts(
  productsByContainer: Record<string, Product[]>,
): ProductWithContainer[] {
  const out: ProductWithContainer[] = [];
  for (const [containerId, products] of Object.entries(productsByContainer)) {
    for (const p of products) out.push({ ...p, containerId });
  }
  return out;
}
