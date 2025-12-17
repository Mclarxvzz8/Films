// ===========================
// CONFIG
// ===========================
const API_KEY = "e849d695";
const API_URL = "https://www.omdbapi.com/?apikey=" + API_KEY;

let currentView = "search";

// ===========================
// LOGIN SIMPLES (LocalStorage)
// ===========================

function openLogin() {
    document.getElementById("loginModal").style.display = "flex";
}

function closeLogin() {
    document.getElementById("loginModal").style.display = "none";
}

function doLogin() {
    const name = document.getElementById("loginName").value.trim();
    if (!name) return alert("Digite seu nome!");

    localStorage.setItem("userName", name);
    updateUser();
    closeLogin();
}

function updateUser() {
    const area = document.getElementById("userName");
    const stored = localStorage.getItem("userName");

    area.innerHTML = stored ? `👋 Olá, <b>${stored}</b>` : "";
}

updateUser();

// ===========================
// BUSCA OMDb
// ===========================

async function searchMovies() {
    currentView = "search";

    const query = document.getElementById("searchInput").value;
    if (!query) return;

    const res = await fetch(`${API_URL}&s=${encodeURIComponent(query)}`);
    const data = await res.json();

    if (!data.Search) {
        document.getElementById("results").innerHTML =
            "<p>Nenhum filme encontrado.</p>";
        return;
    }

    renderMovies(data.Search);
    renderCarousel(data.Search);
}

// ===========================
// RENDERIZA GRID
// ===========================

function renderMovies(movies) {
    const container = document.getElementById("results");
    const favorites = getFavorites();

    container.innerHTML = movies.map(movie => {
        const isFav = favorites.some(f => f.imdbID === movie.imdbID);

        return `
        <div class="movie-card" style="position:relative;">
            <button class="favorite-btn ${isFav ? "active" : ""}"
                onclick="toggleFavorite(event, '${movie.imdbID}', '${movie.Title}', '${movie.Poster}', '${movie.Year}')">
                ❤️
            </button>

            <div onclick="openMovie('${movie.imdbID}')">
                <img src="${movie.Poster}" alt="${movie.Title}">
                <h3>${movie.Title}</h3>
                <p>${movie.Year}</p>
            </div>
        </div>
        `;
    }).join("");
}

// ===========================
// CARROSSEL 3D
// ===========================

let angle = 0;

function renderCarousel(movies) {
    const carousel = document.getElementById("carousel");
    if (!carousel) return;

    carousel.innerHTML = "";

    const step = 360 / movies.length;

    movies.forEach((movie, i) => {
        const item = document.createElement("div");
        item.className = "carousel-item";
        item.style.transform = `rotateY(${i * step}deg) translateZ(300px)`;

        item.innerHTML = `
            <img src="${movie.Poster}" onclick="openMovie('${movie.imdbID}')">
        `;

        carousel.appendChild(item);
    });
}

setInterval(() => {
    const carousel = document.getElementById("carousel");
    if (!carousel) return;

    angle += 1;
    carousel.style.transform = `rotateY(${angle}deg)`;
}, 50);

// ===========================
// MODAL FILME
// ===========================

async function openMovie(id) {
    const res = await fetch(`${API_URL}&i=${id}&plot=full`);
    const movie = await res.json();

    const modal = document.getElementById("movieModal");
    const body = document.getElementById("modalBody");

    body.innerHTML = `
        <h2>${movie.Title} (${movie.Year})</h2>
        <img src="${movie.Poster}" style="float:left; width:180px; margin-right:15px;">
        <p><b>Gênero:</b> ${movie.Genre}</p>
        <p><b>Nota:</b> ${movie.imdbRating}</p>
        <p><b>Diretor:</b> ${movie.Director}</p>
        <p><b>Descrição:</b> ${movie.Plot}</p>
        <br><br>
        <button onclick="closeModal()">Fechar</button>
    `;

    modal.style.display = "flex";
}

function closeModal() {
    document.getElementById("movieModal").style.display = "none";
}

// ===========================
// FAVORITOS
// ===========================

function getFavorites() {
    return JSON.parse(localStorage.getItem("favorites")) || [];
}

function saveFavorites(favs) {
    localStorage.setItem("favorites", JSON.stringify(favs));
}

function toggleFavorite(event, id, title, poster, year) {
    event.stopPropagation();

    let favorites = getFavorites();
    const index = favorites.findIndex(f => f.imdbID === id);

    if (index > -1) {
        favorites.splice(index, 1);
    } else {
        favorites.push({ imdbID: id, Title: title, Poster: poster, Year: year });
    }

    saveFavorites(favorites);

    if (currentView === "favorites") {
        showFavorites();
    } else {
        searchMovies();
    }
}

function showFavorites() {
    currentView = "favorites";

    const favorites = getFavorites();
    const container = document.getElementById("results");

    if (favorites.length === 0) {
        container.innerHTML = "<p>Você ainda não tem filmes favoritos ❤️</p>";
        return;
    }

    container.innerHTML = favorites.map(movie => `
        <div class="movie-card" style="position:relative;">
            <button class="favorite-btn active"
                onclick="toggleFavorite(event, '${movie.imdbID}', '${movie.Title}', '${movie.Poster}', '${movie.Year}')">
                ❤️
            </button>

            <div onclick="openMovie('${movie.imdbID}')">
                <img src="${movie.Poster}" alt="${movie.Title}">
                <h3>${movie.Title}</h3>
                <p>${movie.Year}</p>
            </div>
        </div>
    `).join("");
}
