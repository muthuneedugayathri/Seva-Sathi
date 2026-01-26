// Firebase Configuration (Replace with your own from Firebase Console)
const firebaseConfig = {
    apiKey: "AIzaSyBsoIkHBzaywLraevWwB6MCw4Z0lUaUp74",
    authDomain: "seva-sathi-deef7.firebaseapp.com",
    projectId: "seva-sathi-deef7",
    storageBucket: "seva-sathi-deef7.firebasestorage.app",
    messagingSenderId: "818356988581",
    appId: "1:818356988581:web:b6544b424713e76d72fb4c"
};

// Initialize Firebase with safety checks
if (!firebase.apps.length) {
    try {
        firebase.initializeApp(firebaseConfig);
        console.log("Seva Sathi: Firebase initialized successfully");
    } catch (e) {
        console.error("Seva Sathi: Firebase initialization failed:", e);
    }
} else {
    console.log("Seva Sathi: Firebase already initialized");
}

const db = firebase.firestore();
const auth = firebase.auth();

// Ensure these are globally accessible even if scripts load out of order
window.db = db;
window.auth = auth;
window.firebaseConfig = firebaseConfig;

console.log("Seva Sathi: Services ready (Auth: " + (auth ? "OK" : "ERR") + ", DB: " + (db ? "OK" : "ERR") + ")");
