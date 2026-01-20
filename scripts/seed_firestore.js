const admin = require("firebase-admin");
const serviceAccount = require("../service-account-key.json"); // User needs to provide this
const schemesData = require("../data/schemes_seed.json");

// Initialize Firebase Admin
// Note: In a real environment, you might use applicationDefault() 
// if running on Google Cloud, but for local scripts, a key is often needed.
// For this script to work, the user must download a service account key 
// from Firebase Console -> Project Settings -> Service Accounts.
try {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
} catch (e) {
    console.error("Error initializing Firebase. Make sure 'service-account-key.json' is in the root folder.");
    console.error(e);
    process.exit(1);
}

const db = admin.firestore();

async function seedDatabase() {
    const collectionRef = db.collection("schemes");

    console.log(`Starting seed of ${schemesData.length} schemes...`);

    let count = 0;
    for (const scheme of schemesData) {
        try {
            // Use 'id' from JSON as the document ID
            await collectionRef.doc(scheme.id).set(scheme);
            console.log(`Uploaded: ${scheme.title}`);
            count++;
        } catch (error) {
            console.error(`Failed to upload ${scheme.title}:`, error);
        }
    }

    console.log(`\nSuccessfully seeded ${count} schemes to Firestore.`);
}

seedDatabase();
