// ============ STATE MANAGEMENT ============
const state = {
    omdbKey: '',
    user: null,  // Will be loaded from server
    watchlist: [],
    history: [],
    reminders: [],
    language: localStorage.getItem('language') || 'en',
    searchType: 'both',
    currentResults: [],
    filters: {
        genres: [],
        types: [],
        yearMin: 1970,
        yearMax: 2025,
        ratingMin: 0,
        language: '',
        runtime: ''
    },
    currentMovie: null
};

const genres = ['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance', 'Thriller', 'Animation', 'Documentary', 'Adventure', 'Fantasy', 'Mystery', 'Crime', 'Family', 'Biography'];

// ============ LOCALIZATION ============
const LANG = {
    en: {
        search: "Search movies and TV shows...",
        watchlist: "My Watchlist",
        history: "History",
        profile: "Profile",
        discovery: "Discovery",
        surpriseMe: "Surprise Me",
        hiddenGems: "Hidden Gems",
        bingeWorthy: "Binge-Worthy",
        newReleases: "New Releases",
        filters: "Filters",
        genre: "Genre",
        type: "Type",
        yearRange: "Year Range",
        minRating: "Min IMDb Rating",
        language: "Language",
        runtime: "Runtime",
        clearFilters: "Clear Filters",
        whatsYourMood: "What's your mood?",
        getRecommendations: "Get AI Recommendations",
        becauseYouLiked: "Because You Liked",
        trending: "Trending Now",
        relevance: "Relevance",
        rating: "IMDb Rating",
        year: "Year",
        title: "Title A-Z",
        stats: "Stats",
        totalWatched: "Total Watched",
        avgRating: "Avg IMDb Rating",
        favoriteGenre: "Favorite Genre",
        genreBreakdown: "Genre Breakdown",
        clearHistory: "Clear History",
        exportTxt: "Export as TXT",
        exportJson: "Export as JSON",
        import: "Import Watchlist",
        reminders: "Reminders",
        home: "Home",
        search: "Search",
        wantToWatch: "Want to Watch",
        watching: "Watching",
        finished: "Finished",
        addNotes: "Add notes...",
        trailer: "Watch Trailer",
        remindMe: "Remind Me",
        watchTrailer: "▶ Watch Trailer",
        behindScenes: "Behind the Scenes",
        interviews: "Interviews",
        whereToWatch: "Where to Watch",
        aiInsight: "AI Insight",
        cast: "Cast",
        director: "Director",
        writer: "Writer",
        awards: "Awards",
        reviews: "Reviews",
        seasons: "Seasons",
        episodes: "Episodes",
        network: "Network",
        status: "Status",
        ended: "Ended",
        ongoing: "Ongoing",
        cancelled: "Cancelled",
        certifiedFresh: "Certified Fresh",
        mixed: "Mixed",
        rotten: "Rotten",
        universalAcclaim: "🟢 Universal Acclaim",
        generallyFavorable: "🟡 Generally Favorable",
        mixedOrNegative: "🔴 Mixed or Negative"
    },
    hi: {
        search: "फिल्में और टीवी शो खोजें...",
        watchlist: "मेरी वॉचलिस्ट",
        history: "इतिहास",
        profile: "प्रोफ़ाइल",
        discovery: "खोज",
        surpriseMe: "आश्चर्यचकित करें",
        hiddenGems: "छुपे हुए रत्न",
        bingeWorthy: "बिंग-वर्थी",
        newReleases: "नई रिलीज़",
        filters: "फ़िल्टर",
        genre: "शैली",
        type: "प्रकार",
        yearRange: "वर्ष सीमा",
        minRating: "न्यूनतम IMDb रेटिंग",
        language: "भाषा",
        runtime: "रनटाइम",
        clearFilters: "फ़िल्टर साफ़ करें",
        whatsYourMood: "आपका मूड क्या है?",
        getRecommendations: "AI सिफारिशें प्राप्त करें",
        becauseYouLiked: "आपने पसंद किया",
        trending: "ट्रेंडिंग",
        relevance: "प्रासंगिकता",
        rating: "IMDb रेटिंग",
        year: "वर्ष",
        title: "शीर्षक A-Z",
        stats: "आंकड़े",
        totalWatched: "कुल देखा",
        avgRating: "औसत IMDb रेटिंग",
        favoriteGenre: "पसंदीदा शैली",
        genreBreakdown: "शैली विवरण",
        clearHistory: "इतिहास साफ़ करें",
        exportTxt: "TXT के रूप में निर्यात करें",
        exportJson: "JSON के रूप में निर्यात करें",
        import: "वॉचलिस्ट आयात करें",
        reminders: "अनुस्मारक",
        home: "होम",
        search: "खोजें",
        wantToWatch: "देखना चाहते हैं",
        watching: "देख रहे हैं",
        finished: "समाप्त",
        addNotes: "नोट्स जोड़ें...",
        trailer: "ट्रेलर देखें",
        remindMe: "याद दिलाएं",
        watchTrailer: "▶ ट्रेलर देखें",
        behindScenes: "बहुत पीछे के दृश्य",
        interviews: "साक्षात्कार",
        whereToWatch: "कहां देखें",
        aiInsight: "AI अंतर्दृष्टि",
        cast: "कलाकार",
        director: "निदेशक",
        writer: "लेखक",
        awards: "पुरस्कार",
        reviews: "समीक्षाएं",
        seasons: "सीज़न",
        episodes: "एपिसोड",
        network: "नेटवर्क",
        status: "स्थिति",
        ended: "समाप्त",
        ongoing: "जारी",
        cancelled: "रद्द",
        certifiedFresh: "प्रमाणित ताज़ा",
        mixed: "मिश्रित",
        rotten: "सड़ा हुआ",
        universalAcclaim: "🟢 सार्वभौमिक प्रशंसा",
        generallyFavorable: "🟡 आम तौर पर अनुकूल",
        mixedOrNegative: "🔴 मिश्रित या नकारात्मक"
    },
    es: {
        search: "Buscar películas y programas de TV...",
        watchlist: "Mi Lista",
        history: "Historial",
        profile: "Perfil",
        discovery: "Descubrimiento",
        surpriseMe: "Sorpréndeme",
        hiddenGems: "Joyas Ocultas",
        bingeWorthy: "Para Ver en Serie",
        newReleases: "Nuevos Lanzamientos",
        filters: "Filtros",
        genre: "Género",
        type: "Tipo",
        yearRange: "Rango de Años",
        minRating: "Calificación IMDb Mínima",
        language: "Idioma",
        runtime: "Duración",
        clearFilters: "Limpiar Filtros",
        whatsYourMood: "¿Cuál es tu estado de ánimo?",
        getRecommendations: "Obtener Recomendaciones IA",
        becauseYouLiked: "Porque Te Gustó",
        trending: "Tendencias",
        relevance: "Relevancia",
        rating: "Calificación IMDb",
        year: "Año",
        title: "Título A-Z",
        stats: "Estadísticas",
        totalWatched: "Total Visto",
        avgRating: "Calificación IMDb Promedio",
        favoriteGenre: "Género Favorito",
        genreBreakdown: "Desglose de Géneros",
        clearHistory: "Limpiar Historial",
        exportTxt: "Exportar como TXT",
        exportJson: "Exportar como JSON",
        import: "Importar Lista",
        reminders: "Recordatorios",
        home: "Inicio",
        search: "Buscar",
        wantToWatch: "Quiero Ver",
        watching: "Viendo",
        finished: "Terminado",
        addNotes: "Añadir notas...",
        trailer: "Ver Tráiler",
        remindMe: "Recordarme",
        watchTrailer: "▶ Ver Tráiler",
        behindScenes: "Detrás de Cámaras",
        interviews: "Entrevistas",
        whereToWatch: "Dónde Ver",
        aiInsight: "Perspectiva IA",
        cast: "Reparto",
        director: "Director",
        writer: "Guion",
        awards: "Premios",
        reviews: "Reseñas",
        seasons: "Temporadas",
        episodes: "Episodios",
        network: "Red",
        status: "Estado",
        ended: "Terminado",
        ongoing: "En curso",
        cancelled: "Cancelado",
        certifiedFresh: "Certificado Fresco",
        mixed: "Mixto",
        rotten: "Podrido",
        universalAcclaim: "🟢 Acclaim Universal",
        generallyFavorable: "🟡 Generalmente Favorable",
        mixedOrNegative: "🔴 Mixto o Negativo"
    },
    fr: {
        search: "Rechercher des films et séries...",
        watchlist: "Ma Liste",
        history: "Historique",
        profile: "Profil",
        discovery: "Découverte",
        surpriseMe: "Surprenez-moi",
        hiddenGems: "Pépites Cachées",
        bingeWorthy: "À Binger",
        newReleases: "Nouveautés",
        filters: "Filtres",
        genre: "Genre",
        type: "Type",
        yearRange: "Plage d'Années",
        minRating: "Note IMDb Minimale",
        language: "Langue",
        runtime: "Durée",
        clearFilters: "Effacer les Filtres",
        whatsYourMood: "Quel est votre humeur?",
        getRecommendations: "Obtenir des Recommandations IA",
        becauseYouLiked: "Parce que Vous Avez Aimé",
        trending: "Tendances",
        relevance: "Pertinence",
        rating: "Note IMDb",
        year: "Année",
        title: "Titre A-Z",
        stats: "Statistiques",
        totalWatched: "Total Vu",
        avgRating: "Note IMDb Moyenne",
        favoriteGenre: "Genre Favori",
        genreBreakdown: "Répartition des Genres",
        clearHistory: "Effacer l'Historique",
        exportTxt: "Exporter en TXT",
        exportJson: "Exporter en JSON",
        import: "Importer la Liste",
        reminders: "Rappels",
        home: "Accueil",
        search: "Rechercher",
        wantToWatch: "À Voir",
        watching: "En Cours",
        finished: "Terminé",
        addNotes: "Ajouter des notes...",
        trailer: "Voir la Bande-annonce",
        remindMe: "Me Rappeler",
        watchTrailer: "▶ Voir la Bande-annonce",
        behindScenes: "Coulisses",
        interviews: "Interviews",
        whereToWatch: "Où Regarder",
        aiInsight: "Perspective IA",
        cast: "Distribution",
        director: "Réalisateur",
        writer: "Scénariste",
        awards: "Prix",
        reviews: "Critiques",
        seasons: "Saisons",
        episodes: "Épisodes",
        network: "Réseau",
        status: "Statut",
        ended: "Terminé",
        ongoing: "En Cours",
        cancelled: "Annulé",
        certifiedFresh: "Certifié Frais",
        mixed: "Mixte",
        rotten: "Pourri",
        universalAcclaim: "🟢 Acclamation Universelle",
        generallyFavorable: "🟡 Généralement Favorable",
        mixedOrNegative: "🔴 Mixte ou Négatif"
    }
};

