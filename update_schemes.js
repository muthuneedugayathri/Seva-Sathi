const fs = require('fs');
const path = require('path');

const schemesPath = path.join(__dirname, 'public/data/schemes.json');
const schemes = JSON.parse(fs.readFileSync(schemesPath, 'utf8'));

const newWelfareSchemes = [
    {
        "id": 151,
        "name": "PM Garib Kalyan Anna Yojana",
        "category": "Welfare",
        "benefit": "Free foodgrains support to NFSA beneficiaries.",
        "min_age": 0,
        "income_limit": 200000,
        "occupation": ["All"],
        "tags": ["Food", "Welfare"],
        "keywords": ["ration", "grain"]
    },
    {
        "id": 152,
        "name": "Antyodaya Anna Yojana",
        "category": "Welfare",
        "benefit": "Highly subsidized foodgrains for the poorest families.",
        "min_age": 0,
        "income_limit": 50000,
        "occupation": ["Labour"],
        "tags": ["Food", "BPL"],
        "keywords": ["rice", "wheat"]
    },
    {
        "id": 153,
        "name": "National Social Assistance Program",
        "category": "Welfare",
        "benefit": "Financial assistance to elderly, widows and disabled.",
        "min_age": 60,
        "income_limit": 100000,
        "occupation": ["All"],
        "tags": ["Pension", "Welfare"],
        "keywords": ["old", "widow"]
    },
    {
        "id": 154,
        "name": "Aam Admi Bima Yojana",
        "category": "Welfare",
        "benefit": "Life insurance for rural landless households.",
        "min_age": 18,
        "max_age": 59,
        "income_limit": 200000,
        "occupation": ["Labour"],
        "tags": ["Insurance", "Welfare"],
        "keywords": ["life", "security"]
    },
    {
        "id": 155,
        "name": "Rashtriya Vayoshri Yojana",
        "category": "Welfare",
        "benefit": "Physical aids and assisted-living devices for Senior Citizens.",
        "min_age": 60,
        "income_limit": 150000,
        "occupation": ["All"],
        "tags": ["Health", "Senior Citizen"],
        "keywords": ["elderly", "support"]
    }
];

const updatedSchemes = [...schemes, ...newWelfareSchemes];
fs.writeFileSync(schemesPath, JSON.stringify(updatedSchemes, null, 4));
console.log('Successfully added ' + newWelfareSchemes.length + ' schemes to ' + schemesPath);
