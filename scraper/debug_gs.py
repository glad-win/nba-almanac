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

from nba_api.stats.endpoints import LeagueDashPlayerStats

# Toronto Raptors team_id
r = LeagueDashPlayerStats(season='2024-25', team_id_nullable=1610612761, timeout=60)
df = r.get_data_frames()[0]

print("Columns:", df.columns.tolist())
print()
print(df[['PLAYER_ID', 'PLAYER_NAME', 'GP']].to_string())