// ============ INITIALIZATION ============
document.addEventListener('DOMContentLoaded', () => {
    // Initialize app immediately, fetch config in background
    initializeApp();
    fetchConfig();
});

async function fetchConfig() {
    try {
        const response = await fetch('/api/config');
        const config = await response.json();
        state.omdbKey = config.omdb_key;
        state.user = config.user_logged_in ? { name: config.user_name } : null;
    } catch (error) {
        console.error('Failed to fetch config:', error);
        // Fallback to hardcoded key if fetch fails
        state.omdbKey = '2b4844fb';
    }
}

function initializeApp() {
    // Check if user is logged in
    if (!state.user) {
        document.getElementById('authScreen').classList.remove('hidden');
        // Show login form by default
        showLoginForm();
        // Delay genre chips initialization to ensure DOM is ready
        setTimeout(() => initializeGenreChips(), 100);
    } else {
        loadApp();
    }

    // Initialize genre filters
    initializeGenreFilters();
    
    // Set language
    setLanguage(state.language);
    
    // Setup search debounce
    setupSearchDebounce();
    
    // Load trending
    loadTrending();
}

function initializeGenreChips() {
    const container = document.getElementById('genreChips');
    if (!container) {
        console.error('genreChips container not found');
        return;
    }
    container.innerHTML = genres.map(genre => 
        `<button class="genre-chip" data-genre="${genre}" onclick="toggleGenreChip(this)">${genre}</button>`
    ).join('');
}

function initializeGenreFilters() {
    const container = document.getElementById('genreFilters');
    container.innerHTML = genres.map(genre => 
        `<button class="filter-chip" data-genre="${genre}" onclick="toggleGenreFilter('${genre}')">${genre}</button>`
    ).join('');
}

function toggleGenreChip(chip) {
    chip.classList.toggle('selected');
    const selected = document.querySelectorAll('#genreChips .genre-chip.selected');
    if (selected.length > 3) {
        chip.classList.remove('selected');
        showToast('Please select only 3 genres');
    }
}


// ============ AUTHENTICATION FUNCTIONS ============

function showLoginForm() {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
}

function showRegisterForm() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
}

async function handleLogin() {
    const usernameOrEmail = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    if (!usernameOrEmail || !password) {
        showToast('Please fill in all fields');
        return;
    }
    
    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username_or_email: usernameOrEmail, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            state.user = data.user;
            document.getElementById('authScreen').classList.add('hidden');
            loadApp();
            showToast('Welcome back!');
        } else {
            showToast(data.error || 'Login failed');
        }
    } catch (error) {
        console.error('Login error:', error);
        showToast('Login failed. Please try again.');
    }
}

async function handleRegister() {
    const username = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const name = document.getElementById('regName').value.trim();
    const selectedGenres = Array.from(document.querySelectorAll('#genreChips .genre-chip.selected'))
        .map(chip => chip.dataset.genre);
    
    if (!username || !email || !password || !name) {
        showToast('Please fill in all fields');
        return;
    }
    
    if (selectedGenres.length !== 3) {
        showToast('Please select exactly 3 genres');
        return;
    }
    
    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password, name, favorite_genres: selectedGenres })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            state.user = data.user;
            document.getElementById('authScreen').classList.add('hidden');
            loadApp();
            showToast('Account created successfully!');
        } else {
            showToast(data.error || 'Registration failed');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showToast('Registration failed. Please try again.');
    }
}

