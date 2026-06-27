"""
NBA Data Scraper.

Run all teams:
    python scrape.py

Run a single team:
    python scrape.py --team toronto-raptors

Run a single season:
    python scrape.py --season 2024-25

Run both:
    python scrape.py --team toronto-raptors --season 2024-25

Outputs land in ../public/data/ relative to this script.
Already-existing files are skipped (idempotent re-runs).
After scraping, reports any teams in season-stories.json that are missing season story descriptions.
"""

import argparse
import json
import re
import time
from pathlib import Path

from nba_api.stats.library import http as nba_http

nba_http.STATS_HEADERS.update({
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/120.0.0.0 Safari/537.36"
    ),
    "Referer": "https://www.nba.com/",
    "Origin": "https://www.nba.com",
    "sec-ch-ua": '"Google Chrome";v="120", "Chromium";v="120", "Not-A.Brand";v="99"',
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"macOS"',
    "Sec-Fetch-Dest": "empty",
    "Sec-Fetch-Mode": "cors",
    "Sec-Fetch-Site": "same-site",
})
nba_http.NBAStatsHTTP.headers = nba_http.STATS_HEADERS

from nba_api.stats.static import teams
from nba_api.stats.endpoints import (
    CommonTeamRoster,
    TeamYearByYearStats,
    TeamEstimatedMetrics,
    DraftHistory,
    TeamGameLog,
    LeagueDashPlayerStats,
)

START_YEAR = 2023
END_YEAR = 2026  # exclusive — set to the next year after the last season you want

SEASONS = [f"{y}-{str(y + 1)[-2:]}" for y in range(START_YEAR, END_YEAR)]

SLEEP = 1.5
RETRIES = 3
RETRY_WAIT = 10


def slugify(name: str) -> str:
    return name.lower().replace(" ", "-")


def out_dir() -> Path:
    return Path(__file__).parent.parent / "public" / "data"


def write_json(path: Path, data: dict | list):
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w") as f:
        json.dump(data, f, indent=2)


def get_all_teams() -> list[dict]:
    return teams.get_teams()


def call_with_retry(fn):
    for attempt in range(RETRIES):
        try:
            time.sleep(SLEEP)
            return fn()
        except Exception as e:
            if attempt < RETRIES - 1:
                print(f"  retry {attempt + 1}/{RETRIES - 1} after error: {e}")
                time.sleep(RETRY_WAIT)
            else:
                raise
    return None


def fetch_roster(team_id: int, season: str) -> list[dict]:
    try:
        r = call_with_retry(lambda: CommonTeamRoster(team_id=team_id, season=season, timeout=60))
        df = r.get_data_frames()[0]
        players = []
        for _, row in df.iterrows():
            players.append({
                "player_id": int(row["PLAYER_ID"]),
                "name": row["PLAYER"],
                "number": str(row.get("NUM", "")),
                "position": row.get("POSITION", ""),
                "age": int(row["AGE"]) if row.get("AGE") else None,
            })
        return players
    except Exception as e:
        print(f"  roster error: {e}")
        return []


def fetch_player_stats(team_id: int, season: str) -> tuple[dict, dict]:
    """Returns ({player_id: min_per_game}, stat_leaders) in a single API call."""
    try:
        r = call_with_retry(lambda: LeagueDashPlayerStats(
            season=season,
            team_id_nullable=team_id,
            per_mode_detailed='PerGame',
            timeout=60,
        ))
        df = r.get_data_frames()[0]
        if df.empty:
            return {}, {}

        minutes = {int(row["PLAYER_ID"]): float(row.get("MIN", 0) or 0) for _, row in df.iterrows()}

        leaders = {}
        for key, col in [("scoring", "PTS"), ("rebounds", "REB"), ("assists", "AST"), ("steals", "STL"), ("blocks", "BLK")]:
            if col in df.columns and not df[col].isna().all():
                top = df.loc[df[col].idxmax()]
                leaders[f"{key}_leader"] = {
                    "name": top["PLAYER_NAME"],
                    "value": round(float(top[col]), 1),
                }

        return minutes, leaders
    except Exception as e:
        print(f"  player stats error: {e}")
        return {}, {}


