// Quick search function for popular chips
function quickSearchHome(term) {
    // Redirect to search results page
    window.location.href = `search-results.html?q=${encodeURIComponent(term)}`;
}