async function handleLogout() {
    try {
        await fetch('/api/auth/logout', { method: 'POST' });
        state.user = null;
        state.watchlist = [];
        state.history = [];
        state.reminders = [];
        document.getElementById('authScreen').classList.remove('hidden');
        showLoginForm();
        showToast('Logged out successfully');
    } catch (error) {
        console.error('Logout error:', error);
        showToast('Logout failed');
    }
}

function loadApp() {
    // Update profile avatar
    const initial = state.user.name.charAt(0).toUpperCase();
    document.getElementById('profileAvatar').textContent = initial;
    document.getElementById('profileAvatarLarge').textContent = initial;
    document.getElementById('profileName').textContent = state.user.name;
    document.getElementById('profileJoinDate').textContent = `Welcome back!`;
    
    // Load user data from server
    loadWatchlist();
    loadHistory();
    loadReminders();
    updateStats();
}

// ============ SEARCH ============
let searchTimeout;
function setupSearchDebounce() {
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            const query = e.target.value.trim();
            if (query.length >= 2) {
                searchMovies(query);
            } else if (query.length === 0) {
                loadTrending();
            }
        }, 300);
    });
}

function setSearchType(type) {
    state.searchType = type;
    document.querySelectorAll('.search-type-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.type === type);
    });
    
    const query = document.getElementById('searchInput').value.trim();
    if (query) {
        searchMovies(query);
    }
}

async function searchMovies(query) {
    showSkeleton();
    
    try {
        let typeParam = '';
        if (state.searchType === 'movie') typeParam = '&type=movie';
        else if (state.searchType === 'series') typeParam = '&type=series';
        
        const response = await fetch(`https://www.omdbapi.com/?apikey=${state.omdbKey}&s=${encodeURIComponent(query)}${typeParam}`);
        const data = await response.json();
        
        if (data.Response === 'True') {
            state.currentResults = data.Search;
            applyFilters();
            document.getElementById('resultsTitle').textContent = `Results for "${query}"`;
        } else {
            showNoResults();
        }
    } catch (error) {
        console.error('Search error:', error);
        showToast('Search failed. Please try again.');
    }
}

async function loadTrending() {
    showSkeleton();
    
    try {
        const queries = ['action', 'drama', 'comedy', 'sci-fi'];
        const results = [];
        
        for (const query of queries) {
            const response = await fetch(`https://www.omdbapi.com/?apikey=${state.omdbKey}&s=${query}&type=movie`);
            const data = await response.json();
            if (data.Response === 'True') {
                results.push(...data.Search.slice(0, 3));
            }
        }
        
        state.currentResults = results.slice(0, 12);
        renderMovies(state.currentResults);
    } catch (error) {
        console.error('Trending error:', error);
        showNoResults();
    }
}

// ============ FILTERS ============
function toggleGenreFilter(genre) {
    const index = state.filters.genres.indexOf(genre);
    if (index > -1) {
        state.filters.genres.splice(index, 1);
    } else {
        state.filters.genres.push(genre);
    }
    
    document.querySelectorAll('#genreFilters .filter-chip').forEach(chip => {
        chip.classList.toggle('active', state.filters.genres.includes(chip.dataset.genre));
    });
    
    applyFilters();
}

function toggleTypeFilter(type) {
    const index = state.filters.types.indexOf(type);
    if (index > -1) {
        state.filters.types.splice(index, 1);
    } else {
        state.filters.types.push(type);
    }
    
    document.querySelectorAll('.filter-group .filter-chip[data-filter]').forEach(chip => {
        chip.classList.toggle('active', state.filters.types.includes(chip.dataset.filter));
    });
    
    applyFilters();
}

function updateYearFilter() {
    state.filters.yearMin = parseInt(document.getElementById('yearMin').value);
    state.filters.yearMax = parseInt(document.getElementById('yearMax').value);
    document.getElementById('yearRangeLabel').textContent = `${state.filters.yearMin} - ${state.filters.yearMax}`;
    applyFilters();
}

function updateRatingFilter() {
    state.filters.ratingMin = parseFloat(document.getElementById('ratingMin').value);
    document.getElementById('ratingLabel').textContent = `${state.filters.ratingMin}+`;
    applyFilters();
}

function setRuntimeFilter(runtime) {
    state.filters.runtime = runtime;
    document.querySelectorAll('.filter-group .filter-chip').forEach(chip => {
        if (chip.textContent.includes('Short') || chip.textContent.includes('Standard') || chip.textContent.includes('Long')) {
            chip.classList.toggle('active', state.filters.runtime === runtime);
        }
    });
    applyFilters();
}

async function applyFilters() {
    if (state.currentResults.length === 0) return;
    
    let filtered = [...state.currentResults];
    
    // Apply type filter
    if (state.filters.types.length > 0) {
        filtered = filtered.filter(movie => {
            if (state.filters.types.includes('movie') && movie.Type === 'movie') return true;
            if (state.filters.types.includes('series') && movie.Type === 'series') return true;
            return false;
        });
    }
    
    // Apply year filter
    filtered = filtered.filter(movie => {
        const year = parseInt(movie.Year);
        return year >= state.filters.yearMin && year <= state.filters.yearMax;
    });
    
    // Get detailed data for remaining filters
    const detailedResults = await Promise.all(
        filtered.slice(0, 20).map(movie => getMovieDetails(movie.imdbID))
    );
    
    // Filter out failed API calls
    let validResults = detailedResults.filter(m => m && m.imdbID);
    
    // Apply rating filter
    if (state.filters.ratingMin > 0) {
        validResults = validResults.filter(movie => {
            const rating = parseFloat(movie.imdbRating) || 0;
            return rating >= state.filters.ratingMin;
        });
    }
    
    // Apply language filter
    if (state.filters.language) {
        validResults = validResults.filter(movie => {
            return movie.Language && movie.Language.includes(state.filters.language);
        });
    }
    
    // Apply runtime filter
    if (state.filters.runtime) {
        validResults = validResults.filter(movie => {
            const runtime = parseInt(movie.Runtime) || 0;
            if (state.filters.runtime === 'short') return runtime < 90;
            if (state.filters.runtime === 'standard') return runtime >= 90 && runtime <= 150;
            if (state.filters.runtime === 'long') return runtime > 150;
            return true;
        });
    }
    
    renderMovies(validResults);
}

function clearFilters() {
    state.filters = {
        genres: [],
        types: [],
        yearMin: 1970,
        yearMax: 2025,
        ratingMin: 0,
        language: '',
        runtime: ''
    };
    
    document.getElementById('yearMin').value = 1970;
    document.getElementById('yearMax').value = 2025;
    document.getElementById('ratingMin').value = 0;
    document.getElementById('languageFilter').value = '';
    document.getElementById('yearRangeLabel').textContent = '1970 - 2025';
    document.getElementById('ratingLabel').textContent = '0+';
    
    document.querySelectorAll('.filter-chip').forEach(chip => chip.classList.remove('active'));
    
    renderMovies(state.currentResults);
}

