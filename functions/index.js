/**
 * Seva Sathi Backend - Cloud Functions
 * 
 * Implements:
 * 1. getSchemes: Fetches schemes matching user criteria
 * 2. Vertex AI Integration: (Placeholder) for simplifying text
 */

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { logger } = require("firebase-functions");
const admin = require("firebase-admin");
const { VertexAI } = require('@google-cloud/vertexai');

admin.initializeApp();

// Vertex AI Summarization Logic
async function summarizeSchemes(schemes, userProfile) {
    try {
        const vertexAI = new VertexAI({ project: process.env.GCLOUD_PROJECT, location: 'us-central1' });
        const generativeModel = vertexAI.getGenerativeModel({
            model: 'gemini-1.5-flash',
        });

        const prompt = `
        User Profile: Age ${userProfile.age}, Occupation ${userProfile.occupation}, Income ${userProfile.income}.
        Schemes Found: ${JSON.stringify(schemes.map(s => ({ name: s.name, benefit: s.benefit })))}

        Act as an expert government advisor. Provide a 2-sentence summary of why these schemes are the best fit for this user.
        Format: "Based on your profile, we recommend [Scheme Name] because [Benefit]. Additionally, [Another Scheme] offers [Benefit]."
        `;

        const resp = await generativeModel.generateContent(prompt);
        const text = resp.response.candidates[0].content.parts[0].text;
        return text;
    } catch (error) {
        logger.error("Vertex AI Error:", error);
        return "Discover personalized benefits from the government of India tailored to your profile.";
    }
}

// Real Firestore Implementation
exports.getSchemes = onCall(async (request) => {
    const { age, income, state, category, gender, occupation } = request.data;
    const db = admin.firestore();

    try {
        const schemesRef = db.collection('schemes');
        const snapshot = await schemesRef.get();

        const allSchemes = [];
        snapshot.forEach(doc => allSchemes.push(doc.data()));

        const matchedSchemes = allSchemes.filter(scheme => {
            // 1. Occupation Match
            const matchOccupation = !scheme.occupation || scheme.occupation.includes(occupation) || scheme.occupation.includes('All');

            // 2. Age Match
            const schemeMinAge = scheme.min_age || 0;
            const schemeMaxAge = scheme.max_age || 100;
            const matchAge = age >= schemeMinAge && age <= schemeMaxAge;

            // 3. Income Match (Scheme limit must be greater than user income)
            const matchIncome = !scheme.income_limit || income <= scheme.income_limit;

            return matchOccupation && matchAge && matchIncome;
        });

        // Generate AI Insight
        const aiInsight = await summarizeSchemes(matchedSchemes.slice(0, 2), { age, income, occupation });

        return {
            status: "success",
            count: matchedSchemes.length,
            schemes: matchedSchemes,
            aiInsight: aiInsight
        };

    } catch (error) {
        logger.error("Error fetching schemes", error);
        throw new HttpsError('internal', 'Unable to fetch schemes', error.message);
    }
});

