// Real, permanent storage backend using Firebase Firestore — a free-tier
// cloud database. This file gives the exact same get/set/delete interface
// that Claude's artifact `window.storage` gave, so the rest of App.jsx
// didn't need to change at all — just this one file.
//
// SETUP (see DEPLOY.md for full details):
//   1. Create a free Firebase project at https://console.firebase.google.com
//   2. Create a Firestore database (production mode is fine)
//   3. Get your config object from Project settings → General → Your apps → Web app
//   4. Paste that config into firebaseConfig.js in this same folder

import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc, deleteDoc } from "firebase/firestore";
import { firebaseConfig } from "./firebaseConfig";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// All data lives in one Firestore collection called "assetdesk", one
// document per key (matching the key names already used throughout App.jsx,
// e.g. "assetdesk_assets", "assetdesk_tickets", "assetdesk_login_id").
const COLLECTION = "assetdesk";

export const storage = {
  // shared is accepted for compatibility with the old calls (`storage.get(key, true)`)
  // but ignored — everyone hitting this same Firebase project shares one database.
  async get(key, _shared) {
    const snap = await getDoc(doc(db, COLLECTION, key));
    if (!snap.exists()) {
      throw new Error(`Key "${key}" not found`);
    }
    return { key, value: snap.data().value, shared: !!_shared };
  },

  async set(key, value, _shared) {
    await setDoc(doc(db, COLLECTION, key), { value });
    return { key, value, shared: !!_shared };
  },

  async delete(key, _shared) {
    await deleteDoc(doc(db, COLLECTION, key));
    return { key, deleted: true, shared: !!_shared };
  },

  async list(prefix) {
    // Not used by App.jsx today, but included for completeness/future use.
    throw new Error("list() is not implemented in this Firebase-backed storage.");
  },
};