// ============ RENDERING ============
function showSkeleton() {
    const grid = document.getElementById('movieGrid');
    grid.innerHTML = Array(8).fill(`
        <div class="skeleton-card">
            <div class="skeleton skeleton-poster"></div>
            <div class="skeleton-info">
                <div class="skeleton skeleton-title"></div>
                <div class="skeleton skeleton-meta"></div>
            </div>
        </div>
    `).join('');
}

function showNoResults() {
    const grid = document.getElementById('movieGrid');
    grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: var(--text-secondary);">
            <div style="font-size: 4rem; margin-bottom: 16px;">🎬</div>
            <h3>No results found</h3>
            <p>Try adjusting your search or filters</p>
        </div>
    `;
}

function renderMovies(movies) {
    const grid = document.getElementById('movieGrid');
    
    if (!movies || movies.length === 0) {
        showNoResults();
        return;
    }
    
    grid.innerHTML = movies.map(movie => createMovieCard(movie)).join('');
}

function createMovieCard(movie) {
    const poster = movie.Poster !== 'N/A' ? movie.Poster : '';
    const rating = movie.imdbRating ? parseFloat(movie.imdbRating) : 0;
    const ratingClass = rating >= 7 ? 'high' : rating >= 5 ? 'medium' : 'low';
    const ratingPercent = (rating / 10) * 100;
    
    return `
        <div class="movie-card" onclick="openDetailPanel('${movie.imdbID}')">
            ${poster ? 
                `<img src="${poster}" alt="${movie.Title}" class="movie-poster" loading="lazy">` :
                `<div class="movie-poster placeholder">🎬</div>`
            }
            <div class="movie-info">
                <div class="movie-title">${movie.Title}</div>
                <div class="movie-meta">
                    <span>${movie.Year}</span>
                    <span>•</span>
                    <span>${movie.Type === 'movie' ? 'Movie' : 'TV Series'}</span>
                </div>
                ${rating > 0 ? `
                    <div class="movie-rating">
                        <div class="rating-bar">
                            <div class="rating-fill ${ratingClass}" style="width: ${ratingPercent}%"></div>
                        </div>
                        <span class="rating-value">${rating}</span>
                    </div>
                ` : ''}
            </div>
            <div class="movie-card-overlay">
                <div class="card-actions">
                    <button class="card-action-btn" onclick="event.stopPropagation(); addToWatchlist('${movie.imdbID}')">+ Watchlist</button>
                    <button class="card-action-btn" onclick="event.stopPropagation(); openTrailer('${movie.Title}', '${movie.Year}')">▶ Trailer</button>
                </div>
            </div>
        </div>
    `;
}

// ============ DETAIL PANEL ============
async function openDetailPanel(imdbID) {
    const panel = document.getElementById('detailPanel');
    const content = document.getElementById('detailContent');
    
    panel.classList.add('open');
    content.innerHTML = '<div style="text-align: center; padding: 40px;">Loading...</div>';
    
    try {
        const movie = await getMovieDetails(imdbID);
        state.currentMovie = movie;
        
        // Add to history
        addToHistory(movie);
        
        content.innerHTML = createDetailContent(movie);
    } catch (error) {
        console.error('Detail error:', error);
        content.innerHTML = '<div style="text-align: center; padding: 40px;">Failed to load details</div>';
    }
}

function closeDetailPanel() {
    document.getElementById('detailPanel').classList.remove('open');
}

async function getMovieDetails(imdbID) {
    const response = await fetch(`https://www.omdbapi.com/?apikey=${state.omdbKey}&i=${imdbID}&plot=full`);
    return await response.json();
}

function createDetailContent(movie) {
    const poster = movie.Poster !== 'N/A' ? movie.Poster : '';
    const rating = parseFloat(movie.imdbRating) || 0;
    const ratingClass = rating >= 7 ? 'high' : rating >= 5 ? 'medium' : 'low';
    
    // Get RT score
    const rtScore = movie.Ratings?.find(r => r.Source === 'Rotten Tomatoes')?.Value || 'N/A';
    const rtValue = parseInt(rtScore) || 0;
    const metascore = parseInt(movie.Metascore) || 0;
    
    // Critic verdict
    let verdict = '';
    let verdictClass = '';
    if (rating >= 7 && rtValue >= 70 && metascore >= 70) {
        verdict = getText('universalAcclaim');
        verdictClass = 'acclaim';
    } else if (rating >= 5 || rtValue >= 50 || metascore >= 50) {
        verdict = getText('generallyFavorable');
        verdictClass = 'favorable';
    } else {
        verdict = getText('mixedOrNegative');
        verdictClass = 'negative';
    }
    
    // RT badge
    let rtBadge = '';
    if (rtValue >= 60) {
        rtBadge = `<span class="status-badge fresh">${getText('certifiedFresh')}</span>`;
    } else if (rtValue >= 40) {
        rtBadge = `<span class="status-badge mixed">${getText('mixed')}</span>`;
    } else if (rtValue > 0) {
        rtBadge = `<span class="status-badge rotten">${getText('rotten')}</span>`;
    }
    
    // Cast list
    const castList = movie.Actors ? movie.Actors.split(',').slice(0, 5).map(actor => {
        const [name, ...charParts] = actor.trim().split(' ');
        return `
            <div class="cast-item" onclick="searchActor('${actor.trim()}')">
                <div class="cast-name">${actor.trim()}</div>
            </div>
        `;
    }).join('') : '';
    
    // TV Show specific
    const tvShowSection = movie.Type === 'series' ? createTVShowSection(movie) : '';
    
    // Similar content
    const similarSection = `
        <div class="detail-section">
            <h3 class="detail-section-title">Similar Content</h3>
            <div class="similar-row" id="similarRow">
                <span style="color: var(--text-secondary);">Loading similar content...</span>
            </div>
        </div>
    `;
    
    return `
        ${poster ? `<img src="${poster}" alt="${movie.Title}" class="detail-poster">` : ''}
        <h2 class="detail-title">${movie.Title}</h2>
        <div class="detail-meta">
            <span>${movie.Year}</span>
            <span>•</span>
            <span>${movie.Runtime}</span>
            <span>•</span>
            <span>${movie.Genre}</span>
            <span>•</span>
            <span>${movie.Language}</span>
        </div>
        
        <div class="detail-rating">
            <div class="rating-badge imdb">
                <span>⭐</span>
                <span>IMDb: ${rating}/10</span>
            </div>
            ${metascore > 0 ? `
                <div class="rating-badge metascore">
                    <span>📊</span>
                    <span>Metascore: ${metascore}/100</span>
                </div>
            ` : ''}
            ${rtScore !== 'N/A' ? `
                <div class="rating-badge rotten">
                    <span>🍅</span>
                    <span>RT: ${rtScore}</span>
                </div>
            ` : ''}
            ${rtBadge}
        </div>
        
        <div class="critic-verdict ${verdictClass}">${verdict}</div>
        
        ${movie.Awards ? `
            <div class="awards-badge">
                <span>🏆</span>
                <span>${movie.Awards}</span>
            </div>
        ` : ''}
        
        <div class="detail-actions">
            <button class="detail-btn primary" onclick="openTrailer('${movie.Title}', '${movie.Year}')">
                <span>▶</span>
                <span>${getText('watchTrailer')}</span>
            </button>
            <button class="detail-btn" onclick="addToWatchlist('${movie.imdbID}')">
                <span>+</span>
                <span>${getText('watchlist')}</span>
            </button>
            <button class="detail-btn" onclick="openReminderModal('${movie.imdbID}')">
                <span>🔔</span>
                <span>${getText('remindMe')}</span>
            </button>
            <button class="detail-btn" onclick="openJustWatch('${movie.Title}')">
                <span>📺</span>
                <span>${getText('whereToWatch')}</span>
            </button>
        </div>
        
        <p class="detail-plot">${movie.Plot}</p>
        
        ${tvShowSection}
        
        <div class="detail-section">
            <h3 class="detail-section-title">${getText('cast')}</h3>
            <div class="cast-list">
                ${castList}
            </div>
        </div>
        
        <div class="detail-section">
            <h3 class="detail-section-title">${getText('director')}</h3>
            <p style="color: var(--text-secondary); margin-bottom: 8px;">${movie.Director}</p>
            <button class="btn btn-secondary" onclick="searchDirector('${movie.Director}')">More from this director</button>
        </div>
        
        <div class="detail-section">
            <h3 class="detail-section-title">${getText('writer')}</h3>
            <p style="color: var(--text-secondary);">${movie.Writer}</p>
        </div>
        
        ${similarSection}
    `;
}

