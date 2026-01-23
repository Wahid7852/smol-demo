import * as admin from 'firebase-admin';
import path from 'path';

if (!admin.apps.length) {
  try {
    const serviceAccountPath = path.join(process.cwd(), 'fir-b8668-firebase-adminsdk-fbsvc-b861360bee.json');
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccountPath),
    });
    console.log('Firebase Admin Initialized');
  } catch (error) {
    console.error('Firebase Admin Initialization Error:', error);
  }
}

export const db = admin.firestore();
export const auth = admin.auth();
