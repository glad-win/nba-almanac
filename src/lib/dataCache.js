let teamsCache = null;
let seasonsCache = null;
const storyCache = {};

export function getTeamsSync() { return teamsCache; }
export function getSeasonsSync() { return seasonsCache; }

export function fetchTeams() {
  if (teamsCache) return Promise.resolve(teamsCache);
  return fetch('/data/teams.json')
    .then((r) => r.json())
    .then((data) => { teamsCache = data; return data; });
}

export function fetchSeasons() {
  if (seasonsCache) return Promise.resolve(seasonsCache);
  return fetch('/data/seasons.json')
    .then((r) => r.json())
    .then((data) => { seasonsCache = data; return data; });
}

export function getStorySync(slug, season) {
  const key = `${slug}/${season}`;
  return key in storyCache ? storyCache[key] : undefined;
}

export function fetchStory(slug, season) {
  const key = `${slug}/${season}`;
  if (key in storyCache) return Promise.resolve(storyCache[key]);
  return fetch(`/data/season-stories/${slug}/${season}.json`)
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null)
    .then((data) => { storyCache[key] = data; return data; });
}
