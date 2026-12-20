"""Generate a self-contained index.html; standard-library Python only."""
from pathlib import Path
from datetime import date
import html
import json

root = Path(__file__).resolve().parent
data = json.loads((root / "season.json").read_text())
teams = data["teams"]
games = data["games"]
weeks = sorted({g["week"] for g in games})
ids = {t["id"] for t in teams}
assert len(ids) == len(teams) and len(teams) % 2 == 0
assert weeks == list(range(weeks[0], weeks[-1] + 1))
for w in weeks:
    group = [g for g in games if g["week"] == w]
    assert sorted(i for g in group for i in (g["a"], g["b"])) == sorted(ids), f"Incomplete week {w}"
    assert all(isinstance(g[k], (int, float)) for g in group for k in ("pa", "pb")), w

source = (root / "template.html").read_text()
mapping = {
    "__LEAGUE__": html.escape(data["league"]),
    "__SEASON__": str(data["season"]),
    "__YEAR_SHORT__": str(data["season"])[-2:],
    "__TEAM_COUNT__": str(len(teams)),
    "__OTHER_TEAMS__": str(len(teams) - 1),
    "__WEEK_COUNT__": str(len(weeks)),
    "__WEEK_RANGE__": f"{weeks[0]}–{weeks[-1]}",
    "__SOURCE_DATE__": date.fromisoformat(data["generated"]).strftime("%B %d, %Y").replace(" 0", " "),
    "__DATA__": json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c"),
}
for key, value in mapping.items():
    source = source.replace(key, value)
(root / "index.html").write_text(source)
print(f"Built {len(games)} completed games, {len(teams)} teams, {len(weeks)} weeks.")
