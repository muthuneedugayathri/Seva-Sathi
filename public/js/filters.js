// Comprehensive Filter, Sort, and View Toggle System
// This file handles all filtering, sorting, and view switching functionality

let currentCategory = 'all';
let currentSort = 'default';
let currentView = 'grid';

// Setup category filter chips
function setupCategoryFilters() {
    console.log('Setting up category filters...');
    const chips = document.querySelectorAll('.category-chip');
    console.log('Found', chips.length, 'category chips');

    chips.forEach(chip => {
        chip.addEventListener('click', function () {
            console.log('Category chip clicked:', this.getAttribute('data-category'));

            // Update active state
            chips.forEach(c => {
                c.classList.remove('active');
                c.style.background = 'white';
                c.style.color = '#1A1C20';
                c.style.borderColor = '#E3E8EE';
            });

            this.classList.add('active');
            this.style.background = '#1A73E8';
            this.style.color = 'white';
            this.style.borderColor = '#1A73E8';

            // Filter schemes
            currentCategory = this.getAttribute('data-category');
            applyFiltersAndSort();
        });
    });
}

// Setup sort dropdown and view toggle
function setupSortAndView() {
    console.log('Setting up sort and view...');

    // Sort dropdown
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        console.log('Sort dropdown found');
        sortSelect.addEventListener('change', function (e) {
            console.log('Sort changed to:', e.target.value);
            currentSort = e.target.value;
            applyFiltersAndSort();
        });
    } else {
        console.log('Sort dropdown NOT found');
    }

    // View toggle buttons
    const viewGrid = document.getElementById('viewGrid');
    const viewList = document.getElementById('viewList');
    const allSchemesGrid = document.getElementById('allSchemesGrid');

    if (viewGrid && viewList) {
        console.log('View toggle buttons found');

        viewGrid.addEventListener('click', function () {
            console.log('Grid view clicked');
            currentView = 'grid';

            viewGrid.classList.add('active');
            viewList.classList.remove('active');
            viewGrid.style.background = 'white';
            viewGrid.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
            viewGrid.querySelector('.material-icons').style.color = '#1A73E8';
            viewList.style.background = 'transparent';
            viewList.style.boxShadow = 'none';
            viewList.querySelector('.material-icons').style.color = '#64748B';

            if (allSchemesGrid) {
                allSchemesGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(350px, 1fr))';
            }
        });

        viewList.addEventListener('click', function () {
            console.log('List view clicked');
            currentView = 'list';

            viewList.classList.add('active');
            viewGrid.classList.remove('active');
            viewList.style.background = 'white';
            viewList.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
            viewList.querySelector('.material-icons').style.color = '#1A73E8';
            viewGrid.style.background = 'transparent';
            viewGrid.style.boxShadow = 'none';
            viewGrid.querySelector('.material-icons').style.color = '#64748B';

            if (allSchemesGrid) {
                allSchemesGrid.style.gridTemplateColumns = '1fr';
            }
        });
    } else {
        console.log('View toggle buttons NOT found');
    }
}

// Apply filters and sorting
function applyFiltersAndSort() {
    console.log('Applying filters and sort...', {
        category: currentCategory,
        sort: currentSort
    });

    // Check if data exists
    if (!window.allSchemesData || window.allSchemesData.length === 0) {
        console.error('No schemes data available!', window.allSchemesData);
        return;
    }

    console.log('Total schemes:', window.allSchemesData.length);
    let filtered = [...window.allSchemesData];

    // Apply category filter
    if (currentCategory !== 'all') {
        filtered = filtered.filter(s => s.category === currentCategory);
        console.log('Filtered by category:', currentCategory, '- Found:', filtered.length);
    }

    // Apply sorting
    switch (currentSort) {
        case 'name-asc':
            filtered.sort((a, b) => a.name.localeCompare(b.name));
            console.log('Sorted A-Z');
            break;
        case 'name-desc':
            filtered.sort((a, b) => b.name.localeCompare(a.name));
            console.log('Sorted Z-A');
            break;
        case 'newest':
            filtered.sort((a, b) => (b.id || 0) - (a.id || 0));
            console.log('Sorted by newest');
            break;
        default:
            console.log('Using default order');
            break;
    }

    // Render filtered schemes
    if (typeof renderSchemes === 'function') {
        console.log('Rendering', filtered.length, 'schemes');
        renderSchemes(filtered, 'allSchemesGrid');
    } else {
        console.error('renderSchemes function not found!');
    }

    updateSchemeCount(filtered.length);
}

// Update scheme count display
function updateSchemeCount(count) {
    const countEl = document.getElementById('schemeCount');
    if (countEl) {
        const total = count !== undefined ? count : (window.allSchemesData ? window.allSchemesData.length : 0);
        countEl.innerText = `${total} scheme${total !== 1 ? 's' : ''}`;
        console.log('Updated count:', total);
    }
}

console.log('filters.js loaded');
