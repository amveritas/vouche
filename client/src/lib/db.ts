import { init } from '@instantdb/react';
import schema from '../../../instant.schema';

const APP_ID = '7c5b4db0-3aed-4248-b3f9-eba5b5f8321c';

let db: any;
try {
  console.log('Initializing InstantDB with App ID:', APP_ID);
  db = init({ appId: APP_ID, schema });
  console.log('InstantDB initialized successfully');
  
  // Don't modify useConnectionStatus - let InstantDB handle it internally
  // The error is likely from cached code calling it incorrectly
} catch (error) {
  console.error('Failed to initialize InstantDB:', error);
  // Create a mock db object to prevent crashes
  db = {
    useQuery: () => ({ data: null, isLoading: false, error: error }),
    transact: () => {},
    tx: {},
  };
}

export { db };

