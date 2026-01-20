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

// Real Firestore Implementation
exports.getSchemes = onCall(async (request) => {
    const { age, income, state, category, gender } = request.data;
    const db = admin.firestore();

    // Complex queries in Firestore require Composite Indexes.
    // For this prototype, we'll fetch 'potential' matches based on State 
    // and filter the rest in memory to avoid index explosion.

    try {
        const schemesRef = db.collection('schemes');
        const snapshot = await schemesRef.get(); // Fetch all (small dataset) or optimize query

        const allSchemes = [];
        snapshot.forEach(doc => allSchemes.push(doc.data()));

        const matchedSchemes = allSchemes.filter(scheme => {
            // 1. State Match (Specific State OR 'All India')
            const matchState = scheme.state === 'All India' || scheme.state === state;

            // 2. Age Match
            const schemeMinAge = scheme.min_age || 0;
            const schemeMaxAge = scheme.max_age || 100;
            const matchAge = age >= schemeMinAge && age <= schemeMaxAge;

            // 3. Gender Match
            const matchGender = !scheme.gender || scheme.gender.includes(gender) || scheme.gender.includes('All');

            // 4. Income Match (Scheme limit must be greater than user income)
            const matchIncome = !scheme.income_limit || income <= scheme.income_limit;

            return matchState && matchAge && matchGender && matchIncome;
        });

        // Vertex AI Placeholder
        // const summary = await summarizeSchemes(matchedSchemes);

        return {
            status: "success",
            count: matchedSchemes.length,
            schemes: matchedSchemes
        };

    } catch (error) {
        logger.error("Error fetching schemes", error);
        throw new HttpsError('internal', 'Unable to fetch schemes', error.message);
    }
});
