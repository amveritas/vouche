import { init } from '@instantdb/react';
import schema from '../../instant.schema';
import rules from '../../instant.perms';

const APP_ID = '7c5b4db0-3aed-4248-b3f9-eba5b5f8321c';

let db: any;
try {
  db = init({ 
    appId: APP_ID, 
    schema,
    rules,
  });
  console.log('✅ InstantDB initialized successfully');
  console.log('🔵 db.auth available:', !!db.auth);
  console.log('🔵 db.auth.sendMagicCode available:', typeof db.auth?.sendMagicCode === 'function');
} catch (error) {
  console.error('❌ Failed to initialize InstantDB:', error);
  // Create a mock db object to prevent crashes
  db = {
    useQuery: () => ({ data: null, isLoading: false, error: error }),
    transact: () => {},
    tx: {},
    useConnectionStatus: () => 'errored',
    auth: {
      signOut: () => {},
      sendMagicCode: () => Promise.resolve(),
      signInWithMagicCode: () => Promise.resolve(),
    },
    useAuth: () => ({ user: null, isLoading: false }),
    SignedIn: ({ children }: any) => children,
    SignedOut: ({ children }: any) => children,
  };
  console.log('⚠️ Using fallback mock db object');
}

export { db };
