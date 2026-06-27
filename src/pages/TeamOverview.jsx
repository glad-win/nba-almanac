import { useState, useEffect, useMemo, useRef } from "react";
import { fetchTeams, fetchSeasons, fetchStory, getTeamsSync, getSeasonsSync } from "../lib/dataCache";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  IconTrendingUp,
  IconTrendingDown,
  IconMinus,
  IconNews,
} from "@tabler/icons-react";
import Breadcrumb from "../components/Breadcrumb";
import TeamSidebar from "../components/TeamSidebar";
import { useTheme } from "../context/ThemeContext";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const CHART_FONT = "Geist, system-ui, sans-serif";

function TrendBadge({ value, suffix = "%" }) {
  const color = value > 0 ? "#22c55e" : value < 0 ? "#ef4444" : "#555";
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className="w-5 h-5 rounded-full flex items-center justify-center"
        style={{ backgroundColor: color }}>
        {value > 0 ? (
          <IconTrendingUp size={11} color="#fff" />
        ) : value < 0 ? (
          <IconTrendingDown size={11} color="#fff" />
        ) : (
          <IconMinus size={11} color="#fff" />
        )}
      </span>
      <span className="text-sm font-semibold" style={{ color }}>
        {value > 0 ? "+" : ""}
        {typeof value === "number" ? Math.abs(value).toFixed(1) : value}
        {suffix}
      </span>
    </span>
  );
}

function Sk({ className = "" }) {
  return <div className={`bg-(--bg-sk) rounded-md ${className}`} />;
}

function TeamOverviewSkeleton({ animate = true }) {
  return (
    <div
      className={`flex-1 p-4 md:p-6 space-y-3 md:space-y-4 ${animate ? "animate-pulse" : "opacity-40"}`}>
      <div className="bg-(--bg-card) border border-(--bd) rounded-xl flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-(--bd)">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex-1 px-5 py-3">
            <Sk className="w-28 h-3 mb-4" />
            <div className="flex items-center gap-2.5">
              <Sk className="w-16 h-8" />
              <Sk className="w-12 h-5 rounded-full" />
            </div>
            <Sk className="w-36 h-2.5 mt-3" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="bg-(--bg-card) border border-(--bd) rounded-xl px-5 pt-3 pb-1">
            <Sk className="w-32 h-3.5 mb-4" />
            <Sk className="w-full h-30 mb-3" />
          </div>
        ))}
      </div>

      <div>
        <Sk className="w-36 h-4 mb-3" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:items-stretch">
          <div className="col-span-1 bg-(--bg-card) border border-(--bd) rounded-xl divide-y divide-(--bg-sk) md:h-68 overflow-hidden">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-3.5">
                <Sk className="w-14 h-3 shrink-0" />
                <Sk className="flex-1 h-3" />
              </div>
            ))}
          </div>
          <div className="col-span-1 md:col-span-2 bg-(--bg-card) border border-(--bd) rounded-xl px-6 py-5 md:h-68">
            <div className="flex items-baseline gap-2.5 mb-4">
              <Sk className="w-44 h-4" />
              <Sk className="w-12 h-3" />
            </div>
            <Sk className="w-full h-3 mb-2" />
            <Sk className="w-full h-3 mb-2" />
            <Sk className="w-3/4 h-3 mb-4" />
            <Sk className="w-full h-3 mb-2" />
            <Sk className="w-full h-3 mb-2" />
            <Sk className="w-2/3 h-3" />
          </div>
        </div>
      </div>
    </div>
  );
}

const seasonRecordsCache = {};

function useSeasons() {
  const [seasons, setSeasons] = useState(() => getSeasonsSync() ?? []);
  useEffect(() => {
    fetchSeasons()
      .then(setSeasons)
      .catch(() => {});
  }, []);
  return seasons;
}

