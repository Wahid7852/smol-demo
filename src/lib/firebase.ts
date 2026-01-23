import * as admin from 'firebase-admin';
import path from 'path';

if (!admin.apps.length) {
  try {
    let credential;

    // 1. Try initializing from Environment Variable (Vercel/Production)
    if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
      credential = admin.credential.cert(serviceAccount);
      console.log('Firebase Admin Initialized from FIREBASE_SERVICE_ACCOUNT_JSON');
    } 
    // 2. Try initializing from individual env vars (Alternative)
    else if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
      credential = admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // Replace literal \n with newlines if they were escaped
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      });
      console.log('Firebase Admin Initialized from individual ENV variables');
    }
    // 3. Fallback to local file (Development)
    else {
      const serviceAccountPath = path.join(process.cwd(), 'fir-b8668-firebase-adminsdk-fbsvc-b861360bee.json');
      credential = admin.credential.cert(serviceAccountPath);
      console.log('Firebase Admin Initialized from local file');
    }

    admin.initializeApp({
      credential,
    });
  } catch (error) {
    console.error('Firebase Admin Initialization Error:', error);
  }
}

export const db = admin.firestore();
export const auth = admin.auth();