function createTVShowSection(movie) {
    const totalSeasons = parseInt(movie.totalSeasons) || 0;
    const yearRange = movie.Year.split('–');
    const startYear = yearRange[0];
    const endYear = yearRange[1] || 'Present';
    
    let status = 'ended';
    if (endYear === 'Present') status = 'ongoing';
    
    const seasonCards = Array.from({ length: Math.min(totalSeasons, 10) }, (_, i) => `
        <div class="season-card">
            <div class="season-number">S${i + 1}</div>
            <div class="season-year">${parseInt(startYear) + i}</div>
        </div>
    `).join('');
    
    return `
        <div class="detail-section">
            <h3 class="detail-section-title">TV Series Info</h3>
            <div style="display: flex; gap: 16px; margin-bottom: 16px; flex-wrap: wrap;">
                <span class="show-status ${status}">${getText(status)}</span>
                <span style="color: var(--text-secondary);">${startYear} – ${endYear}</span>
                <span style="color: var(--text-secondary);">${getText('seasons')}: ${totalSeasons}</span>
            </div>
            ${totalSeasons > 0 ? `
                <h4 style="margin-bottom: 8px;">${getText('seasons')}</h4>
                <div class="season-cards">
                    ${seasonCards}
                </div>
            ` : ''}
        </div>
    `;
}

// ============ AI FEATURES ============
async function getAIMoodRecommendations() {
    const mood = document.getElementById('moodInput').value.trim();
    if (!mood) {
        showToast('Please enter your mood');
        return;
    }
    
    if (!state.claudeKey) {
        showToast('Claude API key required for AI features');
        return;
    }
    
    const grid = document.getElementById('movieGrid');
    grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px;">🤖 AI is thinking...</div>';
    
    try {
        const prompt = `You are a movie expert. Based on this mood/preference: "${mood}", suggest 6 movie or TV show titles with a one-line reason for each. Return ONLY a JSON array: [{title, year, reason}]`;
        
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': state.claudeKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-sonnet-4-20250514',
                max_tokens: 1000,
                messages: [{ role: 'user', content: prompt }]
            })
        });
        
        const data = await response.json();
        const content = data.content[0].text;
        const jsonMatch = content.match(/\[.*\]/s);
        
        if (jsonMatch) {
            const suggestions = JSON.parse(jsonMatch[0]);
            
            // Fetch details for each suggestion
            const movies = await Promise.all(
                suggestions.map(async (suggestion) => {
                    try {
                        const response = await fetch(`https://www.omdbapi.com/?apikey=${state.omdbKey}&t=${encodeURIComponent(suggestion.title)}&y=${suggestion.year}`);
                        const data = await response.json();
                        if (data.Response === 'True') {
                            return { ...data, reason: suggestion.reason };
                        }
                        return null;
                    } catch {
                        return null;
                    }
                })
            );
            
            const validMovies = movies.filter(m => m);
            
            if (validMovies.length > 0) {
                grid.innerHTML = validMovies.map(movie => `
                    <div class="movie-card" onclick="openDetailPanel('${movie.imdbID}')">
                        ${movie.Poster !== 'N/A' ? 
                            `<img src="${movie.Poster}" alt="${movie.Title}" class="movie-poster">` :
                            `<div class="movie-poster placeholder">🎬</div>`
                        }
                        <div class="movie-info">
                            <div class="movie-title">${movie.Title}</div>
                            <div class="movie-meta">
                                <span>${movie.Year}</span>
                            </div>
                            <div style="font-size: 0.75rem; color: var(--accent-blue); margin-top: 4px;">${movie.reason}</div>
                        </div>
                    </div>
                `).join('');
            } else {
                grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px;">No movies found for suggestions</div>';
            }
        } else {
            grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px;">Could not parse AI response</div>';
        }
    } catch (error) {
        console.error('AI error:', error);
        grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px;">AI feature failed. Please try again.</div>';
    }
}

async function getAIInsight(imdbID) {
    if (!state.claudeKey) {
        showToast('Claude API key required for AI features');
        return;
    }
    
    const movie = await getMovieDetails(imdbID);
    const resultDiv = document.getElementById('aiInsightResult');
    resultDiv.innerHTML = '<p style="color: var(--text-secondary);">✨ AI is analyzing...</p>';
    
    try {
        const prompt = `Given this movie: ${movie.Title} (${movie.Year}), Genre: ${movie.Genre}, Plot: ${movie.Plot}. Write a 3-sentence compelling reason why someone should watch this. Also suggest the perfect mood/occasion to watch it.`;
        
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': state.claudeKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-sonnet-4-20250514',
                max_tokens: 500,
                messages: [{ role: 'user', content: prompt }]
            })
        });
        
        const data = await response.json();
        const insight = data.content[0].text;
        
        resultDiv.innerHTML = `
            <div class="ai-insight">
                <div class="ai-insight-header">
                    <span>✨</span>
                    <span>AI Pick</span>
                </div>
                <div class="ai-insight-content">${insight}</div>
            </div>
        `;
    } catch (error) {
        console.error('AI insight error:', error);
        resultDiv.innerHTML = '<p style="color: var(--danger);">Failed to get AI insight</p>';
    }
}

