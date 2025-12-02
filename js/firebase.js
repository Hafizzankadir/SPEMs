import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously, signInWithCustomToken } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

let app;
let db;
let auth;
let userId = 'anon';
let isAuthReady = false;

// --- Firebase Init ---
export async function initFirebase() {
    try {
        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};

        if (!firebaseConfig || Object.keys(firebaseConfig).length === 0) {
            console.warn("Firebase config not found or is empty. Running anonymously.");
        }

        app = initializeApp(firebaseConfig);
        db = getFirestore(app);
        auth = getAuth(app);

        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
            await signInWithCustomToken(auth, __initial_auth_token);
        } else {
            await signInAnonymously(auth);
        }

        userId = auth.currentUser?.uid || 'anon-user-' + crypto.randomUUID();
        isAuthReady = true;
        console.log("Firebase initialized. User ID:", userId);
    } catch (error) {
        console.error("Error during Firebase initialization or sign-in:", error);
    }
}
