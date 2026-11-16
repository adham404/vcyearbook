import "server-only";
import { getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

// Uses Application Default Credentials in production (Firebase Hosting / Cloud Functions)
// and FIRESTORE_EMULATOR_HOST + GCLOUD_PROJECT locally.
const app = getApps()[0] ?? initializeApp();

export const db = getFirestore(app);
