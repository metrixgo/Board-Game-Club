const STORAGE_KEY = "boardGameClubLibrary";

class BoardGame {
  constructor({
    id,
    title,
    genre,
    shortDescription,
    longDescription,
    playTimeMinutes,
    complexity,
    minPlayers,
    maxPlayers,
    imageDataUrl,
  }) {
    this.id = id;
    this.title = title;
    this.genre = genre;
    this.shortDescription = shortDescription;
    this.longDescription = longDescription;
    this.playTimeMinutes = Number(playTimeMinutes);
    this.complexity = Number(complexity);
    this.minPlayers = Number(minPlayers);
    this.maxPlayers = Number(maxPlayers);
    this.imageDataUrl = imageDataUrl;
  }
}

const state = {
  games: loadGames(),
  selectedGameId: null,
};

const refs = {
  searchInput: document.getElementById("search-input"),
  genreFilter: document.getElementById("genre-filter"),
  sortBy: document.getElementById("sort-by"),
  sortDirection: document.getElementById("sort-direction"),
  gameList: document.getElementById("game-list"),
  libraryView: document.getElementById("library-view"),
  detailView: document.getElementById("detail-view"),
  gameDetail: document.getElementById("game-detail"),
  backButton: document.getElementById("back-button"),
  form: document.getElementById("add-game-form"),
};

function loadGames() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((game) => new BoardGame(game));
  } catch {
    return [];
  }
}

function saveGames() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.games));
}

function getVisibleGames() {
  const search = refs.searchInput.value.trim().toLowerCase();
  const genre = refs.genreFilter.value;
  const sortBy = refs.sortBy.value;
  const direction = refs.sortDirection.value === "asc" ? 1 : -1;

  const filtered = state.games.filter((game) => {
    const matchesSearch =
      game.title.toLowerCase().includes(search) ||
      game.shortDescription.toLowerCase().includes(search) ||
      game.longDescription.toLowerCase().includes(search);
    const matchesGenre = !genre || game.genre === genre;
    return matchesSearch && matchesGenre;
  });

  return filtered.sort((a, b) => {
    let comparison = 0;
    if (sortBy === "complexity") comparison = a.complexity - b.complexity;
    else if (sortBy === "time") comparison = a.playTimeMinutes - b.playTimeMinutes;
    else if (sortBy === "players") comparison = a.maxPlayers - b.maxPlayers;
    else comparison = a.title.localeCompare(b.title);
    return comparison * direction;
  });
}

function buildGenreFilter() {
  const genres = [...new Set(state.games.map((game) => game.genre))].sort();
  refs.genreFilter.innerHTML = `<option value="">genre</option>${genres
    .map((genre) => `<option value="${genre}">${genre}</option>`)
    .join("")}`;
}

function renderLibrary() {
  const games = getVisibleGames();
  refs.gameList.innerHTML = games
    .map(
      (game) => `
      <article class="block game-card" data-game-id="${game.id}">
        <img class="game-thumb" src="${game.imageDataUrl}" alt="" />
        <h3>${game.title}</h3>
        <p>${game.shortDescription}</p>
        <p class="small">${game.playTimeMinutes} min</p>
        <p class="small">${game.complexity} / 5</p>
        <p class="small">${game.minPlayers}-${game.maxPlayers}</p>
      </article>
    `
    )
    .join("");

  refs.gameList.querySelectorAll("[data-game-id]").forEach((card) => {
    card.addEventListener("click", () => {
      state.selectedGameId = card.dataset.gameId;
      renderDetail();
    });
  });
}

function renderDetail() {
  const game = state.games.find((entry) => entry.id === state.selectedGameId);
  if (!game) return;

  refs.libraryView.classList.add("hidden");
  refs.detailView.classList.remove("hidden");

  refs.gameDetail.innerHTML = `
    <img class="game-thumb" src="${game.imageDataUrl}" alt="" />
    <h2>${game.title}</h2>
    <div class="detail-meta">
      <div class="block">${game.genre}</div>
      <div class="block">${game.minPlayers}-${game.maxPlayers}</div>
      <div class="block">${game.playTimeMinutes}</div>
      <div class="block">${game.complexity} / 5</div>
    </div>
    <p>${game.longDescription}</p>
  `;
}

function resetToLibrary() {
  state.selectedGameId = null;
  refs.detailView.classList.add("hidden");
  refs.libraryView.classList.remove("hidden");
}

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error());
    reader.readAsDataURL(file);
  });
}

async function handleAddGame(event) {
  event.preventDefault();

  const formData = new FormData(refs.form);
  const imageFile = formData.get("imageFile");
  if (!(imageFile instanceof File) || imageFile.size === 0) return;

  const minPlayers = Number(formData.get("minPlayers"));
  const maxPlayers = Number(formData.get("maxPlayers"));
  if (minPlayers > maxPlayers) return;

  const imageDataUrl = await readImageAsDataUrl(imageFile);
  state.games.push(
    new BoardGame({
      id: crypto.randomUUID(),
      title: String(formData.get("title")).trim(),
      genre: String(formData.get("genre")).trim(),
      shortDescription: String(formData.get("shortDescription")).trim(),
      longDescription: String(formData.get("longDescription")).trim(),
      playTimeMinutes: Number(formData.get("playTimeMinutes")),
      complexity: Number(formData.get("complexity")),
      minPlayers,
      maxPlayers,
      imageDataUrl,
    })
  );

  saveGames();
  buildGenreFilter();
  renderLibrary();
  refs.form.reset();
}

refs.searchInput.addEventListener("input", renderLibrary);
refs.genreFilter.addEventListener("change", renderLibrary);
refs.sortBy.addEventListener("change", renderLibrary);
refs.sortDirection.addEventListener("change", renderLibrary);
refs.backButton.addEventListener("click", resetToLibrary);
refs.form.addEventListener("submit", (event) => {
  handleAddGame(event).catch(() => {});
});

buildGenreFilter();
renderLibrary();
