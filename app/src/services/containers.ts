import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Container } from '@/types/models';

export function containersCol(uid: string) {
  return collection(db, 'users', uid, 'containers');
}

function containerDoc(uid: string, id: string) {
  return doc(db, 'users', uid, 'containers', id);
}

export function subscribeContainers(
  uid: string,
  onData: (containers: Container[]) => void,
  onError?: (error: Error) => void,
): () => void {
  const q = query(containersCol(uid), orderBy('order', 'asc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Container, 'id'>) })));
    },
    onError,
  );
}

export type ContainerInput = Pick<Container, 'name' | 'emoji' | 'color'> & {
  order: number;
};

export async function createContainer(uid: string, input: ContainerInput): Promise<string> {
  const ref = await addDoc(containersCol(uid), {
    name: input.name,
    emoji: input.emoji,
    color: input.color,
    order: input.order,
    tagBleId: null,
  });
  return ref.id;
}

export async function updateContainer(
  uid: string,
  id: string,
  patch: Partial<Omit<Container, 'id'>>,
): Promise<void> {
  await updateDoc(containerDoc(uid, id), patch);
}

/** Deletes a container and all of its products. */
export async function deleteContainer(uid: string, id: string): Promise<void> {
  const productsSnap = await getDocs(collection(db, 'users', uid, 'containers', id, 'products'));
  const batch = writeBatch(db);
  productsSnap.forEach((p) => batch.delete(p.ref));
  batch.delete(containerDoc(uid, id));
  await batch.commit();
}

/** Persists a new ordering (PRD US-012 drag & drop). */
export async function reorderContainers(uid: string, orderedIds: string[]): Promise<void> {
  const batch = writeBatch(db);
  orderedIds.forEach((id, index) => batch.update(containerDoc(uid, id), { order: index }));
  await batch.commit();
}
