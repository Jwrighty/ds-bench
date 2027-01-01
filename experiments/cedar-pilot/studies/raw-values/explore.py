"""After the fact: what the raw values were. Decides nothing. See FINDINGS.md.

    python3 explore.py
"""
import json
import random
from collections import Counter, defaultdict
from pathlib import Path

here = Path(__file__).parent
SPACING = ("padding", "margin", "gap", "row-gap", "column-gap")
LINES = ("border", "outline")


def kind(prop):
    if prop.startswith(SPACING):
        return "spacing"
    if prop == "border-radius":
        return "radius"
    if prop.startswith(LINES):
        return "border or outline width and offset"
    return "type, motion, other"


runs = defaultdict(lambda: defaultdict(list))
found = defaultdict(Counter)
clean = Counter()  # leaving out outline-offset, which has no Cedar token
for s in json.loads((here / "schedule.json").read_text()):
    raw = json.loads((here / "results" / s["id"] / "score.json").read_text())["styles"]["raw"]
    kinds = Counter(kind(r["property"]) for r in raw)
    runs[s["condition"]][s["task"]].append((len(raw), kinds["spacing"]))
    clean[s["condition"]] += all(r["property"] == "outline-offset" for r in raw)
    found[s["condition"]].update(kinds)
for c in "ARB":
    flat = [r for t in runs[c].values() for r in t]
    print(c, "total", sum(r[0] for r in flat), "median per run", sorted(r[0] for r in flat)[9:11],
          "runs with raw spacing", sum(r[1] > 0 for r in flat), "of", len(flat), dict(found[c]), "| clean but for outline-offset:", clean[c])

random.seed(1)
for x, y in ("AR", "AB", "RB"):
    for i, name in enumerate(("raw values", "runs with raw spacing")):
        f = (lambda r: r[0]) if i == 0 else (lambda r: int(r[1] > 0))
        pairs = [([f(r) for r in runs[x][t]], [f(r) for r in runs[y][t]]) for t in runs[x]]
        seen = abs(sum(sum(a) - sum(b) for a, b in pairs))
        hits = 0
        for _ in range(20000):
            d = 0
            for a, b in pairs:
                pool = a + b
                random.shuffle(pool)
                d += sum(pool[:len(a)]) - sum(pool[len(a):])
            hits += abs(d) >= seen
        print(x, "with", y, name, "shuffled within task, p =", f"{(hits + 1) / 20001:.4f}")
