const fs = require('fs');
const path = require('path');

const schemesPath = path.join(__dirname, 'public/data/schemes.json');
let schemes = JSON.parse(fs.readFileSync(schemesPath, 'utf8'));

const categoryMap = {
    "Social Security": "Welfare",
    "Women Welfare": "Welfare",
    "Finance": "Finance",
    "Housing": "Housing",
    "Health": "Health",
    "Education": "Education",
    "Employment": "Employment",
    "Agriculture": "Agriculture",
    "Welfare": "Welfare"
};

schemes = schemes.map(s => {
    if (categoryMap[s.category]) {
        s.category = categoryMap[s.category];
    }
    return s;
});

fs.writeFileSync(schemesPath, JSON.stringify(schemes, null, 4));
console.log('Successfully consolidated categories in ' + schemesPath);
