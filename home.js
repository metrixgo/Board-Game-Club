const LIBRARY_STORAGE_KEY = "boardGameClubLibrary";

function readGames() {
  const raw = localStorage.getItem(LIBRARY_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function renderGameOfWeek() {
  const container = document.getElementById("game-of-week");
  const games = readGames();
  if (games.length === 0) {
    container.innerHTML = "";
    return;
  }

  const game = games[0];
  container.innerHTML = `
    <article class="block">
      <img class="game-thumb" src="${game.imageDataUrl}" alt="" />
      <h3>${game.title}</h3>
      <p>${game.shortDescription}</p>
      <p class="small">${game.playTimeMinutes} min</p>
      <p class="small">${game.complexity} / 5</p>
      <p class="small">${game.minPlayers}-${game.maxPlayers}</p>
    </article>
  `;
}

renderGameOfWeek();