async function loadBecauseYouLiked() {
    const recentHistory = state.history.slice(-5);
    if (recentHistory.length < 2) {
        document.getElementById('becauseYouLikedSection').style.display = 'none';
        return;
    }
    
    if (!state.claudeKey) {
        document.getElementById('becauseYouLikedSection').style.display = 'none';
        return;
    }
    
    try {
        const titles = recentHistory.map(h => h.title).join(', ');
        const prompt = `I liked these movies: ${titles}. Suggest 5 similar titles as JSON [{title, year}]`;
        
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': state.claudeKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-sonnet-4-20250514',
                max_tokens: 500,
                messages: [{ role: 'user', content: prompt }]
            })
        });
        
        const data = await response.json();
        const content = data.content[0].text;
        const jsonMatch = content.match(/\[.*\]/s);
        
        if (jsonMatch) {
            const suggestions = JSON.parse(jsonMatch[0]);
            
            const movies = await Promise.all(
                suggestions.map(async (suggestion) => {
                    try {
                        const response = await fetch(`https://www.omdbapi.com/?apikey=${state.omdbKey}&t=${encodeURIComponent(suggestion.title)}&y=${suggestion.year}`);
                        const data = await response.json();
                        if (data.Response === 'True') return data;
                        return null;
                    } catch {
                        return null;
                    }
                })
            );
            
            const validMovies = movies.filter(m => m);
            
            document.getElementById('becauseYouLikedRow').innerHTML = validMovies.map(movie => `
                <div class="similar-card" onclick="openDetailPanel('${movie.imdbID}')">
                    ${movie.Poster !== 'N/A' ? 
                        `<img src="${movie.Poster}" alt="${movie.Title}" class="similar-poster">` :
                        `<div class="similar-poster" style="display: flex; align-items: center; justify-content: center;">🎬</div>`
                    }
                    <div class="similar-title">${movie.Title}</div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Because you liked error:', error);
    }
}

// ============ DISCOVERY MODES ============
async function surpriseMe() {
    const randomGenre = genres[Math.floor(Math.random() * genres.length)];
    const randomYear = Math.floor(Math.random() * (2025 - 1990) + 1990);
    
    showSkeleton();
    
    try {
        const response = await fetch(`https://www.omdbapi.com/?apikey=${state.omdbKey}&s=${randomGenre}&type=movie&y=${randomYear}`);
        const data = await response.json();
        
        if (data.Response === 'True') {
            state.currentResults = data.Search.slice(0, 12);
            renderMovies(state.currentResults);
            document.getElementById('resultsTitle').textContent = `🎲 Surprise: ${randomGenre} from ${randomYear}`;
        } else {
            surpriseMe(); // Try again
        }
    } catch (error) {
        console.error('Surprise error:', error);
        showToast('Failed to surprise you');
    }
}

async function findHiddenGems() {
    showSkeleton();
    
    try {
        const queries = ['indie', 'art', 'foreign', 'classic'];
        const results = [];
        
        for (const query of queries) {
            const response = await fetch(`https://www.omdbapi.com/?apikey=${state.omdbKey}&s=${query}&type=movie`);
            const data = await response.json();
            if (data.Response === 'True') {
                results.push(...data.Search);
            }
        }
        
        // Get details and filter by rating
        const detailed = await Promise.all(
            results.slice(0, 20).map(m => getMovieDetails(m.imdbID))
        );
        
        const filtered = detailed.filter(m => {
            const rating = parseFloat(m.imdbRating) || 0;
            return rating >= 7.5;
        });
        
        state.currentResults = filtered.slice(0, 12);
        renderMovies(state.currentResults);
        document.getElementById('resultsTitle').textContent = '💎 Hidden Gems';
    } catch (error) {
        console.error('Hidden gems error:', error);
        showToast('Failed to find hidden gems');
    }
}

async function findBingeWorthy() {
    showSkeleton();
    
    try {
        const queries = ['breaking bad', 'game of thrones', 'stranger things', 'the wire'];
        const results = [];
        
        for (const query of queries) {
            const response = await fetch(`https://www.omdbapi.com/?apikey=${state.omdbKey}&s=${query}&type=series`);
            const data = await response.json();
            if (data.Response === 'True') {
                results.push(...data.Search);
            }
        }
        
        state.currentResults = results.slice(0, 12);
        renderMovies(state.currentResults);
        document.getElementById('resultsTitle').textContent = '📺 Binge-Worthy Shows';
    } catch (error) {
        console.error('Binge-worthy error:', error);
        showToast('Failed to find binge-worthy shows');
    }
}

async function findNewReleases() {
    showSkeleton();
    
    try {
        const currentYear = new Date().getFullYear();
        const response = await fetch(`https://www.omdbapi.com/?apikey=${state.omdbKey}&s=2024&type=movie`);
        const data = await response.json();
        
        if (data.Response === 'True') {
            state.currentResults = data.Search.slice(0, 12);
            renderMovies(state.currentResults);
            document.getElementById('resultsTitle').textContent = '🆕 New Releases';
        } else {
            showNoResults();
        }
    } catch (error) {
        console.error('New releases error:', error);
        showToast('Failed to load new releases');
    }
}

// ============ WATCHLIST ============
async function addToWatchlist(imdbID) {
    if (state.watchlist.some(w => w.imdb_id === imdbID)) {
        showToast('Already in watchlist');
        return;
    }
    
    try {
        const movie = await getMovieDetails(imdbID);
        const response = await fetch('/api/watchlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                imdb_id: movie.imdbID,
                title: movie.Title,
                year: movie.Year,
                poster: movie.Poster,
                status: 'want',
                notes: ''
            })
        });
        
        if (response.ok) {
            await loadWatchlist();
            showToast('Added to watchlist');
        }
    } catch (error) {
        console.error('Error adding to watchlist:', error);
        showToast('Failed to add to watchlist');
    }
}

async function loadWatchlist() {
    try {
        const response = await fetch('/api/watchlist');
        if (response.ok) {
            state.watchlist = await response.json();
        }
    } catch (error) {
        console.error('Error loading watchlist:', error);
        state.watchlist = [];
    }
    
    const container = document.getElementById('watchlistList');
    
    if (state.watchlist.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 20px;">Your watchlist is empty</p>';
        return;
    }
    
    container.innerHTML = state.watchlist.map(item => `
        <div class="watchlist-item">
            ${item.poster && item.poster !== 'N/A' ? 
                `<img src="${item.poster}" alt="${item.title}" class="watchlist-poster">` :
                `<div class="watchlist-poster" style="display: flex; align-items: center; justify-content: center;">🎬</div>`
            }
            <div class="watchlist-info">
                <div class="watchlist-title">${item.title}</div>
                <span class="watchlist-status ${item.status}">${getText(item.status === 'want' ? 'wantToWatch' : item.status === 'watching' ? 'watching' : 'finished')}</span>
                ${item.notes ? `<div class="watchlist-notes">"${item.notes}"</div>` : ''}
                <div class="watchlist-actions">
                    <button class="watchlist-action-btn" onclick="updateWatchlistStatus('${item.imdb_id}', 'want')">Want</button>
                    <button class="watchlist-action-btn" onclick="updateWatchlistStatus('${item.imdb_id}', 'watching')">Watching</button>
                    <button class="watchlist-action-btn" onclick="updateWatchlistStatus('${item.imdb_id}', 'finished')">Finished</button>
                    <button class="watchlist-action-btn" onclick="addWatchlistNotes('${item.imdb_id}')">Notes</button>
                    <button class="watchlist-action-btn" onclick="removeFromWatchlist('${item.imdb_id}')">Remove</button>
                </div>
            </div>
        </div>
    `).join('');
}