def fetch_season_stats(team_id: int) -> dict:
    try:
        r = call_with_retry(lambda: TeamYearByYearStats(team_id=team_id, timeout=60))
        df = r.get_data_frames()[0]
        result = {}
        for _, row in df.iterrows():
            season = row.get("YEAR", "")
            if not season:
                continue
            result[season] = {
                "wins": int(row.get("WINS", 0)),
                "losses": int(row.get("LOSSES", 0)),
                "conf_rank": int(row.get("CONF_RANK", 0)) if row.get("CONF_RANK") else None,
                "div_rank": int(row.get("DIV_RANK", 0)) if row.get("DIV_RANK") else None,
            }
        return result
    except Exception as e:
        print(f"  season stats error: {e}")
        return {}


def fetch_advanced_stats(season: str) -> dict:
    """Returns {team_id: {off_rating, def_rating, net_rating, pace}} for all teams in a season."""
    try:
        r = call_with_retry(lambda: TeamEstimatedMetrics(season=season, timeout=60))
        df = r.get_data_frames()[0]
        result = {}
        for _, row in df.iterrows():
            result[int(row["TEAM_ID"])] = {
                "off_rating": round(float(row["E_OFF_RATING"]), 1) if row.get("E_OFF_RATING") is not None else None,
                "def_rating": round(float(row["E_DEF_RATING"]), 1) if row.get("E_DEF_RATING") is not None else None,
                "net_rating": round(float(row["E_NET_RATING"]), 1) if row.get("E_NET_RATING") is not None else None,
                "pace": round(float(row["E_PACE"]), 1) if row.get("E_PACE") is not None else None,
            }
        return result
    except Exception as e:
        print(f"  advanced stats error for {season}: {e}")
        return {}



def fetch_draft_picks(team_id: int, year: int) -> list[dict]:
    try:
        r = call_with_retry(lambda: DraftHistory(team_id_nullable=team_id, timeout=60))
        df = r.get_data_frames()[0]
        year_df = df[df["SEASON"].astype(str) == str(year)]
        picks = []
        for _, row in year_df.iterrows():
            picks.append({
                "round": int(row.get("ROUND_NUMBER", 0)),
                "pick": int(row.get("ROUND_PICK", 0)),
                "overall_pick": int(row.get("OVERALL_PICK", 0)),
                "player": row.get("PLAYER_NAME", ""),
                "organization": row.get("ORGANIZATION", ""),
            })
        return picks
    except Exception as e:
        print(f"  draft error: {e}")
        return []


def fetch_playoff_series(team_id: int, season: str) -> dict:
    """
    Pull PostSeason game log and group into series.
    Returns a dict with reached, result, and series list.
    """
    try:
        r = call_with_retry(lambda: TeamGameLog(team_id=team_id, season=season, season_type_all_star="Playoffs", timeout=60))
        df = r.get_data_frames()[0]
        if df.empty:
            return {"reached": False}

        series_map = {}
        for _, row in df.iterrows():
            matchup = str(row.get("MATCHUP", ""))
            wl = str(row.get("WL", ""))
            # Group by opponent abbreviation
            opp = matchup.split(" ")[-1] if " " in matchup else matchup
            if opp not in series_map:
                series_map[opp] = {"wins": 0, "losses": 0}
            if wl == "W":
                series_map[opp]["wins"] += 1
            else:
                series_map[opp]["losses"] += 1

        series = []
        for opp, rec in series_map.items():
            series.append({
                "opponent": opp,
                "result": f"{'W' if rec['wins'] > rec['losses'] else 'L'} {rec['wins']}-{rec['losses']}",
            })

        # Infer result from number of series won
        series_won = sum(1 for s in series if s["result"].startswith("W"))
        rounds = ["First Round", "Semifinals", "Conference Finals", "Finals"]
        result_label = "Champion" if series_won == 4 else rounds[series_won] + " exit"

        return {
            "reached": True,
            "result": result_label,
            "series": series,
        }
    except Exception as e:
        print(f"  playoff error: {e}")
        return {"reached": False}


