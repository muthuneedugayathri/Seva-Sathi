const fs = require('fs');
const path = require('path');

const schemesPath = path.join(__dirname, 'public/data/schemes.json');
let schemes = JSON.parse(fs.readFileSync(schemesPath, 'utf8'));

// 1. Update existing schemes with isCentral and state: Central
schemes = schemes.map(s => ({
    ...s,
    isCentral: s.isCentral !== undefined ? s.isCentral : true,
    state: s.state || "Central"
}));

// 2. Define new state-specific schemes
const stateSchemes = [
    // Andhra Pradesh
    {
        "id": 201,
        "name": "YSR Rythu Bharosa",
        "category": "Agriculture",
        "benefit": "Financial assistance of ₹13,500 per year to farmers.",
        "min_age": 18,
        "income_limit": 1000000,
        "occupation": ["Farmer"],
        "state": "Andhra Pradesh",
        "isCentral": false,
        "tags": ["Farmer", "AP", "Financial Aid"],
        "keywords": ["money", "crop", "telugu"]
    },
    {
        "id": 202,
        "name": "Amma Vodi",
        "category": "Education",
        "benefit": "₹15,000 annual financial assistance to mothers for schooling.",
        "min_age": 18,
        "income_limit": 250000,
        "occupation": ["All"],
        "state": "Andhra Pradesh",
        "isCentral": false,
        "tags": ["Mother", "Education", "Scholarship"],
        "keywords": ["school", "children", "feee"]
    },
    // Telangana
    {
        "id": 203,
        "name": "Rythu Bandhu",
        "category": "Agriculture",
        "benefit": "Investment support of ₹10,000 per acre per year.",
        "min_age": 18,
        "income_limit": 9999999,
        "occupation": ["Farmer"],
        "state": "Telangana",
        "isCentral": false,
        "tags": ["Farmer", "TS", "Investment"],
        "keywords": ["land", "seeds", "fertilizer"]
    },
    {
        "id": 204,
        "name": "Kalyana Lakshmi / Shaadi Mubarak",
        "category": "Welfare",
        "benefit": "Financial assistance of ₹1,00,116 for marriage of girls.",
        "min_age": 18,
        "income_limit": 200000,
        "occupation": ["All"],
        "state": "Telangana",
        "isCentral": false,
        "tags": ["Women", "Marriage", "Welfare"],
        "keywords": ["wedding", "girl", "money"]
    },
    // Karnataka
    {
        "id": 205,
        "name": "Gruha Lakshmi Scheme",
        "category": "Welfare",
        "benefit": "₹2,000 monthly allowance to women heads of families.",
        "min_age": 18,
        "income_limit": 9999999,
        "occupation": ["All"],
        "state": "Karnataka",
        "isCentral": false,
        "tags": ["Women", "Allowance", "Family"],
        "keywords": ["monthly", "kannada", "money"]
    },
    {
        "id": 206,
        "name": "Yuva Nidhi",
        "category": "Employment",
        "benefit": "Unemployment stipend of ₹3,000 for graduates.",
        "min_age": 21,
        "max_age": 35,
        "income_limit": 9999999,
        "occupation": ["Unemployed"],
        "state": "Karnataka",
        "isCentral": false,
        "tags": ["Stipend", "Youth", "Jobs"],
        "keywords": ["degree", "unemployed", "support"]
    },
    // Kerala
    {
        "id": 207,
        "name": "Karunya Health Care Scheme",
        "category": "Health",
        "benefit": "Healthcare assistance for poor families through lotteries.",
        "min_age": 0,
        "income_limit": 300000,
        "occupation": ["All"],
        "state": "Kerala",
        "isCentral": false,
        "tags": ["Health", "Insurance", "Medical"],
        "keywords": ["hospital", "treatment", "poor"]
    },
    {
        "id": 208,
        "name": "Subhiksha Keralam",
        "category": "Agriculture",
        "benefit": "Promotion of integrated farming for food self-sufficiency.",
        "min_age": 18,
        "income_limit": 9999999,
        "occupation": ["Farmer"],
        "state": "Kerala",
        "isCentral": false,
        "tags": ["Farming", "Food", "Production"],
        "keywords": ["agriculture", "vegetables", "local"]
    },
    // Odisha
    {
        "id": 209,
        "name": "KALIA Scheme",
        "category": "Agriculture",
        "benefit": "Financial assistance for small farmers and landless laborers.",
        "min_age": 18,
        "income_limit": 500000,
        "occupation": ["Farmer", "Labour"],
        "state": "Odisha",
        "isCentral": false,
        "tags": ["Farmer", "Labour", "Assistance"],
        "keywords": ["crop", "loan", "odissi"]
    },
    {
        "id": 210,
        "name": "Biju Swasthya Kalyan Yojana",
        "category": "Health",
        "benefit": "Cashless healthcare coverage up to ₹5 Lakh/family.",
        "min_age": 0,
        "income_limit": 500000,
        "occupation": ["All"],
        "state": "Odisha",
        "isCentral": false,
        "tags": ["Health", "Cashless", "Insurance"],
        "keywords": ["hospital", "card", "smart"]
    },
    // Rajasthan
    {
        "id": 211,
        "name": "Chiranjeevi Health Insurance",
        "category": "Health",
        "benefit": "Health insurance cover up to ₹25 Lakh for all families.",
        "min_age": 0,
        "income_limit": 9999999,
        "occupation": ["All"],
        "state": "Rajasthan",
        "isCentral": false,
        "tags": ["Health", "Rajasthan", "Insurance"],
        "keywords": ["hospital", "free", "medical"]
    },
    {
        "id": 212,
        "name": "Indira Gandhi Urban Employment Guarantee",
        "category": "Employment",
        "benefit": "100 days of guaranteed work for urban residents.",
        "min_age": 18,
        "max_age": 60,
        "income_limit": 9999999,
        "occupation": ["Unemployed"],
        "state": "Rajasthan",
        "isCentral": false,
        "tags": ["Jobs", "Urban", "Guaranteed"],
        "keywords": ["work", "city", "labour"]
    },
    // Gujarat
    {
        "id": 213,
        "name": "Shravan Tirthdarshan Yojana",
        "category": "Welfare",
        "benefit": "Subsidy for senior citizens for visiting pilgrimage sites.",
        "min_age": 60,
        "income_limit": 9999999,
        "occupation": ["All"],
        "state": "Gujarat",
        "isCentral": false,
        "tags": ["Senior Citizen", "Travel", "Subsidy"],
        "keywords": ["pilgrim", "temple", "gujarati"]
    },
    {
        "id": 214,
        "name": "Vahli Dikri Yojana",
        "category": "Welfare",
        "benefit": "Financial incentives for girl children at various stages.",
        "min_age": 0,
        "income_limit": 200000,
        "occupation": ["All"],
        "state": "Gujarat",
        "isCentral": false,
        "tags": ["Girl", "Education", "Welfare"],
        "keywords": ["daughter", "birth", "school"]
    },
    // Madhya Pradesh
    {
        "id": 215,
        "name": "Ladli Behna Yojana",
        "category": "Welfare",
        "benefit": "Monthly financial aid of ₹1,250 for women.",
        "min_age": 21,
        "max_age": 60,
        "income_limit": 250000,
        "occupation": ["All"],
        "state": "Madhya Pradesh",
        "isCentral": false,
        "tags": ["Women", "Aid", "Monthly"],
        "keywords": ["sister", "money", "welfare"]
    },
    {
        "id": 216,
        "name": "Mukhyamantri Medhavi Vidyarthi Yojana",
        "category": "Education",
        "benefit": "Full scholarship for higher education to bright students.",
        "min_age": 16,
        "income_limit": 600000,
        "occupation": ["Student"],
        "state": "Madhya Pradesh",
        "isCentral": false,
        "tags": ["Scholarship", "College", "Students"],
        "keywords": ["fees", "higher", "merit"]
    },
    // Tamil Nadu (Additional)
    {
        "id": 217,
        "name": "Magalir Urimai Thogai",
        "category": "Welfare",
        "benefit": "₹1,000 monthly assistance to women heads of households.",
        "min_age": 18,
        "income_limit": 250000,
        "occupation": ["All"],
        "state": "Tamil Nadu",
        "isCentral": false,
        "tags": ["Women", "Assistance", "TN"],
        "keywords": ["monthly", "tamil", "ration"]
    },
    // Maharashtra (Additional)
    {
        "id": 218,
        "name": "Jivhala Loan Scheme",
        "category": "Welfare",
        "benefit": "Personal loans for prison inmates to support families.",
        "min_age": 18,
        "income_limit": 9999999,
        "occupation": ["All"],
        "state": "Maharashtra",
        "isCentral": false,
        "tags": ["Prisoners", "Family", "Loan"],
        "keywords": ["jail", "support", "marathi"]
    }
];

// 3. Merge and deduplicate (by ID)
const existingIds = new Set(schemes.map(s => s.id));
const filteredNewStateSchemes = stateSchemes.filter(s => !existingIds.has(s.id));

const updatedSchemes = [...schemes, ...filteredNewStateSchemes];

// 4. Save to file
fs.writeFileSync(schemesPath, JSON.stringify(updatedSchemes, null, 4));
console.log(`Successfully updated ${schemesPath}. Total schemes: ${updatedSchemes.length}`);
