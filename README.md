# Linearis | Optimum RLNC Workbench

Unofficial, community-built engineering workbench for **Optimum** (`@get_optimum` / [getoptimum.xyz](https://www.getoptimum.xyz/)), built by [@hasinur1995](https://x.com/hasinur1995) with an **Iridescent Cloud** theme and interactive hover telemetry.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fhrk1415%2Flinearis)

## What's Inside
1. **Workbench:** Signal feed break-even calculator, `mump2p` validator uplift estimator, 12-second Ethereum slot propagation timeline, RLNC multi-path vs. public API race simulator and integration quickstarts.
2. **Signal Studio:** Compare **Hyperliquid** (`Top of Book & Trades`, `Full Order Book`) and **Robinhood Chain** (`Sequencer Feed`) across regions with a live-simulated trade arrival tape and desk break-even calculator.
3. **Validator Kit (`mump2p`):** ETH validator yield uplift calculator (+13–16% bid uplift scenarios), copy-ready Docker sidecar reference generator for Lighthouse/Prysm/Teku/Nimbus/Lodestar and persistent setup checklist.
4. **Pass Generator:** Export a 1200×675 PNG contributor pass in `Chrome Seal`, `Cloud Ticket` or `Dark Matrix` editions with Discord pitch copy and X draft. **No wallet connection required.**

## Run Locally
```bash
npm install
npm run dev
npm run build
```

## Deploy on Vercel

### Option 1: One-Click Deploy
Click the **Deploy with Vercel** button above or go to [vercel.com/new](https://vercel.com/new) and import `hrk1415/linearis`:
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

### Option 2: Vercel CLI
```bash
npm i -g vercel
vercel --prod
```

### Option 3: Netlify Drop
Drag & drop the generated `dist/` folder directly to [app.netlify.com/drop](https://app.netlify.com/drop).

## Accuracy & Trust
- **Zero wallet prompts:** No wallet connection, signatures or custody required anywhere.
- Metrics reference public Dec 2026 announcements (`getoptimum.xyz`, `@get_optimum`); simulated race streams & trade tapes are labeled inline.
- Optimum has **no confirmed native token or airdrop**.
