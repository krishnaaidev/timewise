import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  getDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebaseClient';
import { UserProfile } from '../types/auth';
import {
  ExamCountdown,
  FocusSessionLog,
  RecurringSlot,
  ScheduleException,
  Subject,
} from '../types/timetable';

export async function saveUserProfileToFirestore(profile: UserProfile): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    await setDoc(doc(db, 'users', profile.id), profile, { merge: true });
  } catch (e) {
    console.warn('Firestore saveUserProfile error:', e);
  }
}

export async function fetchUserProfileFromFirestore(uid: string): Promise<UserProfile | null> {
  if (!isFirebaseConfigured || !db) return null;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  } catch {
    return null;
  }
}

export async function upsertUserSubdoc(
  uid: string,
  subcollection: 'subjects' | 'recurring_slots' | 'schedule_exceptions' | 'exams' | 'focus_sessions',
  docId: string,
  data: Record<string, any>
): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    // Strip undefined fields for Firestore compatibility
    const cleanData = Object.fromEntries(
      Object.entries(data).filter(([, v]) => v !== undefined)
    );
    await setDoc(doc(db, 'users', uid, subcollection, docId), cleanData, { merge: true });
  } catch (e) {
    console.warn(`Firestore upsert ${subcollection}/${docId} error:`, e);
  }
}

export async function deleteUserSubdoc(
  uid: string,
  subcollection: 'subjects' | 'recurring_slots' | 'schedule_exceptions' | 'exams' | 'focus_sessions',
  docId: string
): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    await deleteDoc(doc(db, 'users', uid, subcollection, docId));
  } catch (e) {
    console.warn(`Firestore delete ${subcollection}/${docId} error:`, e);
  }
}

export async function fetchUserTimetableFromFirestore(uid: string): Promise<{
  subjects: Subject[];
  recurringSlots: RecurringSlot[];
  exceptions: ScheduleException[];
  exams: ExamCountdown[];
  focusLogs: FocusSessionLog[];
} | null> {
  if (!isFirebaseConfigured || !db) return null;
  try {
    const [subSnap, slotSnap, excSnap, examSnap, focusSnap] = await Promise.all([
      getDocs(collection(db, 'users', uid, 'subjects')),
      getDocs(collection(db, 'users', uid, 'recurring_slots')),
      getDocs(collection(db, 'users', uid, 'schedule_exceptions')),
      getDocs(collection(db, 'users', uid, 'exams')),
      getDocs(collection(db, 'users', uid, 'focus_sessions')),
    ]);

    return {
      subjects: subSnap.docs.map((d) => d.data() as Subject),
      recurringSlots: slotSnap.docs.map((d) => d.data() as RecurringSlot),
      exceptions: excSnap.docs.map((d) => d.data() as ScheduleException),
      exams: examSnap.docs.map((d) => d.data() as ExamCountdown),
      focusLogs: focusSnap.docs.map((d) => d.data() as FocusSessionLog),
    };
  } catch (e) {
    console.warn('Firestore fetchUserTimetable error:', e);
    return null;
  }
}
