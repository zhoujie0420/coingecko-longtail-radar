# TailPulse — CoinGecko Long-Tail Discovery & Velocity Radar

**Live Terminal (GitHub Pages):** https://zhoujie0420.github.io/coingecko-longtail-radar/

Built for the **Superteam Earn × CoinGecko Long-Tail Hackathon** (*Long Tail: Analytics, Data & Media with CoinGecko Data*).

---

## Why TailPulse?

Standard crypto screeners rank tokens by raw market capitalization or total dollar volume—meaning mega-caps always dominate the front page while emerging long-tail rotations go unnoticed until after a 3–5× move.

**TailPulse** transforms raw **CoinGecko API v3** market feeds (`/api/v3/coins/markets`) into an actionable long-tail discovery terminal focused on **Solana Eco, AI / DePIN, DeFi, and Gaming**:

- **Turnover Velocity (`volume24h / marketCap`):** Surfaces tokens experiencing abnormal daily capital rotation relative to their valuation.
- **Deterministic Breakout Score (`0–100`):** Combines 4 weighted signals:
  1. **Turnover Velocity (`0–38 pts`)** — log-scaled `24h Vol / MCap` ratio.
  2. **Micro/Mid-Cap Asymmetry (`0–24 pts`)** — prioritizes the `$5M–$500M` long-tail sweet spot over crowded mega-caps.
  3. **24h vs. 7d Momentum Acceleration (`0–24 pts`)** — compares 24h performance against the daily 7d baseline to spot fresh inflection points.
  4. **Liquidity Health Tier (`0–14 pts`)** — classifies depth into `DEEP`, `HEALTHY`, `THIN`, or `ILLIQUID`.
- **Quadrant Scatter Plot (Log Market Cap vs. Velocity Ratio):** Visually separates **`HIGH VELOCITY BREAKOUT`** gems in the upper-left from **`CROWDED LARGE-CAP`** tokens in the upper-right.
- **One-Click Analyst Publishing:** Generates a formatted **Markdown Intelligence Brief** and **RFC-4180 CSV** directly from the filtered view.
- **Offline / Rate-Limit Resilience:** Fetches live CoinGecko Public API v3 data on load with instant seamless fallback to `FALLBACK_MARKETS` (26 curated long-tail & benchmark tokens) and a clear `LIVE API` / `CACHED SNAPSHOT` status badge.

---

## Repository Structure

```text
coingecko-longtail-radar/
├── src/
│   └── tail-radar.mjs       # Zero-dependency ESM analytics engine
├── tests/
│   └── tail-radar.test.mjs  # 4 node:test suites (velocity, tiers, scoring, exports)
├── docs/                    # GitHub Pages static web terminal
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   └── tail-radar.mjs       # Identical copy of src/tail-radar.mjs
├── package.json
├── LICENSE                  # MIT (Copyright 2026 Jie Zhou)
└── README.md
```

---

## Verification & Local Run

Run the zero-dependency Node test suite (requires Node.js 20+):

```bash
npm test
```

To preview the static web terminal locally:

```bash
npx serve docs
```

Then open the served URL in your browser. For automated demos or screenshots, `window.__tailpulseDemo(mode)` supports `'overview'`, `'solana'`, and `'breakout'`.

---

## License

MIT © 2026 Jie Zhou
