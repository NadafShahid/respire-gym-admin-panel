import { initializeApp, getApp, getApps } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { firebaseConfig } from '../firebase';

const SECONDARY_APP_NAME = 'RespireMemberCreatorApp';

/**
 * Creates a real Firebase Authentication account for a Gym Member without signing out the Admin.
 * Uses an isolated secondary Firebase App instance.
 */
export async function createMemberAuthAccount(email, password) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPass = (password || '').trim();

  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Please provide a valid email address for the member account.');
  }
  if (!cleanPass || cleanPass.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  let secondaryApp;
  try {
    if (getApps().some((app) => app.name === SECONDARY_APP_NAME)) {
      secondaryApp = getApp(SECONDARY_APP_NAME);
    } else {
      secondaryApp = initializeApp(firebaseConfig, SECONDARY_APP_NAME);
    }
  } catch {
    secondaryApp = initializeApp(firebaseConfig, `${SECONDARY_APP_NAME}_${Date.now()}`);
  }

  const secondaryAuth = getAuth(secondaryApp);

  try {
    const cred = await createUserWithEmailAndPassword(secondaryAuth, cleanEmail, cleanPass);
    const user = cred.user;

    // Immediately sign out secondary auth so the admin session stays untouched
    await signOut(secondaryAuth).catch(() => {});

    return {
      uid: user.uid,
      email: user.email,
    };
  } catch (error) {
    await signOut(secondaryAuth).catch(() => {});
    if (error.code === 'auth/email-already-in-use') {
      throw new Error(`A Firebase account already exists for ${cleanEmail}. Please use another email address.`);
    } else if (error.code === 'auth/invalid-email') {
      throw new Error('The email address format is invalid.');
    } else if (error.code === 'auth/weak-password') {
      throw new Error('The password is too weak. Please use at least 6 characters.');
    } else {
      throw new Error(error.message || 'Failed to create member authentication account.');
    }
  }
}
