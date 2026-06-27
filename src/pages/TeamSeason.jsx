import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSeasonData, prefetchSeasonData } from "../hooks/useSeasonData";
import { fetchTeams, fetchSeasons, getTeamsSync, getSeasonsSync } from "../lib/dataCache";
import Breadcrumb from "../components/Breadcrumb";
import TeamSidebar from "../components/TeamSidebar";
import SeasonStory from "../components/SeasonStory";
import SeasonMetrics from "../components/SeasonMetrics";
import RosterGrid from "../components/RosterGrid";
import PlayoffBracket from "../components/PlayoffBracket";
import DraftPicks from "../components/DraftPicks";
import StatLeaders from "../components/StatLeaders";

function useTeamInfo(slug) {
  const [teamInfo, setTeamInfo] = useState(() => getTeamsSync()?.find((t) => t.slug === slug) ?? null);
  useEffect(() => {
    fetchTeams()
      .then((teams) => setTeamInfo(teams.find((t) => t.slug === slug) ?? null))
      .catch(() => {});
  }, [slug]);
  return teamInfo;
}

function useSeasons() {
  const [seasons, setSeasons] = useState(() => getSeasonsSync() ?? []);
  useEffect(() => {
    fetchSeasons()
      .then(setSeasons)
      .catch(() => {});
  }, []);
  return seasons;
}

function Sk({ className = "" }) {
  return <div className={`bg-(--bg-sk) rounded-md ${className}`} />;
}

function TeamSeasonSkeleton({ animate = true }) {
  return (
    <div className={`flex-1 p-4 md:p-8 space-y-4 md:space-y-6 ${animate ? "animate-pulse" : "opacity-40"}`}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        <div className="bg-(--bg-card) border border-(--bd) rounded-xl px-6 py-5 flex flex-col">
          <div className="flex items-baseline gap-2.5 mb-4">
            <Sk className="w-44 h-4" />
            <Sk className="w-12 h-3" />
          </div>
          <Sk className="w-full h-3 mb-2" />
          <Sk className="w-full h-3 mb-2" />
          <Sk className="w-3/4 h-3 mb-4" />
          <Sk className="w-full h-3 mb-2" />
          <Sk className="w-full h-3 mb-2" />
          <Sk className="w-2/3 h-3 mb-2" />
          <Sk className="w-full h-3 mb-2" />
          <Sk className="w-1/2 h-3 mb-auto" />
          <div className="flex items-center gap-2 mt-6">
            <Sk className="w-7 h-7 rounded-full shrink-0" />
            <div className="flex flex-col gap-1">
              <Sk className="w-20 h-2.5" />
              <Sk className="w-28 h-2" />
            </div>
          </div>
        </div>
        <div className="bg-(--bg-card) border border-(--bd) rounded-xl grid grid-cols-2 overflow-hidden">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`px-5 py-4 flex flex-col ${i < 2 ? "border-b" : ""} ${i % 2 === 0 ? "border-r" : ""} border-(--bd)`}>
              <Sk className="w-24 h-2.5 mb-4" />
              <Sk className="w-20 h-8" />
              <div className="mt-auto pt-3">
                <Sk className="w-full h-1.5 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-(--bg-card) border border-(--bd) rounded-xl p-4">
          <Sk className="w-16 h-3.5 mb-4" />
          <div className="divide-y divide-(--bd-sk)">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-3">
                  <Sk className="w-5 h-3" />
                  <Sk className="w-32 h-3" />
                </div>
                <Sk className="w-10 h-3" />
              </div>
            ))}
          </div>
        </div>
        <div className="bg-(--bg-card) border border-(--bd) rounded-xl p-4">
          <Sk className="w-24 h-3.5 mb-4" />
          <div className="divide-y divide-(--bd-sk)">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-3">
                  <Sk className="w-14 h-3" />
                  <Sk className="w-28 h-3" />
                </div>
                <Sk className="w-8 h-3" />
              </div>
            ))}
          </div>
        </div>
        <div className="bg-(--bg-card) border border-(--bd) rounded-xl overflow-hidden">
          <Sk className="w-24 h-3.5 mx-5 mt-4 mb-3" />
          <div className="divide-y divide-(--bd)">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3">
                <div>
                  <Sk className="w-32 h-3 mb-1.5" />
                  <Sk className="w-20 h-2.5" />
                </div>
                <Sk className="w-14 h-3" />
              </div>
            ))}
          </div>
        </div>
        <div className="bg-(--bg-card) border border-(--bd) rounded-xl overflow-hidden">
          <Sk className="w-20 h-3.5 mx-5 mt-4 mb-3" />
          <div className="divide-y divide-(--bd)">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3">
                <Sk className="w-28 h-3" />
                <Sk className="w-12 h-3" />
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}

export default function TeamSeason() {
  const { slug, season } = useParams();
  const navigate = useNavigate();
  const { data, loading, error } = useSeasonData(slug, season);
  const teamInfo = useTeamInfo(slug);
  const seasons = useSeasons();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [season]);

  useEffect(() => {
    seasons.forEach((s) => {
      if (s !== season) prefetchSeasonData(slug, s);
    });
  }, [slug, seasons]);

  return (
    <div
      className="flex min-h-screen bg-(--bg) text-(--tx-primary)"
      style={{ fontFamily: "Geist, system-ui, sans-serif" }}>
      <TeamSidebar slug={slug} teamInfo={teamInfo} seasons={seasons} activeSeason={season} />

      <div className="flex-1 flex flex-col min-w-0">
        <Breadcrumb
          items={[
            { label: "Teams", to: "/teams" },
            { label: teamInfo?.full_name ?? slug, to: `/teams/${slug}` },
            {
              label: season,
              dropdown: {
                active: season,
                options: [...seasons].reverse().map((s) => ({ label: s, value: s })),
                onSelect: (s) => navigate(`/teams/${slug}/${s}`),
              },
            },
          ]}
        />

        <main className="flex-1 flex flex-col">
          {loading && <TeamSeasonSkeleton />}

          {!loading && !data && <TeamSeasonSkeleton animate={false} />}

          {data && (
            <div className="p-4 md:p-8 space-y-4 md:space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                <SeasonStory
                  slug={slug}
                  season={season}
                  primaryColor={teamInfo?.primary_color}
                />
                <SeasonMetrics
                  data={data}
                  primaryColor={teamInfo?.primary_color}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-(--bg-card) border border-(--bd) rounded-xl p-4 overflow-auto">
                  <RosterGrid roster={data.roster} />
                </div>
                <div className="bg-(--bg-card) border border-(--bd) rounded-xl p-4">
                  <StatLeaders
                    leaders={data.stat_leaders}
                    primaryColor={teamInfo?.primary_color}
                  />
                </div>
                <div className="bg-(--bg-card) border border-(--bd) rounded-xl overflow-hidden">
                  <DraftPicks picks={data.draft_picks} />
                </div>
                <div className="bg-(--bg-card) border border-(--bd) rounded-xl overflow-hidden">
                  <PlayoffBracket playoffResult={data.playoff_result} />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
