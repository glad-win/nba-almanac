# nba-almanac

NBA seasons, team by team. Stats, rosters, playoffs, drafts, stories.

## Stack

- React 19, React Router 7, Tailwind CSS v4, Vite
- Python scraper (`nba_api`) → static JSON in `public/data/`

## Dev

```bash
npm install
npm run dev
```

## Scraper

```bash
cd scraper
pip install -r requirements.txt

python scrape.py                        # all teams + seasons
python scrape.py --team chicago-bulls   # single team
python scrape.py --season 2024-25       # single season
python generate_stories.py              # find seasons missing a story
```