async function updateWatchlistStatus(imdbID, status) {
    try {
        const response = await fetch(`/api/watchlist/${imdbID}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        
        if (response.ok) {
            await loadWatchlist();
        }
    } catch (error) {
        console.error('Error updating watchlist:', error);
    }
}

async function addWatchlistNotes(imdbID) {
    const item = state.watchlist.find(w => w.imdb_id === imdbID);
    if (item) {
        const notes = prompt('Add notes:', item.notes || '');
        if (notes !== null) {
            try {
                const response = await fetch(`/api/watchlist/${imdbID}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ notes })
                });
                
                if (response.ok) {
                    await loadWatchlist();
                }
            } catch (error) {
                console.error('Error adding notes:', error);
            }
        }
    }
}

async function removeFromWatchlist(imdbID) {
    try {
        const response = await fetch(`/api/watchlist/${imdbID}`, { method: 'DELETE' });
        
        if (response.ok) {
            await loadWatchlist();
            showToast('Removed from watchlist');
        }
    } catch (error) {
        console.error('Error removing from watchlist:', error);
        showToast('Failed to remove from watchlist');
    }
}

function exportWatchlist(format) {
    if (state.watchlist.length === 0) {
        showToast('Watchlist is empty');
        return;
    }
    
    let content, filename, type;
    
    if (format === 'txt') {
        content = state.watchlist.map(item => 
            `${item.title} (${item.year}) - ${item.status.toUpperCase()}${item.notes ? ` - ${item.notes}` : ''}`
        ).join('\n');
        filename = 'watchlist.txt';
        type = 'text/plain';
    } else {
        content = JSON.stringify(state.watchlist, null, 2);
        filename = 'watchlist.json';
        type = 'application/json';
    }
    
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    
    showToast(`Exported as ${format.toUpperCase()}`);
}

function importWatchlist() {
    document.getElementById('importInput').click();
}

function handleImport(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const imported = JSON.parse(e.target.result);
            if (Array.isArray(imported)) {
                imported.forEach(item => {
                    if (!state.watchlist.some(w => w.imdbID === item.imdbID)) {
                        state.watchlist.push(item);
                    }
                });
                localStorage.setItem('watchlist', JSON.stringify(state.watchlist));
                loadWatchlist();
                showToast('Watchlist imported successfully');
            }
        } catch (error) {
            showToast('Failed to import watchlist');
        }
    };
    reader.readAsText(file);
}

// ============ HISTORY ============
async function addToHistory(movie) {
    try {
        const response = await fetch('/api/history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                imdb_id: movie.imdbID,
                title: movie.Title,
                year: movie.Year,
                poster: movie.Poster
            })
        });
        
        if (response.ok) {
            await loadHistory();
            updateStats();
        }
    } catch (error) {
        console.error('Error adding to history:', error);
    }
}

async function loadHistory() {
    try {
        const response = await fetch('/api/history');
        if (response.ok) {
            state.history = await response.json();
        }
    } catch (error) {
        console.error('Error loading history:', error);
        state.history = [];
    }
    
    const container = document.getElementById('historyList');
    
    if (state.history.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 20px;">No history yet</p>';
        return;
    }
    
    container.innerHTML = state.history.map(item => `
        <div class="history-item" onclick="openDetailPanel('${item.imdb_id}')">
            ${item.poster && item.poster !== 'N/A' ? 
                `<img src="${item.poster}" alt="${item.title}" class="history-poster">` :
                `<div class="history-poster" style="display: flex; align-items: center; justify-content: center;">🎬</div>`
            }
            <div class="history-info">
                <div class="history-title">${item.title}</div>
                <div class="history-time">${new Date(item.viewed_at).toLocaleDateString()}</div>
            </div>
        </div>
    `).join('');
}

async function clearHistory() {
    if (confirm('Are you sure you want to clear your history?')) {
        try {
            const response = await fetch('/api/history', { method: 'DELETE' });
            
            if (response.ok) {
                await loadHistory();
                updateStats();
                showToast('History cleared');
            }
        } catch (error) {
            console.error('Error clearing history:', error);
            showToast('Failed to clear history');
        }
    }
}

// ============ STATS ============
function updateStats() {
    document.getElementById('totalWatched').textContent = state.history.length;
    
    if (state.history.length > 0) {
        // Calculate average rating
        const ratings = state.history.map(h => {
            const item = state.currentResults.find(r => r.imdbID === h.imdbID);
            return item ? parseFloat(item.imdbRating) || 0 : 0;
        });
        const avgRating = ratings.reduce((a, b) => a + b, 0) / ratings.length;
        document.getElementById('avgRating').textContent = avgRating.toFixed(1);
        
        // Favorite genre (simplified)
        const genreCounts = {};
        state.profile.favoriteGenres.forEach(g => genreCounts[g] = Math.floor(Math.random() * 10) + 1);
        const topGenre = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0];
        
        if (topGenre) {
            document.getElementById('favoriteGenreName').textContent = topGenre[0];
            document.getElementById('favoriteGenreFill').style.width = `${(topGenre[1] / 10) * 100}%`;
        }
        
        // Genre breakdown
        document.getElementById('genreBreakdown').innerHTML = Object.entries(genreCounts)
            .map(([genre, count]) => `
                <div style="margin-bottom: 8px;">
                    <div style="display: flex; justify-content: space-between; font-size: 0.85rem;">
                        <span>${genre}</span>
                        <span>${count}</span>
                    </div>
                    <div class="genre-bar">
                        <div class="genre-bar-fill" style="width: ${count * 10}%"></div>
                    </div>
                </div>
            `).join('');
    }
}

