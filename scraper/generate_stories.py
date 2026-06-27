"""
Season story prompt generator.

Scans for team seasons that have scraped data but no story file, then prints
a ready-to-paste prompt for Claude Code to generate the missing stories.

Run all missing:
    python generate_stories.py

Run a single team:
    python generate_stories.py --team toronto-raptors

Run a single season:
    python generate_stories.py --season 2024-25
"""

import argparse
import json
from datetime import date
from pathlib import Path


def out_dir() -> Path:
    return Path(__file__).parent.parent / "public" / "data"


def main():
    parser = argparse.ArgumentParser(description="Season story prompt generator")
    parser.add_argument("--team", help="Slug of a single team (e.g. chicago-bulls)")
    parser.add_argument("--season", help="Single season (e.g. 2024-25)")
    args = parser.parse_args()

    seasons_path = out_dir() / "seasons.json"
    with open(seasons_path) as f:
        all_seasons = json.load(f)

    active_seasons = [args.season] if args.season else all_seasons

    teams_dir = out_dir() / "teams"
    stories_dir = out_dir() / "season-stories"

    missing = []

    for team_dir in sorted(teams_dir.iterdir()):
        if not team_dir.is_dir() or team_dir.name.startswith("."):
            continue
        slug = team_dir.name
        if args.team and slug != args.team:
            continue
        for season in active_seasons:
            data_file = team_dir / f"{season}.json"
            story_file = stories_dir / slug / f"{season}.json"
            if data_file.exists() and not story_file.exists():
                missing.append((slug, season))

    if not missing:
        print("All stories are up to date — nothing missing.")
        return

    noun = "story" if len(missing) == 1 else "stories"
    print(f"Found {len(missing)} missing {noun}:\n")
    for slug, season in missing:
        print(f"  - {slug} {season}")

    today = date.today().isoformat()

    print("\n" + "=" * 64)
    print("Paste the following prompt to Claude Code:")
    print("=" * 64 + "\n")

    entries = "\n".join(f"  - {slug} / {season}" for slug, season in missing)

    prompt = f"""\
Generate season story JSON files for these missing NBA team seasons.

Search online for each season before writing — trades, injuries, and collapses are easy to miss from memory alone.

Rules:
- Ground truth: verify record, rank, playoff result, and stat leaders online before writing.
- Lead with the defining moment: a star departure, mid-season trade, key injury, or generational shift. If it exists, it should open the story.
- Tone must match the result. A first-round exit is not a triumph. A missed playoff is not a rebuilding victory.
- Do not mention draft picks unless the pick played a meaningful role that season.
- Do not build the story around stat leaders — that data is already visible. Focus on what happened: trades, injuries, departures, playoff runs, team dynamics.

{entries}

For each, write a story to public/data/season-stories/{{slug}}/{{season}}.json.

Each file should contain:
  - name: 2-5 word title. Direct and factual — name what happened, like a short news headline. Not poetic or evocative.
    Examples: "Seven-Seed Stuns the Celtics", "Two All-Stars, One Exit", "Warriors Solved Green", "Maxey Alone in the Wreckage".
  - tldr: one short punchy sentence, ~45-62 characters, telegraphic style.
    Keep tldr and description tight — do not exceed these lengths. No extra fields.
    Example: "OG and Siakam traded mid-season. Painful, necessary reset."
  - description: exactly 2-3 sentences, ~350-400 characters total (fits ~5 lines on a card).
    Example: "Brandon Ingram was added alongside Barnes, Quickley, RJ Barrett, and Gradey Dick — the pieces of something real were finally in place. Thirty wins still wasn't much, but for the first time since the teardown, the losing had a point. The roster was young and still incomplete, but the direction was finally clear."
  - last_updated: "{today}"

Write all files directly.
"""
    print(prompt)


if __name__ == "__main__":
    main()
