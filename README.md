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

## Quarterly Refresh Workflow

1. **Mid-quarter live price & Paper Trail 13F sync**: `python3 pipeline/refresh_market_data.py`
2. **Post-earnings quarterly audit**: Add `public/data/quarters/<YYYY-QN>.json`, update `manifest.json`, validate via `python3 pipeline/validate_snapshots.py --pr-summary`, and open a Pull Request for review.
3. Merging to `main` automatically validates, tests, builds, and deploys to GitHub Pages.