// ============ REMINDERS ============
function openReminderModal(imdbID) {
    const movie = state.currentResults.find(m => m.imdbID === imdbID) || state.currentMovie;
    if (!movie) return;
    
    const modal = document.getElementById('modal');
    const overlay = document.getElementById('modalOverlay');
    
    document.getElementById('modalTitle').textContent = `Set Reminder for ${movie.Title}`;
    document.getElementById('modalContent').innerHTML = `
        <div class="form-group">
            <label>When to remind?</label>
            <select id="reminderTime" style="width: 100%; padding: 12px; background: var(--bg-tertiary); border: 1px solid var(--glass-border); border-radius: 8px; color: var(--text-primary);">
                <option value="tonight">Tonight</option>
                <option value="weekend">This Weekend</option>
                <option value="custom">Custom Date</option>
            </select>
        </div>
        <div class="form-group" id="customDateGroup" style="display: none;">
            <label>Custom Date & Time</label>
            <input type="datetime-local" id="customDateTime" style="width: 100%; padding: 12px; background: var(--bg-tertiary); border: 1px solid var(--glass-border); border-radius: 8px; color: var(--text-primary);">
        </div>
        <button class="btn btn-primary" onclick="setReminder('${imdbID}')" style="width: 100%">Set Reminder</button>
    `;
    
    document.getElementById('reminderTime').addEventListener('change', (e) => {
        document.getElementById('customDateGroup').style.display = e.target.value === 'custom' ? 'block' : 'none';
    });
    
    overlay.classList.add('open');
}

async function setReminder(imdbID) {
    const movie = state.currentResults.find(m => m.imdbID === imdbID) || state.currentMovie;
    if (!movie) return;
    
    const timeType = document.getElementById('reminderTime').value;
    let reminderDate;
    
    if (timeType === 'tonight') {
        reminderDate = new Date();
        reminderDate.setHours(20, 0, 0, 0);
    } else if (timeType === 'weekend') {
        reminderDate = new Date();
        const day = reminderDate.getDay();
        const diff = 6 - day;
        reminderDate.setDate(reminderDate.getDate() + diff);
        reminderDate.setHours(20, 0, 0, 0);
    } else {
        reminderDate = new Date(document.getElementById('customDateTime').value);
    }
    
    try {
        const response = await fetch('/api/reminders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                imdb_id: movie.imdbID,
                title: movie.Title,
                year: movie.Year,
                poster: movie.Poster,
                reminder_time: reminderDate.toISOString()
            })
        });
        
        if (response.ok) {
            await loadReminders();
            closeModal();
            showToast('Reminder set!');
        }
    } catch (error) {
        console.error('Error setting reminder:', error);
        showToast('Failed to set reminder');
    }
}

async function loadReminders() {
    try {
        const response = await fetch('/api/reminders');
        if (response.ok) {
            state.reminders = await response.json();
        }
    } catch (error) {
        console.error('Error loading reminders:', error);
        state.reminders = [];
    }
    
    const container = document.getElementById('reminderList');
    document.getElementById('reminderBadge').textContent = state.reminders.length;
    
    if (state.reminders.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 20px;">No reminders set</p>';
        return;
    }
    
    container.innerHTML = state.reminders.map(item => `
        <div class="reminder-item">
            ${item.poster && item.poster !== 'N/A' ? 
                `<img src="${item.poster}" alt="${item.title}" class="reminder-poster">` :
                `<div class="reminder-poster" style="display: flex; align-items: center; justify-content: center;">🎬</div>`
            }
            <div class="reminder-info">
                <div class="reminder-title">${item.title}</div>
                <div class="reminder-time">${new Date(item.reminder_time).toLocaleString()}</div>
                <div class="reminder-actions">
                    <button class="reminder-action-btn" onclick="deleteReminder(${item.id})">🗑 Delete</button>
                </div>
            </div>
        </div>
    `).join('');
}

async function deleteReminder(reminderId) {
    try {
        const response = await fetch(`/api/reminders/${reminderId}`, { method: 'DELETE' });
        
        if (response.ok) {
            await loadReminders();
            showToast('Reminder deleted');
        }
    } catch (error) {
        console.error('Error deleting reminder:', error);
        showToast('Failed to delete reminder');
    }
}

function checkReminders() {
    const today = new Date().toDateString();
    state.reminders.forEach(reminder => {
        const reminderDate = new Date(reminder.reminder_time);
        if (reminderDate.toDateString() === today) {
            showToast(`🎬 Reminder: Watch ${reminder.title} tonight!`);
        }
    });
}

// ============ TRAILERS ============
function openTrailer(title, year) {
    const query = encodeURIComponent(`${title} ${year} official trailer`);
    window.open(`https://www.youtube.com/results?search_query=${query}`, '_blank');
}

// ============ WHERE TO WATCH ============
function openJustWatch(title) {
    const query = encodeURIComponent(title);
    window.open(`https://www.justwatch.com/us/search?q=${query}`, '_blank');
}

// ============ SEARCH HELPERS ============
function searchActor(name) {
    document.getElementById('searchInput').value = name;
    searchMovies(name);
    closeDetailPanel();
}

function searchDirector(name) {
    document.getElementById('searchInput').value = name;
    searchMovies(name);
    closeDetailPanel();
}

// ============ SORTING ============
function sortResults() {
    const sortBy = document.getElementById('sortSelect').value;
    
    const sorted = [...state.currentResults].sort((a, b) => {
        if (sortBy === 'rating') {
            return (parseFloat(b.imdbRating) || 0) - (parseFloat(a.imdbRating) || 0);
        } else if (sortBy === 'year') {
            return parseInt(b.Year) - parseInt(a.Year);
        } else if (sortBy === 'title') {
            return a.Title.localeCompare(b.Title);
        }
        return 0;
    });
    
    renderMovies(sorted);
}

// ============ UI HELPERS ============
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

function toggleProfilePanel() {
    document.getElementById('profilePanel').classList.toggle('open');
    closeReminderPanel();
}

function closeProfilePanel() {
    document.getElementById('profilePanel').classList.remove('open');
}

function toggleReminderPanel() {
    document.getElementById('reminderPanel').classList.toggle('open');
    closeProfilePanel();
}

function closeReminderPanel() {
    document.getElementById('reminderPanel').classList.remove('open');
}

function switchProfileTab(tab) {
    document.querySelectorAll('.profile-tab').forEach(t => t.classList.remove('active'));
    document.querySelector(`.profile-tab[data-tab="${tab}"]`).classList.add('active');
    
    document.querySelectorAll('.profile-content').forEach(c => c.classList.remove('active'));
    document.getElementById(`${tab}Content`).classList.add('active');
}

function showToast(message) {
    const toast = document.getElementById('toast');
    document.getElementById('toastMessage').textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 5000);
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('open');
}

// ============ LOCALIZATION ============
function setLanguage(lang) {
    state.language = lang;
    localStorage.setItem('language', lang);
    
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
    });
    
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        if (LANG[lang][key]) {
            el.textContent = LANG[lang][key];
        }
    });
    
    document.getElementById('searchInput').placeholder = LANG[lang].search;
}

function getText(key) {
    return LANG[state.language][key] || LANG['en'][key] || key;
}

// ============ MOBILE ============
function showMobileSection(section) {
    document.querySelectorAll('.mobile-nav-item').forEach(item => item.classList.remove('active'));
    event.currentTarget.classList.add('active');
    
    if (section === 'search') {
        document.querySelector('.search-container').style.display = 'block';
        document.getElementById('searchInput').focus();
    } else {
        document.querySelector('.search-container').style.display = 'none';
    }
}
