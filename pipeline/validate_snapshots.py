#!/usr/bin/env python3
"""Validate all Upside quarterly snapshots and optionally emit a Markdown PR diff table."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

QUARTERS_DIR = Path(__file__).resolve().parent.parent / "public" / "data" / "quarters"
PILLAR_KEYS = (
    "moat",
    "leadership",
    "tamExpansion",
    "revenueDurability",
    "valuationAsymmetry",
    "institutionalFlow",
)


def load_json(path: Path) -> dict:
    with path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def validate_snapshot(snap: dict, filename: str) -> list[str]:
    errors: list[str] = []
    picks = snap.get("picks", [])
    if len(picks) != 10:
        errors.append(f"{filename}: expected 10 picks, found {len(picks)}")

    ranks = [p.get("rank") for p in picks]
    if ranks != list(range(1, 11)):
        errors.append(f"{filename}: ranks must be [1..10], found {ranks}")

    tickers = [p.get("ticker") for p in picks]
    if len(set(tickers)) != len(tickers):
        errors.append(f"{filename}: duplicate tickers found in picks")

    total_weight = sum(p.get("weightPct", 0) for p in picks)
    if abs(total_weight - 100) > 1e-6:
        errors.append(f"{filename}: portfolio weights must sum to 100%, found {total_weight}%")

    for p in picks:
        t = p.get("ticker", "UNKNOWN")
        if p.get("currentPrice", 0) <= 0:
            errors.append(f"{filename}:{t}: currentPrice must be > 0")
        targets = p.get("targets", {})
        if not (targets.get("bearTarget", 0) < targets.get("baseTarget", 0) < targets.get("bullTarget", 0)):
            errors.append(f"{filename}:{t}: targets must satisfy bear < base < bull")
        pillars = p.get("pillars", {})
        for key in PILLAR_KEYS:
            val = pillars.get(key)
            if not isinstance(val, (int, float)) or not (0 <= val <= 100):
                errors.append(f"{filename}:{t}: pillar '{key}' must be 0..100, found {val}")
        audit = p.get("earningsAudit", {})
        if not audit.get("quarterReported") or not audit.get("headline"):
            errors.append(f"{filename}:{t}: missing earningsAudit details")
        if not audit.get("thesisBreakers"):
            errors.append(f"{filename}:{t}: must define at least 1 thesis-breaker trigger")
        if not p.get("quarterChangeNote"):
            errors.append(f"{filename}:{t}: missing quarterChangeNote explaining QoQ status")

    return errors


def emit_pr_summary(current: dict, prior: dict) -> str:
    prior_map = {p["ticker"]: p for p in prior["picks"]}
    lines = [
        f"## Quarterly Conviction Audit: `{prior['quarterId']}` → `{current['quarterId']}`",
        "",
        f"**As-Of Date:** {current['asOfDate']} | **Horizon:** {current['horizonLabel']}",
        "",
        "| Rank | Move | Ticker | Weight (Δ) | Conviction (Δ) | Base Target | Earnings Verdict | Why Changed |",
        "| :--- | :--- | :--- | ---: | ---: | ---: | :--- | :--- |",
    ]
    for p in current["picks"]:
        prev = prior_map.get(p["ticker"])
        if not prev:
            move = "NEW"
            w_delta = f"+{p['weightPct']}%"
            c_delta = "NEW"
        else:
            r_diff = prev["rank"] - p["rank"]
            move = f"▲ +{r_diff}" if r_diff > 0 else (f"▼ {r_diff}" if r_diff < 0 else "—")
            wd = p["weightPct"] - prev["weightPct"]
            w_delta = f"{wd:+d}%" if wd != 0 else "0%"
            cd = p["convictionScore"] - prev["convictionScore"]
            c_delta = f"{cd:+d}" if cd != 0 else "0"
        lines.append(
            f"| #{p['rank']} | {move} | **{p['ticker']}** | {p['weightPct']}% ({w_delta}) | "
            f"{p['convictionScore']} ({c_delta}) | ${p['targets']['baseTarget']:,.0f} | "
            f"{p['earningsAudit']['verdict']} | {p['quarterChangeNote']} |"
        )
    if current.get("exits"):
        lines.extend(["", "### Exited Positions", ""])
        for ex in current["exits"]:
            lines.append(
                f"- **{ex['ticker']}** (was #{ex['priorRank']}, {ex['priorWeightPct']}% → 0%, moved to {ex['destination']}): {ex['exitReason']}"
            )
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate Upside quarterly snapshot JSON files.")
    parser.add_argument("--pr-summary", action="store_true", help="Print Markdown QoQ PR summary")
    args = parser.parse_args()

    manifest_path = QUARTERS_DIR / "manifest.json"
    if not manifest_path.exists():
        print(f"ERROR: Missing manifest at {manifest_path}", file=sys.stderr)
        return 1

    manifest = load_json(manifest_path)
    quarters = manifest.get("quarters", [])
    if not quarters:
        print("ERROR: manifest.json contains no quarters", file=sys.stderr)
        return 1

    all_errors: list[str] = []
    loaded: list[dict] = []
    for entry in quarters:
        q_path = QUARTERS_DIR / entry["file"]
        if not q_path.exists():
            all_errors.append(f"Missing snapshot file referenced in manifest: {entry['file']}")
            continue
        snap = load_json(q_path)
        loaded.append(snap)
        all_errors.extend(validate_snapshot(snap, entry["file"]))

    if all_errors:
        print("VALIDATION FAILED:", file=sys.stderr)
        for err in all_errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(f"OK: Validated {len(loaded)} quarterly snapshots in {QUARTERS_DIR}")
    if args.pr_summary and len(loaded) >= 2:
        print("\n" + emit_pr_summary(loaded[0], loaded[1]))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
