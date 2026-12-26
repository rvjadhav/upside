# UPSIDE — High-Conviction 3–5 Year Tech Equity Ledger

An institutional-grade quarterly investment research dashboard tracking the **10 technology companies with the highest risk-adjusted 3–5 year upside potential**, backed by SEC EDGAR XBRL fundamentals, post-earnings call conviction audits, and [Paper Trail](https://rvjadhav.github.io/paper-trail/) Elite-50 13F institutional signals.

**Live Dashboard:** https://rvjadhav.github.io/upside/

## Key Capabilities

- **Top 10 Ranked Conviction Ledger (`Matrix` & `Editorial Cards`)**: Current price, 52W drawdown, valuation multiples (`Fwd P/E`, `P/S`, `P/FCF`, `Rule of 40`), 3–5Y revenue & EPS/FCF growth expectations, Bear/Base/Bull upside targets, target portfolio weights (100% invested), and 6-pillar conviction scores.
- **Interactive Asymmetry Matrix & Capital Simulator**: Custom SVG scatter plot of Expected 3–5Y Revenue CAGR vs. Upside Potential (sized by portfolio weight, colored by secular pillar) paired with an interactive Bear/Base/Bull portfolio projection calculator.
- **Full Research Dossier Drawer**: Click any holding for its complete thesis, moat & competition breakdown, TAM expansion analysis, leadership track record, latest earnings call audit, explicit Thesis-Breaker Triggers, and Paper Trail 13F cross-check.
- **What Changed & Why (`Quarter-over-Quarter Diff`)**: Immutable versioned quarterly snapshots (`public/data/quarters/YYYY-QN.json`) automatically compute rank climbs/drops, weight rebalances, conviction shifts, entries, exits, and On-Deck Watchlist contenders.
- **Dynamic Quarterly Update Architecture**: Built for automated weekly market/13F syncs plus structured post-earnings PR reviews.

## Local Development

```bash
npm install
python3 pipeline/validate_snapshots.py --pr-summary
npm run lint
npm test
npm run dev
```

## Automated Refresh & Quarterly Workflow

1. **Weekly Market & Paper Trail 13F Auto-Sync (GitHub Actions Cron)**: Runs every **Saturday at `08:00 UTC`** (after Paper Trail's `06:15 UTC` refresh), runs `python3 pipeline/refresh_market_data.py`, validates snapshots, commits directly to `main`, and deploys to GitHub Pages.
2. **Post-Earnings Quarterly Audit (`Mar 1 / Jun 1 / Sep 1 / Dec 1`)**: Audits all 10 holdings + 5 Watchlist contenders against earnings call transcripts, SEC filings, and Thesis-Breaker rules, adds `public/data/quarters/<YYYY-QN>.json`, updates `manifest.json`, validates via `python3 pipeline/validate_snapshots.py --pr-summary`, and pushes directly to `main` to auto-deploy GitHub Pages.
