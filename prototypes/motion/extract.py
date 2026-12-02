"""Extract the data the motion video needs from a committed monthly snapshot.

Reads snapshots/<month>.json (written by the routine, never edited) and writes src/data.json, which is gitignored.
Only series with publish=True in the catalog are placed as dots; withheld series still count in the branch index,
exactly as in the snapshot. Nothing is recomputed here: index, state and percentiles are the snapshot's own.

    python extract.py --month 2026-11
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from ai_tracker import catalog

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / "src" / "data.json"

# The test of the state rule (T1, run 14, docs/riktning.md): the states describe, prediction is not shown.
CAVEAT = "Tillstånden beskriver läget. Att de förutsäger är inte visat (prövning T1, Holm-p 0,37)."


def _sv(n: int) -> str:
    return {0: "ingen", 1: "en"}.get(n, str(n))


def headline(branches: list[dict]) -> dict:
    """The start page's sentence (site_bundle.export.headline), plus the branches without a state."""
    by_state: dict[str, list[str]] = {}
    for b in branches:
        by_state.setdefault(b["state"], []).append(b["code"])
    acc, stb, brk = (len(by_state.get(s, [])) for s in ("accelererar", "stabil", "bromsar in"))
    sentence = (f"Av {acc + stb + brk} grenar med tillstånd: {_sv(acc)} accelererar, "
                f"{_sv(stb)} {'är stabil' if stb == 1 else 'är stabila'} och {_sv(brk)} bromsar in.")
    none = [c for s, codes in by_state.items() if s not in ("accelererar", "stabil", "bromsar in") for c in codes]
    rest = f"{len(none)} grenar har för få källor för ett tillstånd." if len(none) != 1 else \
        "En gren har för få källor för ett tillstånd."
    return {"sentence": sentence, "no_state": rest, "by_state": by_state}


def extract(month: str) -> dict:
    snap = json.loads((ROOT / "snapshots" / f"{month}.json").read_text(encoding="utf-8"))
    specs = catalog.by_key()
    branches = []
    for code, b in snap["branches"].items():
        dots, hidden = [], 0
        for s in b["series_used"]:
            spec = specs.get(s["series"])
            publishable = spec.publish if spec else False
            if s.get("pace_percentile") is None or s.get("change_percentile") is None or not publishable:
                hidden += 1
                continue
            dots.append({
                "series": s["series"],
                "pace_pct": round(s["pace_percentile"], 1),
                "change_pct": round(s["change_percentile"], 1),
                "direction": s["direction"],
                "freq": s["freq"],
                "latest_period": s["latest_period"],
            })
        branches.append({
            "code": code,
            "name": catalog.BRANCHES[code],
            "index": b["index"],
            "state": b["state"],
            "n_series": b["n_series"],
            "n_up": b["n_up"],
            "n_neutral": b["n_neutral"],
            "n_down": b["n_down"],
            "n_families": b["n_families"],
            "dots": dots,
            "n_not_placed": hidden,
        })
    rules = snap["rules"]
    return {
        "headline": headline(branches),
        "snapshot": snap["snapshot"],
        "date": snap["date"],
        "record": snap["record"],
        "git_sha": snap["git_sha"],
        "rules": {
            "accelerating_at_least": rules["accelerating_at_least"],
            "braking_at_most": rules["braking_at_most"],
            "min_families": rules["min_families"],
            "index_rule": rules["index_rule"],
        },
        "caveat": CAVEAT,
        "branches": branches,
    }


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--month", default="2026-11")
    args = p.parse_args()
    data = extract(args.month)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    n = sum(len(b["dots"]) for b in data["branches"])
    print(f"wrote {OUT.relative_to(ROOT)}: {len(data['branches'])} branches, {n} dots")


if __name__ == "__main__":
    main()
