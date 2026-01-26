const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const { VertexAI } = require('@google-cloud/vertexai');

// Robust path resolution for Vercel environment
let serviceAccount;
try {
    const keyPath = path.join(__dirname, 'serviceAccountKey.json');
    if (fs.existsSync(keyPath)) {
        serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
    } else {
        const rootKeyPath = path.join(process.cwd(), 'api', 'serviceAccountKey.json');
        if (fs.existsSync(rootKeyPath)) {
            serviceAccount = JSON.parse(fs.readFileSync(rootKeyPath, 'utf8'));
        }
    }
} catch (e) {
    console.error("Failed to load service account key:", e.message);
}

if (!admin.apps.length && serviceAccount) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}

const db = admin.firestore();

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    if (!serviceAccount) {
        return res.status(500).json({
            error: 'AI Config Missing',
            details: 'Service account key could not be loaded from filesystem.',
            step: 'Initialization'
        });
    }

    const { age, income, state: userState, category, gender, occupation, id } = req.body;
    const schemesRef = db.collection('schemes');

    try {
        // Support for fetching a single scheme by ID
        if (id) {
            let idSnapshot = await schemesRef.where('id', '==', id).limit(1).get();
            if (idSnapshot.empty && !isNaN(id)) {
                idSnapshot = await schemesRef.where('id', '==', parseInt(id)).limit(1).get();
            }

            if (idSnapshot.empty) {
                const docId = id.toString();
                const docSnapshot = await schemesRef.doc(docId).get();
                if (!docSnapshot.exists) {
                    return res.status(404).json({ error: 'Scheme not found' });
                }
                return res.status(200).json({ status: "success", scheme: docSnapshot.data() });
            }
            return res.status(200).json({ status: "success", scheme: idSnapshot.docs[0].data() });
        }

        const snapshot = await schemesRef.get();
        const allSchemes = [];
        snapshot.forEach(doc => allSchemes.push(doc.data()));

        const matchedSchemes = allSchemes.filter(scheme => {
            // Basic eligibility filter
            const matchOccupation = !occupation || !scheme.occupation || scheme.occupation.includes(occupation) || scheme.occupation.includes('All');
            const schemeMinAge = scheme.min_age || 0;
            const schemeMaxAge = scheme.max_age || 100;
            const matchAge = age === undefined || (age >= schemeMinAge && age <= schemeMaxAge);
            const matchIncome = income === undefined || !scheme.income_limit || income <= scheme.income_limit;

            // State filter: Matches user's state OR is a Central scheme
            const matchState = !userState || scheme.state === "Central" || scheme.state === userState;

            return matchOccupation && matchAge && matchIncome && matchState;
        });

        // Priority Sorting: State-specific schemes first, then Central
        matchedSchemes.sort((a, b) => {
            if (a.state === userState && b.state !== userState) return -1;
            if (a.state !== userState && b.state === userState) return 1;
            return 0;
        });

        // Generate AI Insight
        let aiInsight = "Discover personalized benefits from the government of India tailored to your profile.";
        try {
            const vertexAI = new VertexAI({ project: serviceAccount.project_id, location: 'us-central1' });
            const generativeModel = vertexAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

            const insightInputs = { age, occupation, userState, income };
            const prompt = `User Profile: ${JSON.stringify(insightInputs)}. Schemes: ${JSON.stringify(matchedSchemes.slice(0, 2).map(s => s.name))}. Give a 1-sentence recommendation based on their state and eligibility for these schemes.`;
            const resp = await generativeModel.generateContent(prompt);
            aiInsight = resp.response.candidates[0].content.parts[0].text;
        } catch (aiErr) {
            console.error("AI Error:", aiErr);
        }

        return res.status(200).json({
            status: "success",
            userState: userState,
            totalInDb: allSchemes.length,
            count: matchedSchemes.length,
            schemes: matchedSchemes,
            aiInsight: aiInsight
        });

    } catch (error) {
        console.error("API Error:", error);
        return res.status(500).json({ error: 'Internal Server Error', details: error.message });
    }
}
