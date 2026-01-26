# Seva Sathi - AI-Powered Government Scheme Finder 🇮🇳

> **"Your Compass to Government Benefits"**

Seva Sathi is a high-fidelity, AI-integrated portal designed to simplify the discovery of Indian Government welfare schemes. By combining a premium cinematic UI with advanced AI recommendations, it helps citizens find the most relevant benefits based on their age, location, income, and occupation.

## 🚀 Live Portal
**[Explore Seva Sathi](https://auto-gover.vercel.app)**  
*(Optimized for Vercel Serverless Architecture)*

## ✨ Core Features
*   **AI-Driven Insights:** Powered by **Google Gemini 1.5 Flash**, providing personalized explanations for why a scheme fits your profile.
*   **Intelligent Search:** Robust filtering across 50+ central and state-specific schemes (AP, TN, KA, MH, etc.).
*   **Cinematic UI/UX:** A modern "Government Tech" aesthetic featuring glassmorphism, mesh backgrounds, and smooth scroll-reveal animations.
*   **Firestore Integration:** Secure, real-time persistence of user profiles and application states.
*   **Smart Navigation:** Dynamic authentication-aware navbar that adapts based on your login status.
*   **Multi-Stage Journey:** A guided onboarding experience from profile creation to scheme application.

## 🛠️ Tech Stack
*   **Frontend:** HTML5, CSS3 (Modern Cinematic Effects), Vanilla JavaScript.
*   **Backend (API):** Node.js Serverless Functions (Vercel API).
*   **AI Engine:** Google Vertex AI (Gemini 1.5 Flash).
*   **Database:** Firebase Firestore.
*   **Authentication:** Firebase Auth (Email/Password & DigiLocker Mock).

## 📂 Project Architecture
```
/
├── api/                # Serverless Backend Functions
│   ├── chat.js         # AI Assistant Endpoint
│   └── get-schemes.js  # Intelligent Filtering Engine
├── public/             # Static Frontend Assets
│   ├── index.html      # Cinematic Splash Screen
│   ├── home.html       # Personalized Dashboard
│   ├── search-results.html # Categorized Search View
│   ├── css/            # Premium Styled Design System
│   └── js/             # Modular Application Logic
├── data/               # Seed Data & Metadata
└── scripts/            # Firestore Seeding & Maintenance Utilities
```

## 🛠️ Local Development

1.  **Clone & Install:**
    ```bash
    git clone https://github.com/muthuneedugayathri/Seva-Sathi.git
    cd Seva-Sathi
    npm install
    ```

2.  **Environment Setup:**
    Ensure you have `api/serviceAccountKey.json` for Firebase/Vertex AI access.

3.  **Run Locally:**
    ```bash
    npx vercel dev
    ```
    *Note: The project is optimized to run via Vercel CLI to support serverless API routes.*

## 📈 Roadmap
- [x] Regional Scheme Integration (State-specific)
- [x] Gemini AI Insights
- [x] Firestore Data Persistence
- [ ] Real-time Application Tracking
- [ ] Full DigiLocker Document Verification

---
*Empowering every citizen with Digital India* 🇮🇳
