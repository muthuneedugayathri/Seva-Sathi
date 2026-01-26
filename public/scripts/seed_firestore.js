const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Initialize Firebase Admin
// You need to download serviceAccountKey.json from Firebase Console
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function seedData() {
    const seedFile = path.join(__dirname, '../data/schemes.json');
    const schemes = JSON.parse(fs.readFileSync(seedFile, 'utf8'));

    const collectionRef = db.collection('schemes');

    console.log(`Starting to seed ${schemes.length} schemes...`);

    for (const scheme of schemes) {
        try {
            // Use the scheme ID as the document ID for consistency
            await collectionRef.doc(scheme.id.toString()).set(scheme);
            console.log(`✅ Seeded: ${scheme.name}`);
        } catch (error) {
            console.error(`❌ Error seeding ${scheme.name}:`, error);
        }
    }

    console.log('Seeding complete!');
}

seedData();
