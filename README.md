# Fantasy Football Season Review

A static, interactive review of the 2026 "Wheres The leak Maam" fantasy league. Contains all 70 completed regular-season matchups (Weeks 1–14), collected from ESPN via Flaim on December 20, 2026. Playoffs are intentionally excluded.

## Preview

Open `index.html` in any current desktop or mobile browser. Everything is embedded, including the full data snapshot. There are no external dependencies, network calls, credentials, or backend.

## GitHub Pages

1. Create a GitHub repository (suggested name: `fantasy-season-review`).
2. Commit the contents of this directory to the repository's main branch.
3. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/(root)`, and save.
4. Share the site URL shown in the Pages settings when the deployment is complete.

GitHub Pages may make the recap publicly accessible. This project includes fantasy team names and scores but not ESPN account details, owner names, or provider league/team identifiers. Confirm that you are comfortable sharing the league information before publishing.

Official guide: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## What's included

- Season awards and team superlatives
- Sortable standings: records, scoring, expected wins, schedule advantage
- Actual vs expected wins and opponent scoring lift charts
- 14-week scoring/rank heatmap for all 10 teams
- Interactive team profiles, trend charts, and every matchup
- CSV export and browser print/PDF export
- A methodology section explaining the statistics

## Update for next season

`season.json` is the source data; each game has a week, two local team IDs, and two final scores. Team IDs are arbitrary local keys. Include one complete game per team per week, and exclude incomplete matchups or postseason games. The source assumes conventional head-to-head scoring (one opponent per week).

Change the season metadata and the completed regular-season scores, then run:

```sh
python3 build.py
node test.cjs
```

Commit the regenerated `index.html` to republish. There is no automatic ESPN syncing. The data is static deliberately, so the site can be hosted free without a server or shared credentials.

Expected wins: all-play wins / (league size − 1), counting ties as half wins. Opponent scoring lift: actual opponent points minus the opponent's mean across games where they weren't playing the selected team, averaged across regular-season matchups. These are descriptive benchmarks, not forecasts.

## Files

- `index.html` — self-contained website; the only file needed at runtime
- `season.json` — editable season snapshot
- `template.html` — editable dashboard template
- `build.py` — standard-library Python build script
- `test.cjs` — dependency-free Node test of data calculations and render paths
