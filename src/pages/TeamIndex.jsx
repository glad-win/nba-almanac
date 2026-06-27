import { useState, useEffect } from "react";
import { fetchTeams } from "../lib/dataCache";
import { Link } from "react-router-dom";
import { IconChevronRight, IconSun, IconMoon } from "@tabler/icons-react";
import SearchBar from "../components/SearchBar";
import { useTheme } from "../context/ThemeContext";

const SECONDARY_COLORS = {
  "atlanta-hawks": "#FDB927",
  "boston-celtics": "#BA9653",
  "brooklyn-nets": "#FFFFFF",
  "charlotte-hornets": "#00788C",
  "chicago-bulls": "#000000",
  "cleveland-cavaliers": "#FDBB30",
  "dallas-mavericks": "#B8C4CA",
  "denver-nuggets": "#FEC524",
  "detroit-pistons": "#006BB6",
  "golden-state-warriors": "#FFC72C",
  "houston-rockets": "#C4CED4",
  "indiana-pacers": "#FDBB30",
  "los-angeles-clippers": "#1D428A",
  "los-angeles-lakers": "#FDB927",
  "memphis-grizzlies": "#12173F",
  "miami-heat": "#F9A01B",
  "milwaukee-bucks": "#EEE1C6",
  "minnesota-timberwolves": "#236192",
  "new-orleans-pelicans": "#C8102E",
  "new-york-knicks": "#F58426",
  "oklahoma-city-thunder": "#EF3B24",
  "orlando-magic": "#C4CED4",
  "philadelphia-76ers": "#ED174C",
  "phoenix-suns": "#E56020",
  "portland-trail-blazers": "#000000",
  "sacramento-kings": "#63727A",
  "san-antonio-spurs": "#000000",
  "toronto-raptors": "#000000",
  "utah-jazz": "#F9A01B",
  "washington-wizards": "#E31837",
};

const DIVISION_ORDER = {
  East: ["Atlantic", "Central", "Southeast"],
  West: ["Northwest", "Pacific", "Southwest"],
};

export default function TeamIndex() {
  const [teams, setTeams] = useState([]);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    fetchTeams()
      .then(setTeams)
      .catch(() => {});
  }, []);

  const conferences = [
    { label: "Eastern Conference", key: "East" },
    { label: "Western Conference", key: "West" },
  ];

  return (
    <div className="sm:h-screen bg-(--bg) text-(--tx-primary) sm:overflow-hidden">
      <nav className="sticky top-0 z-10 bg-(--bg)">
        <div className="max-w-6xl mx-auto px-6 pt-4 pb-1.5 flex items-center gap-2 text-sm">
          <span className="flex-1 text-(--tx-2) font-semibold">NBA Teams</span>
          <SearchBar />
          <button
            onClick={toggleTheme}
            className="w-7 h-7 flex items-center justify-center rounded border border-(--bd-s) text-(--tx-8) hover:text-(--tx-primary) hover:border-(--bd-a) transition-colors ml-1 shrink-0"
          >
            {theme === 'dark' ? <IconSun size={14} /> : <IconMoon size={14} />}
          </button>
        </div>
      </nav>
      <div className="max-w-6xl mx-auto px-6 py-4 h-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {conferences.map(({ label, key }) => {
            const divisions = DIVISION_ORDER[key];
            return (
              <div key={key}>
                <h2 className="text-lg font-bold text-(--tx-primary) mb-3">
                  {label}
                </h2>
                {divisions.map((division) => {
                  const list = teams.filter(
                    (t) => t.conference === key && t.division === division,
                  );
                  if (!list.length) return null;
                  return (
                    <div key={division} className="mb-3">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-(--tx-7) mb-1 px-1">
                        {division}
                      </p>
                      <div className="flex flex-col border border-(--bd-f) rounded-lg overflow-hidden">
                        {list.map((team, i) => (
                          <Link
                            key={team.slug}
                            to={`/teams/${team.slug}`}
                            className={`flex items-center gap-3 px-4 py-1.5 hover:bg-(--bg-h) transition-colors group ${i !== 0 ? "border-t border-(--bd-f)" : ""}`}>
                            <div
                              className="w-3.5 h-3.5 rounded-full shrink-0"
                              style={{
                                backgroundColor: team.primary_color,
                                boxShadow: `0 0 0 2px ${SECONDARY_COLORS[team.slug] ?? "#888"}`,
                              }}
                            />
                            <span className="flex-1 text-sm font-semibold text-(--tx-2) group-hover:text-(--tx-1)">
                              {team.city}
                            </span>
                            <span className="text-xs text-(--tx-7) group-hover:text-(--tx-4)">
                              {team.nickname}
                            </span>
                            <span className="text-[11px] font-semibold tracking-widest text-(--tx-9) group-hover:text-(--tx-6) w-7 text-right tabular-nums">
                              {team.abbreviation}
                            </span>
                            <IconChevronRight
                              size={12}
                              className="text-(--tx-9) group-hover:text-(--tx-6) transition-colors"
                            />
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