def scrape_team_season(team: dict, season: str, season_stats: dict, advanced: dict, draft_year: int):
    slug = slugify(team["full_name"])
    dest = out_dir() / "teams" / slug / f"{season}.json"
    if dest.exists():
        print(f"  no data scraping needed for {season} (data exists)")
        return

    print(f"Fetching {slug} {season}...")
    team_id = team["id"]

    roster = fetch_roster(team_id, season)
    minutes, stat_leaders = fetch_player_stats(team_id, season)
    for player in roster:
        player["_min"] = minutes.get(player["player_id"], 0)
        del player["player_id"]
    roster.sort(key=lambda p: p.pop("_min"), reverse=True)
    stats = season_stats.get(season, {})
    adv = advanced.get(team_id, {})
    draft_picks = fetch_draft_picks(team_id, draft_year)
    playoff = fetch_playoff_series(team_id, season)

    data = {
        "team": team["full_name"],
        "slug": slug,
        "season": season,
        "record": {"wins": stats.get("wins", 0), "losses": stats.get("losses", 0)},
        "conference_rank": stats.get("conf_rank"),
        "division_rank": stats.get("div_rank"),
        "off_rating": adv.get("off_rating"),
        "def_rating": adv.get("def_rating"),
        "net_rating": adv.get("net_rating"),
        "pace": adv.get("pace"),
        "stat_leaders": stat_leaders,
        "roster": roster,
        "draft_picks": draft_picks,
        "playoff_result": playoff,
    }

    write_json(dest, data)




def update_seasons_index():
    teams_dir = out_dir() / "teams"
    found = set()
    for season_file in teams_dir.glob("*/*.json"):
        found.add(season_file.stem)
    seasons = sorted(found)
    write_json(out_dir() / "seasons.json", seasons)
    print(f"seasons.json updated: {seasons}")


def check_missing_eras(seasons: list[str], team_filter: str | None = None):
    eras_path = out_dir() / "season-stories.json"
    if not eras_path.exists():
        return

    with open(eras_path) as f:
        eras = json.load(f)

    teams_with_eras = set(e["team"] for e in eras)
    if team_filter:
        teams_with_eras = {t for t in teams_with_eras if t == team_filter}

    for team_slug in teams_with_eras:
        team_eras = [e for e in eras if e["team"] == team_slug]
        max_covered = max(e["end_season"] for e in team_eras)

        uncovered = [s for s in seasons if s > max_covered]
        if not uncovered:
            print(f"  era description up to date (covers through {max_covered})")
        else:
            print(f"  era description needed for {', '.join(uncovered)}")


def main():
    parser = argparse.ArgumentParser(description="NBA Data Scraper")
    parser.add_argument("--team", help="Slug of a single team to scrape (e.g. chicago-bulls)")
    parser.add_argument("--season", help="Single season to scrape (e.g. 2024-25)")
    args = parser.parse_args()

    if args.season:
        # Normalize "2024-2025" → "2024-25"
        season = args.season
        if re.match(r"^\d{4}-\d{4}$", season):
            season = season[:4] + "-" + season[7:]
        if season not in SEASONS:
            print(f"Season '{season}' not in known seasons: {SEASONS}")
            return
        active_seasons = [season]
    else:
        active_seasons = SEASONS

    all_teams = get_all_teams()

    if args.team:
        teams_to_scrape = [t for t in all_teams if slugify(t["full_name"]) == args.team]
        if not teams_to_scrape:
            print(f"Team '{args.team}' not found. Available slugs:")
            for t in all_teams:
                print(f"  {slugify(t['full_name'])}")
            return
    else:
        teams_to_scrape = all_teams

    # Fetch advanced stats once per season
    advanced_by_season = {}
    for season in active_seasons:
        advanced_by_season[season] = fetch_advanced_stats(season)

    # Per-team scraping + era generation
    for team in teams_to_scrape:
        print(f"\n=== {team['full_name']} ===")
        season_stats = fetch_season_stats(team["id"])

        for season in active_seasons:
            draft_year = int(season.split("-")[0])
            scrape_team_season(team, season, season_stats, advanced_by_season.get(season, {}), draft_year)

        check_missing_eras(seasons=active_seasons, team_filter=slugify(team["full_name"]))

    update_seasons_index()
    print("\nDone.")


if __name__ == "__main__":
    main()
