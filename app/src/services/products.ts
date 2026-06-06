import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Product } from '@/types/models';

export function productsCol(uid: string, containerId: string) {
  return collection(db, 'users', uid, 'containers', containerId, 'products');
}

function productDoc(uid: string, containerId: string, id: string) {
  return doc(db, 'users', uid, 'containers', containerId, 'products', id);
}

function fromDoc(id: string, data: DocumentData): Product {
  return { id, ...(data as Omit<Product, 'id'>) };
}

export function subscribeProducts(
  uid: string,
  containerId: string,
  onData: (products: Product[]) => void,
  onError?: (error: Error) => void,
): () => void {
  return onSnapshot(
    productsCol(uid, containerId),
    (snap) => onData(snap.docs.map((d) => fromDoc(d.id, d.data()))),
    onError,
  );
}

export type ProductInput = Pick<Product, 'name' | 'category' | 'expiryDate'> &
  Partial<Pick<Product, 'barcode' | 'quantity' | 'note' | 'openedAt'>>;

export async function addProduct(
  uid: string,
  containerId: string,
  input: ProductInput,
): Promise<string> {
  const ref = await addDoc(productsCol(uid, containerId), {
    name: input.name,
    barcode: input.barcode ?? null,
    category: input.category,
    expiryDate: input.expiryDate,
    openedAt: input.openedAt ?? null,
    quantity: input.quantity ?? 1,
    note: input.note ?? null,
    status: 'active',
    addedAt: Date.now(),
    usedAt: null,
  } satisfies Omit<Product, 'id'>);
  return ref.id;
}

export async function updateProduct(
  uid: string,
  containerId: string,
  id: string,
  patch: Partial<Omit<Product, 'id'>>,
): Promise<void> {
  await updateDoc(productDoc(uid, containerId, id), patch);
}

/** Mark a product used (a "save") or discarded (waste) — PRD US-051. */
export async function setProductStatus(
  uid: string,
  containerId: string,
  id: string,
  status: 'used' | 'discarded' | 'active',
): Promise<void> {
  await updateDoc(productDoc(uid, containerId, id), {
    status,
    usedAt: status === 'active' ? null : Date.now(),
  });
}

export async function deleteProduct(
  uid: string,
  containerId: string,
  id: string,
): Promise<void> {
  await deleteDoc(productDoc(uid, containerId, id));
}

/** Move a product to another container (PRD US-053) by copy + delete. */
export async function moveProduct(
  uid: string,
  fromContainerId: string,
  toContainerId: string,
  product: Product,
): Promise<void> {
  const { id, ...data } = product;
  const target = doc(productsCol(uid, toContainerId));
  await setDoc(target, data);
  await deleteProduct(uid, fromContainerId, id);
}
