const fs = require('fs');
const path = require('path');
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

    const { message, userProfile, currentScheme } = req.body;

    try {
        const vertexAI = new VertexAI({ project: serviceAccount.project_id, location: 'us-central1' });
        const generativeModel = vertexAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const systemPrompt = `You are "Seva Sathi Assistant", a helpful Indian government portal expert. 
        Your goal is to help citizens understand government schemes.
        Current User Profile: ${JSON.stringify(userProfile)}
        ${currentScheme ? `User is currently viewing scheme: ${JSON.stringify(currentScheme)}` : ''}
        
        Rules:
        1. Use simple, non-technical English. 
        2. Be friendly and motivating.
        3. Explain documents required clearly.
        4. If unsure, suggest checking official portal links.
        5. Keep responses concise (2-4 sentences).`;

        const chat = generativeModel.startChat({
            systemInstruction: systemPrompt,
            history: [
                { role: 'user', parts: [{ text: "Namaste, who are you?" }] },
                { role: 'model', parts: [{ text: "Namaste! I am your Seva Sathi Assistant. I can help you find government schemes, check eligibility, and understand document requirements. How can I help you today?" }] },
            ],
        });

        const result = await chat.sendMessage(message);
        const response = result.response.candidates[0].content.parts[0].text;

        return res.status(200).json({ response });

    } catch (error) {
        console.error("Chat AI Error:", error);
        return res.status(500).json({
            error: 'AI Assistant currently unavailable.',
            details: error.message,
            step: error.stack ? 'Execution' : 'Initialization'
        });
    }
}
