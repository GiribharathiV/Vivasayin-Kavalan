
import admin from 'firebase-admin';

// Check if the app is already initialized to prevent errors in hot-reloading environments
if (!admin.apps.length) {
  try {
    console.log('[Firebase Admin] Initializing...');
    // Initialize with Application Default Credentials
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
    console.log('[Firebase Admin] Initialization successful.');
  } catch (error) {
    console.error('[Firebase Admin] Initialization error:', error);
    // Note: In a deployed environment, this often means the service account lacks permissions
    // or GOOGLE_APPLICATION_CREDENTIALS env var isn't set correctly for local/custom environments.
  }
}

// Export the initialized admin database instance
export const adminDb = admin.firestore();
