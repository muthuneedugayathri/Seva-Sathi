// Seva Sathi - Main Dashboard Logic

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('scheme-details.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        const schemeId = urlParams.get('id');
        if (schemeId) loadSchemeDetails(schemeId);
    } else {
        initDashboard();
    }
});

async function initDashboard() {
    loadUserProfile();
    await loadSchemes();
    setupSearchAndFilters();

    // Initialize filters AFTER schemes are loaded
    if (typeof setupCategoryFilters === 'function') {
        setupCategoryFilters();
    }
    if (typeof setupSortAndView === 'function') {
        setupSortAndView();
    }

    // Check for search term from URL (Landing Page Search)
    const urlParams = new URLSearchParams(window.location.search);
    const searchTerm = urlParams.get('search');
    if (searchTerm) {
        const searchInput = document.getElementById('globalSearch');
        if (searchInput) {
            searchInput.value = searchTerm;
            filterSchemes(searchTerm.toLowerCase());
        }
    }

    updateStatDisplay();
    updateSchemeCount();
}

function loadUserProfile() {
    const profile = JSON.parse(localStorage.getItem('userProfile')) || {};
    const userNameEl = document.getElementById('userNameDisplay');
    const profilePercent = document.getElementById('profilePercent');
    const readinessTip = document.getElementById('readinessTip');

    const name = profile.name || (localStorage.getItem('seva_sathi_user') ? JSON.parse(localStorage.getItem('seva_sathi_user')).name : 'Citizen');
    if (userNameEl) userNameEl.innerText = name;

    // Calculate Progress
    let fields = ['name', 'age', 'gender', 'occupation', 'state', 'category'];
    let filledCount = fields.filter(f => profile[f]).length;
    let percent = Math.round((filledCount / fields.length) * 100);

    if (profilePercent) profilePercent.innerText = percent + '%';

    if (readinessTip) {
        if (percent === 0) readinessTip.innerText = "Complete Profile";
        else if (percent < 100) readinessTip.innerText = "Add details";
        else readinessTip.innerText = "Ready";
    }

    // NEW vs ACTIVE User State
    const dashboardHero = document.getElementById('dashboardHero');
    const viewedList = JSON.parse(localStorage.getItem('viewedList')) || [];

    if (viewedList.length > 0 && dashboardHero) {
        dashboardHero.classList.add('minimized');
        const subtext = document.getElementById('dashboardSubtext');
        if (subtext) subtext.innerText = "Personalized recommendations ready.";
    }
}

function updateStatDisplay() {
    const bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || [];
    const viewedIds = JSON.parse(localStorage.getItem('viewedList')) || [];
    const appliedCount = parseInt(localStorage.getItem('appliedCount') || 0);

    if (document.getElementById('statsViewed')) document.getElementById('statsViewed').innerText = viewedIds.length;
    if (document.getElementById('statsSaved')) document.getElementById('statsSaved').innerText = bookmarks.length;
    if (document.getElementById('statsApplied')) document.getElementById('statsApplied').innerText = appliedCount;
}

function updateSchemeCount() {
    const countEl = document.getElementById('schemeCount');
    if (countEl && window.allSchemesData) {
        countEl.innerText = window.allSchemesData.length;
    }
}

async function loadSchemes() {
    const userProfile = JSON.parse(localStorage.getItem('userProfile')) || {};
    console.log("Loading schemes with profile:", userProfile);

    // Default user state if not found
    if (!userProfile.state) userProfile.state = "All India";

    try {
        const response = await fetch('/api/get-schemes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userProfile)
        });

        const result = await response.json();
        console.log("Seva Sathi API Response:", result);

        const schemes = result.schemes || [];
        window.allSchemesData = schemes;
        window.userState = userProfile.state;

        // Display AI Insight if available
        const aiBanner = document.getElementById('aiInsightBanner');
        const aiText = document.getElementById('aiInsightText');
        if (aiBanner && aiText && result.aiInsight) {
            aiText.innerText = result.aiInsight;
            aiBanner.style.display = 'flex';
        }

        // Render sections
        renderCategorizedSchemes(schemes);

        // Hide Popular Schemes section if user has a saved profile
        const popularSection = document.getElementById('popularSection');
        if (userProfile.age || userProfile.state || userProfile.occupation) {
            // User has filled profile - hide popular schemes
            if (popularSection) popularSection.style.display = 'none';
        } else {
            // New user - show popular schemes
            if (popularSection) popularSection.style.display = 'block';
            renderSchemes(schemes.slice(0, 4), 'popularGrid');
        }

    } catch (error) {
        console.error("Fetch Error:", error);
    }
}