function ConferenceRankChart({ seasonRecords, primaryColor, chartColors }) {
  const data = seasonRecords
    .filter((r) => r.data?.conference_rank != null)
    .map((r) => ({ season: r.season, rank: r.data.conference_rank }));

  const gradId = `rankGrad-${primaryColor.replace("#", "")}`;

  return (
    <ResponsiveContainer width="100%" height={120}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={primaryColor} stopOpacity={0.25} />
            <stop offset="100%" stopColor={primaryColor} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={chartColors.grid} />
        <XAxis
          dataKey="season"
          tick={{ fill: chartColors.axis, fontSize: 11, fontFamily: CHART_FONT }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
          tickFormatter={(s) => s.split("-")[0]}
          padding={{ left: 16, right: 16 }}
        />
        <YAxis
          domain={[1, 15]}
          reversed
          width={28}
          tick={{ fill: chartColors.axis, fontSize: 11, fontFamily: CHART_FONT }}
          tickLine={false}
          axisLine={false}
          ticks={[1, 5, 10, 15]}
        />
        <Tooltip
          contentStyle={{
            background: chartColors.tooltipBg,
            border: `1px solid ${chartColors.tooltipBorder}`,
            borderRadius: 8,
            fontSize: 13,
            fontFamily: CHART_FONT,
          }}
          labelStyle={{ color: chartColors.tooltipLabel, fontWeight: 600 }}
          itemStyle={{ color: primaryColor }}
          cursor={{ stroke: chartColors.cursor }}
          formatter={(v) => [`#${v}`, "Conf. Rank"]}
        />
        <Area
          type="monotone"
          dataKey="rank"
          stroke={primaryColor}
          strokeWidth={2}
          fill={`url(#${gradId})`}
          dot={false}
          activeDot={{
            r: 5,
            fill: primaryColor,
            stroke: chartColors.dotStroke,
            strokeWidth: 2,
          }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function WinsChart({ seasonRecords, primaryColor, chartColors }) {
  const data = seasonRecords
    .filter((r) => r.data?.record?.wins != null)
    .map((r) => ({ season: r.season, wins: r.data.record.wins }));

  const gradId = `winsGrad-${primaryColor.replace("#", "")}`;

  return (
    <ResponsiveContainer width="100%" height={120}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={primaryColor} stopOpacity={0.25} />
            <stop offset="100%" stopColor={primaryColor} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={chartColors.grid} />
        <XAxis
          dataKey="season"
          tick={{ fill: chartColors.axis, fontSize: 11, fontFamily: CHART_FONT }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
          tickFormatter={(s) => s.split("-")[0]}
          padding={{ left: 16, right: 16 }}
        />
        <YAxis
          domain={[0, "auto"]}
          ticks={[0, 30, 60]}
          width={28}
          tick={{ fill: chartColors.axis, fontSize: 11, fontFamily: CHART_FONT }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          contentStyle={{
            background: chartColors.tooltipBg,
            border: `1px solid ${chartColors.tooltipBorder}`,
            borderRadius: 8,
            fontSize: 13,
            fontFamily: CHART_FONT,
          }}
          labelStyle={{ color: chartColors.tooltipLabel, fontWeight: 600 }}
          itemStyle={{ color: primaryColor }}
          cursor={{ stroke: chartColors.cursor }}
          formatter={(v) => [v, "Wins"]}
        />
        <Area
          type="monotone"
          dataKey="wins"
          stroke={primaryColor}
          strokeWidth={2}
          fill={`url(#${gradId})`}
          dot={false}
          activeDot={{
            r: 5,
            fill: primaryColor,
            stroke: chartColors.dotStroke,
            strokeWidth: 2,
          }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function RatingsChart({ seasonRecords, chartColors }) {
  const data = seasonRecords
    .filter((r) => r.data?.off_rating != null && r.data?.def_rating != null)
    .map((r) => ({
      season: r.season,
      off: r.data.off_rating,
      def: r.data.def_rating,
    }));

  return (
    <ResponsiveContainer width="100%" height={120}>
      <LineChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={chartColors.grid} />
        <XAxis
          dataKey="season"
          tick={{ fill: chartColors.axis, fontSize: 11, fontFamily: CHART_FONT }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
          tickFormatter={(s) => s.split("-")[0]}
          padding={{ left: 16, right: 16 }}
        />
        <YAxis
          domain={["dataMin - 2", "dataMax + 2"]}
          width={28}
          tick={{ fill: chartColors.axis, fontSize: 11, fontFamily: CHART_FONT }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => v.toFixed(0)}
        />
        <Tooltip
          contentStyle={{
            background: chartColors.tooltipBg,
            border: `1px solid ${chartColors.tooltipBorder}`,
            borderRadius: 8,
            fontSize: 13,
            fontFamily: CHART_FONT,
          }}
          labelStyle={{ color: chartColors.tooltipLabel, fontWeight: 600 }}
          cursor={{ stroke: chartColors.cursor }}
          formatter={(v, name) => [
            v.toFixed(1),
            name === "off" ? "Offensive" : "Defensive",
          ]}
        />
        <Line
          type="monotone"
          dataKey="off"
          stroke="#22c55e"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, stroke: chartColors.dotStroke, strokeWidth: 2 }}
        />
        <Line
          type="monotone"
          dataKey="def"
          stroke="#ef4444"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, stroke: chartColors.dotStroke, strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default function TeamOverview() {
  const { slug } = useParams();
  const seasons = useSeasons();
  const storyPanelRef = useRef(null);
  const [teamInfo, setTeamInfo] = useState(() => getTeamsSync()?.find((t) => t.slug === slug) ?? null);
  const [seasonRecords, setSeasonRecords] = useState(
    () => seasonRecordsCache[slug] ?? [],
  );
  const [stories, setStories] = useState([]);
  const [expandedSeason, setExpandedSeason] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedStorySeason = searchParams.get("story");
  const { chartColors } = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    fetchTeams()
      .then((teams) => setTeamInfo(teams.find((t) => t.slug === slug) ?? null))
      .catch(() => {});
  }, [slug]);

  useEffect(() => {
    if (!seasons.length) return;
    if (seasonRecordsCache[slug]) {
      setSeasonRecords(seasonRecordsCache[slug]);
      return;
    }
    Promise.all(
      seasons.map((season) =>
        fetch(`/data/teams/${slug}/${season}.json`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
      ),
    ).then((results) => {
      const records = seasons.map((season, i) => ({
        season,
        data: results[i],
      }));
      seasonRecordsCache[slug] = records;
      setSeasonRecords(records);
    });
  }, [slug, seasons]);

  useEffect(() => {
    if (!seasons.length) return;
    Promise.all(
      seasons.map((season) =>
        fetchStory(slug, season).then((s) => (s ? { season, ...s } : null)),
      ),
    ).then((results) => setStories(results.filter(Boolean)));
  }, [slug, seasons]);

  const primaryColor = teamInfo?.primary_color ?? "#888";

  const stats = useMemo(() => {
    const withData = seasonRecords.filter((r) => r.data?.record?.wins != null);
    if (!withData.length) return null;
    const current = withData[withData.length - 1];
    const prev = withData.length > 1 ? withData[withData.length - 2] : null;
    const trendWins = prev
      ? current.data.record.wins - prev.data.record.wins
      : null;
    const trendPct = prev
      ? ((current.data.record.wins - prev.data.record.wins) /
          prev.data.record.wins) *
        100
      : null;
    const low = withData.reduce(
      (m, r) => (r.data.record.wins < m.data.record.wins ? r : m),
      withData[0],
    );
    const winPct = (r) => {
      const { wins, losses } = r.data.record;
      return losses != null
        ? (wins / (wins + losses)) * 100
        : (wins / 82) * 100;
    };
    return {
      current: {
        wins: current.data.record.wins,
        season: current.season,
        playoffs: current.data.playoff_result?.reached,
        confRank: current.data.conference_rank,
        winPct: winPct(current),
      },
      trend: trendWins,
      trendPct,
      low: {
        wins: low.data.record.wins,
        season: low.season,
        winPct: winPct(low),
        pctAboveCurrent:
          ((current.data.record.wins - low.data.record.wins) /
            low.data.record.wins) *
          100,
      },
    };
  }, [seasonRecords]);

  const storyMap = useMemo(() => {
    const m = {};
    stories.forEach((s) => {
      m[s.season] = s;
    });
    return m;
  }, [stories]);

  return (
    <div
      className="flex min-h-screen bg-(--bg) text-(--tx-primary)"
      style={{ fontFamily: "Geist, system-ui, sans-serif" }}>
      <TeamSidebar slug={slug} teamInfo={teamInfo} seasons={seasons} />

      <div className="flex-1 flex flex-col min-w-0">
        <Breadcrumb
          items={[
            { label: "Teams", to: "/teams" },
            { label: teamInfo?.full_name ?? slug },
          ]}
        />
        <main className="flex-1 flex flex-col">
          {seasonRecords.length === 0 ? (
            <TeamOverviewSkeleton />
          ) : !stats ? (
            <TeamOverviewSkeleton animate={false} />
          ) : (
            <div className="p-4 md:p-6 space-y-3 md:space-y-4">
              {stats && (
                <div className="bg-(--bg-card) border border-(--bd) rounded-xl flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-(--bd)">
                  <div className="flex-1 px-5 py-3 relative overflow-hidden">
                    <p className="text-sm text-(--tx-label) font-medium mb-2">
                      Current Season
                    </p>
                    <div className="flex items-end">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-3xl font-bold tracking-tight leading-none">
                            {stats.current.wins}
                            <span className="text-base font-medium text-(--tx-dim) ml-1">
                              W
                            </span>
                          </span>
                          <TrendBadge
                            value={stats.current.winPct - 50}
                            suffix="%"
                          />
                        </div>
                        <p className="text-xs text-(--tx-meta) mt-2.5">
                          win rate · {stats.current.season}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 px-5 py-3 relative overflow-hidden">
                    <p className="text-sm text-(--tx-label) font-medium mb-2">
                      Win Trend
                    </p>
                    {stats.trend != null ? (
                      <>
                        <div className="flex items-center gap-2.5">
                          <span className="text-3xl font-bold tracking-tight leading-none">
                            {stats.trend > 0 ? "+" : ""}
                            {stats.trend}
                            <span className="text-base font-medium text-(--tx-dim) ml-1">
                              W
                            </span>
                          </span>
                          <TrendBadge value={stats.trendPct} />
                        </div>
                        <p className="text-xs text-(--tx-meta) mt-2.5">
                          compared to last season
                        </p>
                      </>
                    ) : (
                      <span className="text-3xl font-bold text-(--tx-dim)">—</span>
                    )}
                  </div>

                  <div className="flex-1 px-5 py-3 relative overflow-hidden">
                    <p className="text-sm text-(--tx-label) font-medium mb-2">
                      {seasons.length}-Season Low
                    </p>
                    <div className="flex items-end">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-3xl font-bold tracking-tight leading-none">
                            {stats.low.wins}
                            <span className="text-base font-medium text-(--tx-dim) ml-1">
                              W
                            </span>
                          </span>
                          <TrendBadge value={stats.low.pctAboveCurrent} />
                        </div>
                        <p className="text-xs text-(--tx-meta) mt-2.5">
                          compared to {stats.low.season}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-(--bg-card) border border-(--bd) rounded-xl px-5 pt-3 pb-1">
                  <h2 className="text-sm text-(--tx-primary) font-medium mb-3">
                    Wins Per Season
                  </h2>
                  <WinsChart
                    seasonRecords={seasonRecords}
                    primaryColor={primaryColor}
                    chartColors={chartColors}
                  />
                </div>
                <div className="bg-(--bg-card) border border-(--bd) rounded-xl px-5 pt-3 pb-1">
                  <h2 className="text-sm text-(--tx-primary) font-medium mb-3">
                    Conference Rank
                  </h2>
                  <ConferenceRankChart
                    seasonRecords={seasonRecords}
                    primaryColor={primaryColor}
                    chartColors={chartColors}
                  />
                </div>
                <div className="bg-(--bg-card) border border-(--bd) rounded-xl px-5 pt-3 pb-1">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm text-(--tx-primary) font-medium">
                      Off / Def Rating
                    </h2>
                    <div className="flex items-center gap-3 text-xs text-(--tx-meta)">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#22c55e]" />
                        Off
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#ef4444]" />
                        Def
                      </span>
                    </div>
                  </div>
                  <RatingsChart seasonRecords={seasonRecords} chartColors={chartColors} />
                </div>
              </div>

              <div>
                <h2 className="text-base font-bold text-(--tx-primary) mb-2 flex items-center gap-2">
                  <IconNews size={16} className="text-(--tx-dim)" />
                  Season Stories
                </h2>
                {(() => {
                  const entries = [...seasons].reverse().map((s) => ({
                    season: s,
                    story: storyMap[s],
                    hasData: !!seasonRecords.find((r) => r.season === s)?.data,
                  }));
                  const defaultEntry = entries.find((e) => e.story);
                  const activeSeasonKey =
                    selectedStorySeason ?? defaultEntry?.season ?? null;
                  const activeEntry =
                    entries.find((e) => e.season === activeSeasonKey) ??
                    defaultEntry;
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:items-stretch">
                      <div className="col-span-1 bg-(--bg-card) border border-(--bd) rounded-xl divide-y divide-(--bg-sk) md:overflow-y-auto md:h-68">
                        {entries.map(({ season, story, hasData }) => {
                          const isActive = season === activeSeasonKey;
                          return (
                            <button
                              key={season}
                              disabled={!story}
                              onClick={() => {
                                if (!story) return;
                                setSearchParams({ story: season }, { replace: true });
                                if (window.innerWidth < 768) {
                                  storyPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                                }
                              }}
                              className={`w-full flex items-center gap-4 px-5 py-3.5 text-left transition-colors ${story ? "hover:bg-(--bg-h) cursor-pointer" : "cursor-default"} ${isActive ? "bg-(--bg-h)" : ""}`}>
                              <span className="text-xs tabular-nums shrink-0 text-(--tx-dim)">
                                {season}
                              </span>
                              {story ? (
                                <span
                                  className={`text-sm truncate ${isActive ? "text-(--tx-primary)" : "text-(--tx-8)"}`}>
                                  {story.name}
                                </span>
                              ) : (
                                <span className="flex-1 h-2.5 bg-(--bg-sk) rounded-md opacity-40" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <Link
                        ref={storyPanelRef}
                        to={
                          activeEntry?.story
                            ? `/teams/${slug}/${activeEntry.season}`
                            : undefined
                        }
                        className="col-span-1 md:col-span-2 bg-(--bg-card) border border-(--bd) rounded-xl px-6 py-5 block hover:border-(--bd-m) transition-colors md:h-68 md:overflow-y-auto">
                        {activeEntry?.story ? (
                          <>
                            <div className="flex items-baseline gap-2.5">
                              <h3 className="text-base font-bold text-(--tx-primary) leading-tight">
                                {activeEntry.story.name}
                              </h3>
                              <span className="text-xs text-(--tx-dim) tabular-nums shrink-0">
                                {activeEntry.season}
                              </span>
                            </div>
                            {activeEntry.story.tldr && (
                              <p className="text-sm text-(--tx-5) leading-relaxed mt-2.5">
                                {activeEntry.story.tldr}
                              </p>
                            )}
                            <p className="text-sm text-(--tx-body) leading-relaxed mt-2">
                              {activeEntry.story.description}
                            </p>
                            <div className="flex items-center justify-between mt-4">
                              <div className="flex items-center gap-2">
                                <img
                                  src="https://api.dicebear.com/10.x/thumbs/svg?seed=8qb59us7"
                                  alt="AI"
                                  className="w-7 h-7 rounded-full shrink-0"
                                />
                                <div className="flex flex-col">
                                  <p className="text-xs text-(--tx-meta)">
                                    Written by AI
                                  </p>
                                  {activeEntry.story.last_updated && (
                                    <p className="text-[11px] text-(--tx-meta)">
                                      Updated{" "}
                                      {new Date(
                                        activeEntry.story.last_updated,
                                      ).toLocaleDateString("en-US", {
                                        month: "long",
                                        day: "numeric",
                                        year: "numeric",
                                      })}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="opacity-40">
                            <div className="flex items-baseline gap-2.5 mb-4">
                              <Sk className="w-44 h-4" />
                              <Sk className="w-12 h-3" />
                            </div>
                            <Sk className="w-full h-3 mb-2" />
                            <Sk className="w-full h-3 mb-2" />
                            <Sk className="w-3/4 h-3 mb-4" />
                            <Sk className="w-full h-3 mb-2" />
                            <Sk className="w-full h-3 mb-2" />
                            <Sk className="w-2/3 h-3" />
                          </div>
                        )}
                      </Link>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
