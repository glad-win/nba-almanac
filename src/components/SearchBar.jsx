import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { IconSearch } from "@tabler/icons-react";
import { fetchTeams, fetchSeasons } from "../lib/dataCache";
import { SECONDARY_COLORS } from "../lib/teamColors";

function HighlightedText({ text, query }) {
  if (!query || !text) return <span>{text}</span>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <span>{text}</span>;
  return (
    <span>
      {text.slice(0, idx)}
      <span className="text-(--tx-primary) font-semibold">
        {text.slice(idx, idx + query.length)}
      </span>
      {text.slice(idx + query.length)}
    </span>
  );
}

function parseQuery(q, seasons) {
  const fullMatch = q.match(/\b(\d{4}-\d{2})\b/);
  if (fullMatch) {
    const matched = seasons.find((s) => s === fullMatch[1]) ?? null;
    return { teamQ: q.replace(fullMatch[0], "").trim(), season: matched };
  }
  const yearMatch = q.match(/\b((?:19|20)\d{2})\b/);
  if (yearMatch) {
    const yr = parseInt(yearMatch[1]);
    const candidate = `${yr}-${String(yr + 1).slice(2)}`;
    const matched = seasons.find((s) => s === candidate) ?? null;
    return { teamQ: q.replace(yearMatch[0], "").trim(), season: matched };
  }
  return { teamQ: q, season: null };
}

function matchesTeam(team, teamQ) {
  if (!teamQ) return true;
  const tq = teamQ.toLowerCase();
  return (
    team.full_name.toLowerCase().includes(tq) ||
    team.city.toLowerCase().includes(tq) ||
    team.nickname.toLowerCase().includes(tq) ||
    team.abbreviation.toLowerCase().includes(tq)
  );
}

const confLabel = (c) => (c === "East" ? "Eastern" : "Western");

export default function SearchBar() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [teams, setTeams] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    Promise.all([fetchTeams(), fetchSeasons()]).then(([t, s]) => {
      setTeams(t);
      setSeasons(s);
    });
  }, []);

  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    function onClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const q = query.trim().toLowerCase();
  const { teamQ, season } = parseQuery(q, seasons);

  let sectionLabel = "";
  let results = [];
  let yearOnlyHint = false;

  if (q) {
    if (season) {
      if (teamQ) {
        sectionLabel = "Seasons";
        results = teams
          .filter((t) => matchesTeam(t, teamQ))
          .slice(0, 6)
          .map((t) => ({
            label: t.full_name,
            sublabel: season,
            to: `/teams/${t.slug}/${season}`,
            color: t.primary_color,
            slug: t.slug,
          }));
      } else {
        yearOnlyHint = true;
      }
    } else {
      sectionLabel = "Teams";
      results = teams
        .filter((t) => matchesTeam(t, q))
        .slice(0, 6)
        .map((t) => ({
          label: t.full_name,
          sublabel: `${confLabel(t.conference)} · ${t.division}`,
          to: `/teams/${t.slug}`,
          color: t.primary_color,
          slug: t.slug,
        }));
    }
  }

  const go = useCallback(
    (item) => {
      navigate(item.to);
      setOpen(false);
      setQuery("");
    },
    [navigate],
  );

  function onKeyDown(e) {
    if (!open) return;
    if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[activeIndex]) {
      go(results[activeIndex]);
    }
  }

  const showDropdown = open && q;

  return (
    <div ref={containerRef} className="relative hidden sm:block">
      <div
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-colors ${
          open
            ? "border-(--bd-m) bg-(--bg-el)"
            : "border-(--bd-sk) bg-transparent hover:border-(--bd-s)"
        }`}>
        <IconSearch size={13} className="text-(--tx-11) shrink-0" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search…"
          className="w-56 bg-transparent text-(--tx-3) text-sm placeholder:text-(--tx-hint) outline-none"
        />
        <kbd className={`text-sm font-mono shrink-0 hidden sm:inline ${query ? "invisible" : "text-(--tx-14)"}`}>
          ⌘K
        </kbd>
      </div>

      {showDropdown && (
        <div className="absolute top-full right-0 mt-1.5 w-72 bg-(--bg-card) border border-(--bd) rounded-xl shadow-2xl overflow-hidden z-50">
          {yearOnlyHint && (
            <p className="text-xs text-(--tx-dim) text-center py-5 px-4">
              Add a team — try &ldquo;Lakers {query.trim()}&rdquo;
            </p>
          )}

          {!yearOnlyHint && results.length === 0 && (
            <p className="text-xs text-(--tx-dim) text-center py-5">
              No results for &ldquo;{query}&rdquo;
            </p>
          )}

          {results.length > 0 && (
            <>
              <p className="px-3.5 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-(--tx-12)">
                {sectionLabel}
              </p>
              {results.map((item, i) => (
                <button
                  key={item.to}
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => go(item)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2 text-left transition-colors ${
                    activeIndex === i ? "bg-(--bg-ha)" : "hover:bg-(--bg-hb)"
                  }`}>
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: item.color,
                      boxShadow: `0 0 0 2px ${SECONDARY_COLORS[item.slug] ?? "#888"}`,
                    }}
                  />
                  <span className="flex-1 min-w-0">
                    <span className="text-sm text-(--tx-3) truncate block">
                      <HighlightedText
                        text={item.label}
                        query={season ? teamQ : q}
                      />
                    </span>
                    <span className="text-xs text-(--tx-dim) truncate block">
                      {item.sublabel}
                    </span>
                  </span>
                </button>
              ))}
              <div className="h-1.5" />
            </>
          )}
        </div>
      )}
    </div>
  );
}
