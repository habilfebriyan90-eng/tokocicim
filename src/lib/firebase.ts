import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import appletConfig from '../../firebase-applet-config.json';

const envApiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '';
const envAuthDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '';
const envProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '';
const envAppId = import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '';
const envStorageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '';
const envMessagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '';
const envDatabaseId = import.meta.env.VITE_FIREBASE_DATABASE_ID?.trim() || '';

const isUsingExternalProject =
  Boolean(envProjectId) && envProjectId !== appletConfig.projectId;

const firebaseConfig = {
  apiKey: envApiKey || appletConfig.apiKey,
  authDomain: envAuthDomain || appletConfig.authDomain,
  projectId: envProjectId || appletConfig.projectId,
  appId: envAppId || appletConfig.appId,
  storageBucket:
    envStorageBucket || (isUsingExternalProject ? undefined : appletConfig.storageBucket),
  messagingSenderId:
    envMessagingSenderId ||
    (isUsingExternalProject ? undefined : appletConfig.messagingSenderId),
};

const databaseId =
  envDatabaseId || (isUsingExternalProject ? undefined : appletConfig.firestoreDatabaseId);

export const activeFirebaseInfo = {
  projectId: firebaseConfig.projectId,
  authDomain: firebaseConfig.authDomain,
  databaseId: databaseId || '(default)',
  isUsingExternalProject,
};

const app = initializeApp(firebaseConfig);

// Pass explicit firestoreDatabaseId when configured (AI Studio Enterprise DB).
export const db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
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
  path: string | null,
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

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

export function parsePriceToNumber(priceText: string): {
  price: number;
  isRange: boolean;
} {
  const cleaned = priceText.trim();
  const isRange =
    /[–\-+]/.test(cleaned) ||
    /harga/i.test(cleaned) ||
    /fh/i.test(cleaned) ||
    /menyusul/i.test(cleaned);
  const kMatch = cleaned.match(/(\d+(?:[.,]\d+)?)\s*k/i);
  if (kMatch) {
    const val = parseFloat(kMatch[1].replace(',', '.'));
    if (!Number.isNaN(val)) {
      return {
        price: Math.round(val * 1000),
        isRange,
      };
    }
  }
  const numOnly = cleaned.replace(/[^\d]/g, '');
  if (numOnly.length > 0 && !isRange) {
    return { price: parseInt(numOnly, 10), isRange: false };
  }
  return { price: 0, isRange: true };
}

export function formatRupiah(amount: number): string {
  if (!amount || amount <= 0) return 'Tanya admin';
  return 'Rp' + amount.toLocaleString('id-ID');
}

export function formatCompactK(amount: number): string {
  if (!amount || amount <= 0) return 'Tanya admin';
  if (amount % 1000 === 0) {
    return `${amount / 1000}K`;
  }
  return formatRupiah(amount);
}
