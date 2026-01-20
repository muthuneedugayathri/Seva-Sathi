// Custom Language Selector Component
document.addEventListener('DOMContentLoaded', () => {
    const selector = document.querySelector('.language-selector');
    if (!selector) return; // Exit if not present

    const btn = selector.querySelector('.lang-btn');
    const dropdown = selector.querySelector('.lang-dropdown');
    const options = selector.querySelectorAll('.lang-option');
    const label = btn.querySelector('.current-lang');
    const btnFlag = btn.querySelector('.current-flag');

    // Toggle Dropdown
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('show');
    });

    // Close when clicking outside
    document.addEventListener('click', () => {
        dropdown.classList.remove('show');
    });

    // Handle Selection
    options.forEach(opt => {
        opt.addEventListener('click', () => {
            // Remove active class from all
            options.forEach(o => o.classList.remove('selected'));
            // Add to current
            opt.classList.add('selected');

            // Update Button Text & Flag
            label.textContent = opt.dataset.lang;
            if (btnFlag) btnFlag.textContent = opt.querySelector('.lang-flag').textContent;

            // Close Dropdown
            dropdown.classList.remove('show');

            // Optional: Trigger global language change event here
            console.log('Language changed to:', opt.dataset.code);
        });
    });
});