function renderCategorizedSchemes(schemes) {
    const container = document.getElementById('allSchemesGrid');
    if (!container) return;

    if (schemes.length === 0) {
        container.innerHTML = '<div class="empty-state">No schemes found.</div>';
        return;
    }

    const regional = schemes.filter(s => s.state !== "Central");
    const central = schemes.filter(s => s.state === "Central");

    let html = '';

    if (regional.length > 0) {
        html += `<div style="grid-column: 1/-1; margin: 2rem 0 1rem 0;"><h3 style="color: #1A73E8; display: flex; align-items: center; gap: 8px;"><span class="material-icons">location_on</span> Regional Schemes for ${window.userState || 'Your State'}</h3></div>`;
        html += regional.map(createSchemeCard).join('');
    }

    if (central.length > 0) {
        html += `<div style="grid-column: 1/-1; margin: 3rem 0 1rem 0;"><h3 style="color: #5F6368; display: flex; align-items: center; gap: 8px;"><span class="material-icons">public</span> Central (All-India) Schemes</h3></div>`;
        html += central.map(createSchemeCard).join('');
    }

    container.innerHTML = html;
}

function renderSchemes(schemes, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = schemes.map(createSchemeCard).join('');
}

function createSchemeCard(scheme) {
    const bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || [];
    const isBookmarked = bookmarks.includes(scheme.id);
    const bookmarkIcon = isBookmarked ? 'bookmark' : 'bookmark_border';

    // Badge logic
    const isRegional = scheme.state !== "Central";
    const badgeColor = isRegional ? "#E6F4EA" : "#E8F0FE";
    const badgeTextColor = isRegional ? "#137333" : "#1A73E8";
    const badgeLabel = isRegional ? `[${scheme.state}] State` : "Central";

    return `
    <div class="info-card glass-effect card-glow fade-in" style="padding: 1.5rem; border-radius: 24px; position: relative; overflow: hidden; border: 1px solid ${isRegional ? '#34A85322' : '#1A73E822'}">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
            <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                <span style="font-size: 0.7rem; font-weight: 700; color: ${badgeTextColor}; background: ${badgeColor}; padding: 4px 10px; border-radius: 50px;">${badgeLabel}</span>
                <span style="font-size: 0.75rem; font-weight: 700; color: #5F6368; background: #F1F3F4; padding: 4px 12px; border-radius: 50px;">${scheme.category}</span>
            </div>
            <button onclick="toggleBookmark(${scheme.id})" style="background:none; border:none; cursor:pointer; color: #1A73E8;">
                <span class="material-icons" id="bm-${scheme.id}">${bookmarkIcon}</span>
            </button>
        </div>
        <h3 style="margin: 0 0 8px 0; font-size: 1.15rem; font-weight: 700;">${scheme.name}</h3>
        <p style="color: #64748B; font-size: 0.9rem; line-height: 1.5; margin-bottom: 1.5rem;">${scheme.benefit.substring(0, 100)}...</p>
        
        <div style="display: flex; gap: 10px; margin-bottom: 1.5rem;">
            <div style="font-size: 0.75rem; color: #64748B; display: flex; align-items: center; gap: 4px;">
                <span class="material-icons" style="font-size: 14px;">person</span> ${scheme.min_age}+
            </div>
            <div style="font-size: 0.75rem; color: #64748B; display: flex; align-items: center; gap: 4px;">
                <span class="material-icons" style="font-size: 14px;">payments</span> ₹${((scheme.income_limit || 0) / 100000).toFixed(0)}L
            </div>
        </div>

        <div style="display: flex; gap: 12px;">
            <a href="scheme-details.html?id=${scheme.id}" class="btn-text" onclick="trackView(${scheme.id})" style="flex: 1; text-align: center; background: #f1f5f9; padding: 10px; border-radius: 12px; font-weight: 600; color: #1e293b; text-decoration: none; font-size: 0.9rem;">Details</a>
            <button onclick="applyNow(${scheme.id})" style="flex: 1.5; background: #34A853; color: white; border: none; padding: 10px; border-radius: 12px; font-weight: 700; cursor: pointer; font-size: 0.9rem;">Apply Now</button>
        </div>
    </div>
    `;
}

function setupSearchAndFilters() {
    const searchInput = document.getElementById('globalSearch');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            filterSchemes(term);
        });

        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performGlobalSearch();
            }
        });

        // Check for URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const searchQuery = urlParams.get('search');
        if (searchQuery) {
            searchInput.value = searchQuery;
            filterSchemes(searchQuery.toLowerCase());
        }
    }
}

