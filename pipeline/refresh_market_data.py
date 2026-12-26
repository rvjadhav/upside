#!/usr/bin/env python3
"""Sync live prices, market caps, and Paper Trail Elite-50 13F signals into the latest quarter.

This script ONLY refreshes quantitative market/13F fields on the active quarter snapshot
(both Top 10 picks and Watchlist contenders). It NEVER alters qualitative rankings,
target weights, conviction scores, or earnings call theses.
"""

from __future__ import annotations

import json
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

QUARTERS_DIR = Path(__file__).resolve().parent.parent / "public" / "data" / "quarters"
PAPER_TRAIL_URLS = [
    "https://rvjadhav.github.io/paper-trail/data/stocks_search.json",
    "https://raw.githubusercontent.com/rvjadhav/paper-trail/data-snapshot/public/data/stocks_search.json",
]


def fetch_paper_trail_index() -> dict:
    last_err: Exception | None = None
    for url in PAPER_TRAIL_URLS:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "upside-market-sync/1.0"})
            with urllib.request.urlopen(req, timeout=30) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as err:
            last_err = err
    raise RuntimeError(f"Unable to fetch Paper Trail stocks_search.json: {last_err}")


def main() -> int:
    manifest_path = QUARTERS_DIR / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    latest_id = manifest["latestQuarterId"]
    entry = next(q for q in manifest["quarters"] if q["quarterId"] == latest_id)
    snap_path = QUARTERS_DIR / entry["file"]
    snap = json.loads(snap_path.read_text(encoding="utf-8"))

    pt_data = fetch_paper_trail_index()
    stocks_index = pt_data.get("stocksIndex", {})

    updated_picks = 0
    for pick in snap["picks"]:
        rec = stocks_index.get(pick["ticker"])
        if not rec:
            continue
        if rec.get("priceUsd"):
            pick["currentPrice"] = round(float(rec["priceUsd"]), 2)
        if rec.get("marketCapUsd"):
            pick["marketCapB"] = round(float(rec["marketCapUsd"]) / 1e9, 1)
        if pick["valuation"].get("high52w"):
            h52 = float(pick["valuation"]["high52w"])
            if pick["currentPrice"] > h52:
                h52 = pick["currentPrice"]
                pick["valuation"]["high52w"] = h52
            pick["valuation"]["pctFrom52wHigh"] = round(((pick["currentPrice"] - h52) / h52) * 100, 1)

        pt = pick["paperTrail"]
        if rec.get("eliteHoldersCount") is not None:
            pt["elite50Holders"] = int(rec["eliteHoldersCount"])
        if rec.get("holderCount") is not None:
            pt["totalHolders"] = int(rec["holderCount"])
        if rec.get("netEstFlowUsd") is not None:
            pt["netEstFlowM"] = round(float(rec["netEstFlowUsd"]) / 1e6, 1)
        if rec.get("signalVerdict"):
            pt["signalVerdict"] = str(rec["signalVerdict"])
        updated_picks += 1

    updated_watchlist = 0
    for item in snap.get("watchlist", []):
        rec = stocks_index.get(item["ticker"])
        if not rec:
            continue
        if rec.get("priceUsd"):
            item["currentPrice"] = round(float(rec["priceUsd"]), 2)
        if rec.get("marketCapUsd"):
            item["marketCapB"] = round(float(rec["marketCapUsd"]) / 1e9, 1)
        if rec.get("eliteHoldersCount") is not None:
            item["paperTrailElite50"] = int(rec["eliteHoldersCount"])
        updated_watchlist += 1

    now_utc = datetime.now(timezone.utc)
    manifest["lastMarketSyncUtc"] = now_utc.strftime("%Y-%m-%dT%H:%M:%SZ")
    snap["asOfDate"] = now_utc.strftime("%Y-%m-%d")
    entry["asOfDate"] = snap["asOfDate"]

    snap_path.write_text(json.dumps(snap, indent=2) + "\n", encoding="utf-8")
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(
        f"Synced {updated_picks} Top-10 picks & {updated_watchlist} Watchlist tickers "
        f"from Paper Trail into {entry['file']} (asOf={snap['asOfDate']})"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
