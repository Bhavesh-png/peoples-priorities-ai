import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  type QueryConstraint,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './index';
import type { Suggestion, User, PriorityProject, Notification } from '@/types';

// ── Collection refs ─────────────────────────────────────────
export const Collections = {
  users: 'users',
  suggestions: 'suggestions',
  priorities: 'priorities',
  projects: 'projects',
  notifications: 'notifications',
  analytics: 'analytics',
  governmentData: 'governmentData',
  chatHistory: 'chatHistory',
} as const;

// ── Suggestions ─────────────────────────────────────────────
export async function addSuggestion(data: Omit<Suggestion, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const ref = await addDoc(collection(db, Collections.suggestions), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateSuggestion(id: string, data: Partial<Suggestion>): Promise<void> {
  await updateDoc(doc(db, Collections.suggestions, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function getSuggestion(id: string): Promise<Suggestion | null> {
  const snap = await getDoc(doc(db, Collections.suggestions, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Suggestion;
}

export async function querySuggestions(constraints: QueryConstraint[]): Promise<Suggestion[]> {
  const q = query(collection(db, Collections.suggestions), ...constraints);
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }) as Suggestion);
}

export function subscribeToSuggestions(
  constraints: QueryConstraint[],
  callback: (suggestions: Suggestion[]) => void
): Unsubscribe {
  const q = query(collection(db, Collections.suggestions), ...constraints);
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() }) as Suggestion));
  });
}

// ── Users ───────────────────────────────────────────────────
export async function getUser(uid: string): Promise<User | null> {
  const snap = await getDoc(doc(db, Collections.users, uid));
  if (!snap.exists()) return null;
  return snap.data() as User;
}

export async function updateUser(uid: string, data: Partial<User>): Promise<void> {
  await updateDoc(doc(db, Collections.users, uid), data);
}

// ── Priority Projects ───────────────────────────────────────
export async function getPriorityProjects(constituency?: string): Promise<PriorityProject[]> {
  const constraints: QueryConstraint[] = [orderBy('totalScore', 'desc'), limit(20)];
  if (constituency) constraints.unshift(where('constituency', '==', constituency));
  const q = query(collection(db, Collections.projects), ...constraints);
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }) as PriorityProject);
}

export async function addProject(data: Omit<PriorityProject, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, Collections.projects), data);
  return ref.id;
}

// ── Notifications ───────────────────────────────────────────
export function subscribeToNotifications(
  userId: string,
  callback: (notifications: Notification[]) => void
): Unsubscribe {
  const q = query(
    collection(db, Collections.notifications),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(20)
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() }) as Notification));
  });
}

export async function markNotificationRead(id: string): Promise<void> {
  await updateDoc(doc(db, Collections.notifications, id), { read: true });
}

// ── Analytics helpers ───────────────────────────────────────
export async function getAllSuggestionsForAnalytics(): Promise<Suggestion[]> {
  const snap = await getDocs(collection(db, Collections.suggestions));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }) as Suggestion);
}

export { where, orderBy, limit, onSnapshot, serverTimestamp };