function performGlobalSearch() {
    const searchInput = document.getElementById('globalSearch');
    if (searchInput) {
        const term = searchInput.value.trim();
        if (term) {
            // Redirect to search results page
            window.location.href = `search-results.html?q=${encodeURIComponent(term)}`;
        }
    }
}

function filterSchemes(term) { // Filter schemes based on search query
    if (!window.allSchemesData) return;

    const filtered = window.allSchemesData.filter(scheme => {
        const query = term.toLowerCase();
        return scheme.name.toLowerCase().includes(query) ||
            scheme.category.toLowerCase().includes(query) ||
            (scheme.state && scheme.state.toLowerCase().includes(query)) ||
            (scheme.benefit && scheme.benefit.toLowerCase().includes(query)) ||
            (scheme.tags && scheme.tags.some(t => t.toLowerCase().includes(query))) ||
            (scheme.keywords && scheme.keywords.some(k => k.toLowerCase().includes(query)));
    });

    renderCategorizedSchemes(filtered);

    // Toggle Sections
    const popSec = document.getElementById('popularSection');
    const noResults = document.getElementById('noResults');

    if (term.length > 0) {
        if (popSec) popSec.style.display = 'none';
        if (noResults) noResults.style.display = filtered.length === 0 ? 'block' : 'none';
    } else {
        if (popSec) popSec.style.display = 'block';
        if (noResults) noResults.style.display = 'none';
    }
}

function toggleBookmark(id) {
    let bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || [];
    const idx = bookmarks.indexOf(id);
    if (idx === -1) bookmarks.push(id);
    else bookmarks.splice(idx, 1);
    localStorage.setItem('bookmarks', JSON.stringify(bookmarks));

    // Update Icons
    const icon = document.getElementById(`bm-${id}`);
    if (icon) icon.innerText = bookmarks.includes(id) ? 'bookmark' : 'bookmark_border';

    updateStatDisplay();
}

function trackView(id) {
    let viewed = JSON.parse(localStorage.getItem('viewedList')) || [];
    if (!viewed.includes(id)) viewed.push(id);
    localStorage.setItem('viewedList', JSON.stringify(viewed));
}

function applyNow(id) {
    let count = parseInt(localStorage.getItem('appliedCount') || 0);
    localStorage.setItem('appliedCount', count + 1);
    updateStatDisplay();
    alert("Redirecting to Official Government Portal...");
}

async function loadSchemeDetails(id) {
    try {
        const response = await fetch('/api/get-schemes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: id }) // Fetch specific scheme
        });
        const result = await response.json();
        const scheme = result.scheme;

        if (!scheme) throw new Error("Scheme not found");

        document.getElementById('schemeName').innerText = scheme.name;
        document.getElementById('schemeCategory').innerText = scheme.category;
        document.getElementById('schemeBenefit').innerText = scheme.benefit;

        // Update key highlights
        const ageReq = document.getElementById('ageRequirement');
        if (ageReq) {
            ageReq.innerText = `${scheme.min_age || 18}+ years`;
        }

        const incomeLimit = document.getElementById('incomeLimit');
        if (incomeLimit) {
            const limit = scheme.income_limit || 0;
            incomeLimit.innerText = limit > 0 ? `₹${(limit / 100000).toFixed(1)}L/year` : 'No Limit';
        }

        const targetGroup = document.getElementById('targetGroup');
        if (targetGroup) {
            targetGroup.innerText = scheme.occupation ? scheme.occupation.join(', ') : 'All Citizens';
        }

        // Eligibility
        const eligList = document.getElementById('eligibilityList');
        eligList.innerHTML = `
            <li>Minimum Age: ${scheme.min_age || 'N/A'}</li>
            <li>Income Limit: ₹${scheme.income_limit ? scheme.income_limit.toLocaleString() : 'No Limit'} per year</li>
            <li>Target Occupation: ${scheme.occupation ? scheme.occupation.join(', ') : 'All'}</li>
        `;

        // Benefits (Mocked for Demo if not in JSON)
        const benList = document.getElementById('benefitsList');
        benList.innerHTML = `
            <li>Direct benefit transfer to bank account</li>
            <li>Official certification and recognition</li>
            <li>Fast-track processing for eligible candidates</li>
            <li>Lifetime validity of benefits</li>
        `;

        // How to Apply
        const applyBAR = document.querySelector('.apply-bar');
        if (applyBAR) {
            applyBAR.style.display = 'flex';
        }

    } catch (e) {
        console.error(e);
        document.getElementById('schemeName').innerText = "Scheme Details Unavailable";
    }
}

