import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  User,
} from 'firebase/auth';
import {
  doc,
  Firestore,
  getDocFromServer,
  getFirestore,
} from 'firebase/firestore';
import appletFirebaseConfig from '../../firebase-applet-config.json';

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

interface ResolvedFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
  firestoreDatabaseId?: string;
}

function resolveFirebaseConfig(): ResolvedFirebaseConfig | null {
  const envApiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim();
  const envProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim();
  const envAuthDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim();
  const envAppId = import.meta.env.VITE_FIREBASE_APP_ID?.trim();

  // 1. Prefer explicit VITE_FIREBASE_* environment variables when provided
  if (envApiKey && envProjectId && envAuthDomain && envAppId) {
    return {
      apiKey: envApiKey,
      authDomain: envAuthDomain,
      projectId: envProjectId,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || undefined,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || undefined,
      appId: envAppId,
      firestoreDatabaseId: import.meta.env.VITE_FIREBASE_DATABASE_ID?.trim() || undefined,
    };
  }

  // 2. Fallback to provisioned firebase-applet-config.json when available
  const cfg = appletFirebaseConfig as Partial<ResolvedFirebaseConfig> | undefined;
  if (
    cfg &&
    cfg.apiKey &&
    cfg.projectId &&
    cfg.projectId !== 'remixed-project-id' &&
    cfg.authDomain &&
    cfg.appId
  ) {
    return {
      apiKey: cfg.apiKey,
      authDomain: cfg.authDomain,
      projectId: cfg.projectId,
      storageBucket: cfg.storageBucket,
      messagingSenderId: cfg.messagingSenderId,
      appId: cfg.appId,
      firestoreDatabaseId: cfg.firestoreDatabaseId,
    };
  }

  return null;
}

const resolvedConfig = resolveFirebaseConfig();

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (resolvedConfig) {
  try {
    app = getApps().length > 0 ? getApps()[0] : initializeApp(resolvedConfig);
    auth = getAuth(app);
    db = resolvedConfig.firestoreDatabaseId
      ? getFirestore(app, resolvedConfig.firestoreDatabaseId)
      : getFirestore(app);
  } catch (error) {
    console.error('Firebase initialization failed; falling back to local mode.', error);
    app = null;
    auth = null;
    db = null;
  }
}

export const isFirebaseConfigured = Boolean(app && auth && db);
export { app, auth, db };

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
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

/**
 * Startup connectivity validation against Firestore.
 */
async function testConnection(): Promise<void> {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined' && isFirebaseConfigured) {
  void testConnection();
  if (auth) {
    void getRedirectResult(auth).catch(() => {
      // Ignore empty/cancelled redirect results on boot
    });
  }
}

export interface GoogleSignInResult {
  user: User | null;
  redirected?: boolean;
  message?: string;
}

export async function signInWithGoogleSmart(): Promise<GoogleSignInResult> {
  if (!auth || !isFirebaseConfigured) {
    return {
      user: null,
      message: 'Configure as chaves do Firebase para ativar o login.',
    };
  }

  try {
    const result = await signInWithPopup(auth, googleProvider);
    return { user: result.user };
  } catch (error: unknown) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: string }).code)
        : '';

    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return { user: null };
    }

    // Fallback for mobile standalone PWAs / APKs where popups are blocked
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      try {
        await signInWithRedirect(auth, googleProvider);
        return { user: null, redirected: true };
      } catch {
        return {
          user: null,
          message:
            'O popup de login foi bloqueado neste modo. Permita popups ou abra pelo navegador para conectar sua conta Google.',
        };
      }
    }

    if (code === 'auth/network-request-failed') {
      return {
        user: null,
        message: 'Sem conexão com a internet no momento. Seus dados continuam salvos no aparelho.',
      };
    }

    return {
      user: null,
      message: 'Não foi possível concluir o login com Google agora. Tente novamente.',
    };
  }
}

export async function signOutFromGoogle(): Promise<void> {
  if (!auth) return;
  await firebaseSignOut(auth);
}
