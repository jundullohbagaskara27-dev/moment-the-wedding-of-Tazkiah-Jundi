import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { EventConfig, GuestSubmission } from './types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

function normalizeTimestamp(value: unknown): string {
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as Timestamp).toDate === 'function'
  ) {
    return (value as Timestamp).toDate().toISOString();
  }
  if (typeof value === 'string' && value) {
    return value;
  }
  return new Date().toISOString();
}

export function subscribeSharedSubmissions(
  onUpdate: (items: GuestSubmission[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const path = 'submissions';
  const q = query(
    collection(db, path),
    orderBy('createdAt', 'desc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: GuestSubmission[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          guestName: typeof d.guestName === 'string' ? d.guestName : 'Tamu',
          wish: typeof d.wish === 'string' ? d.wish : '',
          framedImageUrl:
            typeof d.framedImageUrl === 'string' ? d.framedImageUrl : '',
          filterId: typeof d.filterId === 'string' ? d.filterId : 'asli',
          frameThemeId:
            typeof d.frameThemeId === 'string'
              ? d.frameThemeId
              : 'happy-wedding',
          layoutMode:
            typeof d.layoutMode === 'string' ? d.layoutMode : 'single-4-5',
          voiceNoteUrl:
            typeof d.voiceNoteUrl === 'string' && d.voiceNoteUrl.length > 0
              ? d.voiceNoteUrl
              : null,
          voiceDurationSec:
            typeof d.voiceDurationSec === 'number' ? d.voiceDurationSec : 0,
          createdAt: normalizeTimestamp(d.createdAt),
        };
      });
      onUpdate(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function createSharedSubmission(
  submission: Omit<GuestSubmission, 'createdAt'>
): Promise<GuestSubmission> {
  const docPath = `submissions/${submission.id}`;
  const safeImageUrl = submission.framedImageUrl.slice(0, 850000);
  const safeVoiceUrl =
    submission.voiceNoteUrl && submission.voiceNoteUrl.length <= 300000
      ? submission.voiceNoteUrl
      : null;

  const payload = {
    guestName: submission.guestName.trim().slice(0, 80),
    wish: submission.wish.trim().slice(0, 500),
    framedImageUrl: safeImageUrl,
    filterId: String(submission.filterId).slice(0, 30),
    frameThemeId: String(submission.frameThemeId).slice(0, 30),
    layoutMode:
      submission.layoutMode === 'grid-9-16' ||
      submission.layoutMode === 'single-4-3'
        ? submission.layoutMode
        : 'single-4-5',
    voiceNoteUrl: safeVoiceUrl,
    voiceDurationSec: Math.max(
      0,
      Math.min(60, Math.round(submission.voiceDurationSec || 0))
    ),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'submissions', submission.id), payload);
    return {
      ...submission,
      framedImageUrl: safeImageUrl,
      voiceNoteUrl: safeVoiceUrl,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function deleteSharedSubmission(id: string): Promise<void> {
  const docPath = `submissions/${id}`;
  try {
    await deleteDoc(doc(db, 'submissions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function fetchSharedEventConfig(): Promise<Partial<EventConfig> | null> {
  const docPath = 'event_config/main';
  try {
    const snap = await getDoc(doc(db, 'event_config', 'main'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      coupleNames:
        typeof d.coupleNames === 'string' ? d.coupleNames : undefined,
      monogram: typeof d.monogram === 'string' ? d.monogram : undefined,
      subtitle: typeof d.subtitle === 'string' ? d.subtitle : undefined,
      eventDate: typeof d.eventDate === 'string' ? d.eventDate : undefined,
      venue: typeof d.venue === 'string' ? d.venue : undefined,
      coverPhotoUrl:
        typeof d.coverPhotoUrl === 'string' || d.coverPhotoUrl === null
          ? d.coverPhotoUrl
          : undefined,
      qrCardShape: d.qrCardShape,
      qrCardColor: d.qrCardColor,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

export async function saveSharedEventConfig(cfg: EventConfig): Promise<void> {
  const docPath = 'event_config/main';
  const safeCover =
    cfg.coverPhotoUrl && cfg.coverPhotoUrl.length <= 400000
      ? cfg.coverPhotoUrl
      : null;
  try {
    await setDoc(doc(db, 'event_config', 'main'), {
      coupleNames: cfg.coupleNames.trim().slice(0, 80) || 'Tazkiah & Jundi',
      monogram: cfg.monogram.trim().slice(0, 12) || 'T & J',
      subtitle: cfg.subtitle.trim().slice(0, 140),
      eventDate: cfg.eventDate.trim().slice(0, 60) || '26 Desember 2026',
      venue: cfg.venue.trim().slice(0, 100),
      coverPhotoUrl: safeCover,
      qrCardShape: cfg.qrCardShape,
      qrCardColor: cfg.qrCardColor,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}
