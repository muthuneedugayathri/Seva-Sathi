// Seva Sathi - Frontend Logic

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('scheme-form');
    const resultsContainer = document.getElementById('results-container');
    const languageSelect = document.getElementById('language-select');

    const app = firebase.app(); // Initialize Firebase app if needed for other features

    // Store all schemes locally for the prototype to avoid complex backend setup immediately
    // In a real app, this would be fetched from the Firebase Function
    let allSchemes = [];

    // Load initial data
    // The initial data loading will now happen within findSchemes or a similar call
    // as the new fetchSchemes function takes userProfile.

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        findSchemes();
    });

    async function fetchSchemes(userProfile) {
        let schemesToReturn = [];

        // --- MODE SELECTION ---
        const USE_REAL_BACKEND = true; // Set to TRUE once you have installed Node.js & deployed Functions
        // ----------------------

        try {
            if (USE_REAL_BACKEND) {
                // Real Backend Call (Requires Firebase Functions + Node.js)
                const getSchemes = firebase.functions().httpsCallable('getSchemes');
                const result = await getSchemes(userProfile);
                schemesToReturn = result.data.schemes;
            } else {
                // FAST PROTOTYPE MODE (Uses local JSON file)
                // This ensures the app works immediately without installing Node.js
                console.warn("Using Local Mock Data (Prototype Mode)");
                const response = await fetch('data/schemes_seed.json');
                if (response.ok) {
                    schemesToReturn = await response.json();
                } else {
                    console.error("Failed to load local schemes");
                    return [];
                }

                // Client-side filtering (Mimics the backend logic)
                schemesToReturn = schemesToReturn.filter(scheme => {
                    const matchState = scheme.state === "All India" || scheme.state === userProfile.state;
                    const matchAge = (Number(userProfile.age) >= (scheme.min_age || 0)) &&
                        (Number(userProfile.age) <= (scheme.max_age || 100));
                    // Add other filters here if needed for client-side mock
                    const matchGender = scheme.gender.includes(userProfile.gender);
                    const matchOccupation = scheme.occupation.includes(userProfile.occupation);
                    const matchIncome = userProfile.income <= scheme.income_limit;

                    return matchState && matchAge && matchGender && matchOccupation && matchIncome;
                });
            }

            return schemesToReturn;
        } catch (error) {
            console.error("Error fetching schemes:", error);
            return [];
        }
    }

    async function findSchemes() {
        // 1. Gather User Inputs
        const formData = new FormData(form);
        const userProfile = {
            age: parseInt(formData.get('age')),
            gender: formData.get('gender'),
            state: formData.get('state'),
            category: formData.get('category'),
            income: parseInt(formData.get('income')) || 0,
            occupation: formData.get('occupation')
        };

        // 2. Show Loading State
        resultsContainer.innerHTML = '<div class="loading-spinner"><span class="material-icons">sync</span> Finding best schemes for you...</div>';

        // 3. Filter Schemes (Logic to be moved to Backend later)
        // Artificial delay for UX
        setTimeout(() => {
            const matchedSchemes = filterSchemes(userProfile, allSchemes);
            renderResults(matchedSchemes);
        }, 800);
    }

    function filterSchemes(user, schemes) {
        return schemes.filter(scheme => {
            // State Filter: Match specific state or 'All India'
            const stateMatch = scheme.state === 'All India' || scheme.state === user.state;

            // Age Filter
            const ageMatch = user.age >= scheme.min_age && user.age <= scheme.max_age;

            // Income Filter (User income should be less than limit)
            const incomeMatch = user.income <= scheme.income_limit;

            // Gender Filter
            const genderMatch = scheme.gender.includes(user.gender);

            // Occupation Filter
            const occupationMatch = scheme.occupation.includes(user.occupation);

            return stateMatch && ageMatch && incomeMatch && genderMatch && occupationMatch;
        });
    }

    function renderResults(schemes) {
        resultsContainer.innerHTML = '';

        if (schemes.length === 0) {
            resultsContainer.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; color: #747775;">
                    <span class="material-icons" style="font-size: 48px; color: #e0e2e0;">assignment_late</span>
                    <p>No matching schemes found for your profile. Try adjusting your filters.</p>
                </div>
            `;
            return;
        }

        schemes.forEach(scheme => {
            const card = document.createElement('div');
            card.className = 'scheme-card';

            card.innerHTML = `
                <div class="meta">
                    <span class="tag">${scheme.state}</span>
                    <span class="tag" style="background:#fff0b3; color:#5c4c00;">${scheme.category.join(', ')}</span>
                </div>
                <h3>${scheme.title}</h3>
                <p>${scheme.description}</p>
                <div style="margin-bottom: 1rem; font-size: 0.9em; font-weight: 500; color: #1f1f1f;">
                    <span class="material-icons" style="font-size:16px; vertical-align:text-bottom; color: green;">check_circle</span>
                    ${scheme.benefits}
                </div>
                <div class="actions">
                    <a href="${scheme.link}" target="_blank" class="btn-text">
                        Apply Now <span class="material-icons" style="font-size: 14px; vertical-align: middle;">open_in_new</span>
                    </a>
                </div>
            `;
            resultsContainer.appendChild(card);
        });
    }

    function getFallbackData() {
        return [
            {
                "id": "pm_kisan",
                "title": "PM Kisan Samman Nidhi",
                "state": "All India",
                "category": ["General", "SC", "ST", "OBC"],
                "min_age": 18,
                "max_age": 100,
                "occupation": ["Farmer"],
                "income_limit": 2000000,
                "gender": ["Male", "Female"],
                "benefits": "₹6,000 per year",
                "description": "Financial support to all landholding farmer families.",
                "link": "https://pmkisan.gov.in/"
            },
            {
                "id": "ladli_behna",
                "title": "Ladli Behna Yojana (Mock Match)",
                "state": "Madhya Pradesh",
                "category": ["General", "SC", "ST", "OBC"],
                "min_age": 21,
                "max_age": 60,
                "occupation": ["Unemployed", "Self Employed"],
                "income_limit": 250000,
                "gender": ["Female"],
                "benefits": "₹1,250 / month",
                "description": "Financial independence for women in MP.",
                "link": "#"
            }
        ];
    }
});
