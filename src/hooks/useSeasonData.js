import { useState, useEffect } from 'react';

const cache = {};

export function prefetchSeasonData(teamSlug, season) {
  const key = `${teamSlug}/${season}`;
  if (cache[key]) return;
  fetch(`/data/teams/${teamSlug}/${season}.json`)
    .then((r) => (r.ok ? r.json() : null))
    .then((json) => { if (json) cache[key] = json; })
    .catch(() => {});
}

export function useSeasonData(teamSlug, season) {
  const key = teamSlug && season ? `${teamSlug}/${season}` : null;
  const [data, setData] = useState(() => (key ? cache[key] ?? null : null));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!key) return;
    if (cache[key]) {
      setData(cache[key]);
      return;
    }

    setLoading(true);
    setError(null);
    fetch(`/data/teams/${teamSlug}/${season}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json) cache[key] = json;
        setData(json);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [key]);

  return { data, loading, error };
}
