export const OPTIMUM_META = {
  name: 'Optimum',
  handle: '@get_optimum',
  website: 'https://www.getoptimum.xyz/',
  hubUrl: 'https://hub.getoptimum.xyz/',
  consoleUrl: 'https://console.getoptimum.xyz/login',
  docsUrl: 'https://docs.getoptimum.xyz/docs/learn/overview/intro',
  tradersDocsUrl: 'https://docs.getoptimum.xyz/traders/',
  xUrl: 'https://x.com/get_optimum',
  alphaPartnerDeadline: '2027-01-29T23:59:59Z',
  alphaPartnerDeadlineLabel: 'Jan 29, 2027',
  seedRound: '$11M Seed (led by 1kx, Apr 2025)',
  builderHandle: '@hasinur1995',
  builderXUrl: 'https://x.com/hasinur1995',
}

export const NETWORK_METRICS = [
  {
    label: 'ETH Stake Boosted (TVB)',
    value: '$7.7B+',
    sub: '3.43M ETH on Hub (Jan 2, 2027)',
    accent: 'emerald',
  },
  {
    label: 'Mainnet Operators',
    value: '27',
    sub: 'Up from 20+ · ether.fi, Blockdaemon, P2P.org',
    accent: 'silver',
  },
  {
    label: 'Hyperliquid Lead Time',
    value: '90–115ms',
    sub: '99.86% trades faster across 5 global sites',
    accent: 'cyan',
  },
  {
    label: 'Validator Slot Speedup',
    value: '50–150ms',
    sub: '2.3x tighter p95 spread · 212ms p95 lead',
    accent: 'cyan',
  },
]

export const TVB_TIMELINE = [
  { date: 'Mar 2025', label: 'Private Testnet', valueB: 0.4, note: 'Initial validator cohort' },
  { date: 'Oct 20, 2026', label: 'Mainnet Launch', valueB: 3.4, note: '16 operators · ~1.4M ETH' },
  { date: 'Nov 2026', label: 'ether.fi Mandate', valueB: 5.2, note: '3.44M ETH (~7.9% staked ETH)' },
  { date: 'Dec 2026', label: 'Signal + Scale', valueB: 7.7, note: '20+ mainnet partners' },
  { date: 'Jan 2027', label: 'Hub Live Scale', valueB: 8.3, note: '3.43M ETH · 27 listed operators' },
]

export const MAINNET_PARTNERS = [
  'ether.fi (all 12 operators)',
  'Blockdaemon',
  'P2P.org',
  'Everstake',
  'Kiln',
  'Infstones',
  'Luganodes',
  'Ebunker',
]

export const SIGNAL_FEEDS = [
  {
    id: 'hl-top',
    venue: 'Hyperliquid',
    name: 'Top of Book & Trades',
    shortName: 'HL Top of Book',
    protocol: 'WebSocket · Compact Binary (Go client & CLI)',
    markets: 'Native Perps · trade.xyz (HIP-3) · HIP-4 Outcomes',
    regions: ['Tokyo', 'US (East)', 'London'],
    weeklyPrice: 189,
    winRate: 99.86,
    avgLeadMs: { Tokyo: 90, 'US (East)': 110, London: 98 },
    publicLatencyMs: { Tokyo: 138, 'US (East)': 164, London: 152 },
    highlight: 'Best value for momentum, arb & taker flow desks',
    tag: 'Most Popular',
  },
  {
    id: 'hl-full',
    venue: 'Hyperliquid',
    name: 'Full Order Book',
    shortName: 'HL Full Book',
    protocol: 'WebSocket · Compact Binary (Go client & CLI)',
    markets: 'Full resting depth · Perps · HIP-3 · HIP-4',
    regions: ['Tokyo', 'US (East)', 'London'],
    weeklyPrice: 630,
    winRate: 99.86,
    avgLeadMs: { Tokyo: 90, 'US (East)': 110, London: 98 },
    publicLatencyMs: { Tokyo: 142, 'US (East)': 170, London: 158 },
    highlight: 'Built for market makers & full-depth quoting engines',
    tag: 'Institutional',
  },
  {
    id: 'rh-seq',
    venue: 'Robinhood Chain',
    name: 'Sequencer Feed',
    shortName: 'RH Sequencer',
    protocol: 'WebSocket · Official JSON format',
    markets: 'Robinhood Chain L2 blocks & sequencer stream',
    regions: ['Tokyo', 'Washington D.C.', 'Ohio', 'London'],
    weeklyPrice: 168,
    winRate: 98.8,
    avgLeadMs: { Tokyo: 37, 'Washington D.C.': 21, Ohio: 19, London: 28 },
    publicLatencyMs: { Tokyo: 74, 'Washington D.C.': 48, Ohio: 45, London: 59 },
    highlight: 'Drop-in JSON feed beating public sequencer endpoints',
    tag: 'New L2 Feed',
  },
]

export const CONSENSUS_CLIENTS = [
  {
    id: 'lighthouse',
    name: 'Lighthouse',
    defaultPort: 5052,
    flagHint: '--http --http-port=5052 --http-address=127.0.0.1',
    command: (endpoint, region, feeLabel) => `# 1. Pull Optimum mump2p Gateway sidecar (reference example)
docker pull ghcr.io/getoptimum/mump2p-gateway:latest

# 2. Run sidecar alongside Lighthouse (no validator keys needed)
docker run -d --name optimum-mump2p \\
  --network host \\
  -e OPTIMUM_REGION=${region} \\
  -e OPTIMUM_CLIENT=lighthouse \\
  -e BEACON_API_URL=${endpoint} \\
  -e OPTIMUM_METRICS_LABEL=${feeLabel} \\
  ghcr.io/getoptimum/mump2p-gateway:latest \\
  --mode=signal-accelerate --keep-libp2p=true`,
  },
  {
    id: 'prysm',
    name: 'Prysm',
    defaultPort: 3500,
    flagHint: '--grpc-gateway-host=127.0.0.1 --grpc-gateway-port=3500',
    command: (endpoint, region, feeLabel) => `# 1. Pull Optimum mump2p Gateway sidecar (reference example)
docker pull ghcr.io/getoptimum/mump2p-gateway:latest

# 2. Run sidecar alongside Prysm beacon node (libp2p stays active)
docker run -d --name optimum-mump2p \\
  --network host \\
  -e OPTIMUM_REGION=${region} \\
  -e OPTIMUM_CLIENT=prysm \\
  -e BEACON_API_URL=${endpoint} \\
  -e OPTIMUM_METRICS_LABEL=${feeLabel} \\
  ghcr.io/getoptimum/mump2p-gateway:latest \\
  --mode=signal-accelerate --keep-libp2p=true`,
  },
  {
    id: 'teku',
    name: 'Teku',
    defaultPort: 5051,
    flagHint: '--rest-api-enabled=true --rest-api-port=5051',
    command: (endpoint, region, feeLabel) => `# 1. Pull Optimum mump2p Gateway sidecar (reference example)
docker pull ghcr.io/getoptimum/mump2p-gateway:latest

# 2. Run sidecar alongside Teku (zero consensus rule changes)
docker run -d --name optimum-mump2p \\
  --network host \\
  -e OPTIMUM_REGION=${region} \\
  -e OPTIMUM_CLIENT=teku \\
  -e BEACON_API_URL=${endpoint} \\
  -e OPTIMUM_METRICS_LABEL=${feeLabel} \\
  ghcr.io/getoptimum/mump2p-gateway:latest \\
  --mode=signal-accelerate --keep-libp2p=true`,
  },
  {
    id: 'nimbus',
    name: 'Nimbus',
    defaultPort: 5052,
    flagHint: '--rest --rest-address=127.0.0.1 --rest-port=5052',
    command: (endpoint, region, feeLabel) => `# 1. Pull Optimum mump2p Gateway sidecar (reference example)
docker pull ghcr.io/getoptimum/mump2p-gateway:latest

# 2. Run sidecar alongside Nimbus (lightweight footprint)
docker run -d --name optimum-mump2p \\
  --network host \\
  -e OPTIMUM_REGION=${region} \\
  -e OPTIMUM_CLIENT=nimbus \\
  -e BEACON_API_URL=${endpoint} \\
  -e OPTIMUM_METRICS_LABEL=${feeLabel} \\
  ghcr.io/getoptimum/mump2p-gateway:latest \\
  --mode=signal-accelerate --keep-libp2p=true`,
  },
  {
    id: 'lodestar',
    name: 'Lodestar',
    defaultPort: 9596,
    flagHint: '--rest --rest.address 127.0.0.1 --rest.port 9596',
    command: (endpoint, region, feeLabel) => `# 1. Pull Optimum mump2p Gateway sidecar (reference example)
docker pull ghcr.io/getoptimum/mump2p-gateway:latest

# 2. Run sidecar alongside Lodestar (additive sidecar mode)
docker run -d --name optimum-mump2p \\
  --network host \\
  -e OPTIMUM_REGION=${region} \\
  -e OPTIMUM_CLIENT=lodestar \\
  -e BEACON_API_URL=${endpoint} \\
  -e OPTIMUM_METRICS_LABEL=${feeLabel} \\
  ghcr.io/getoptimum/mump2p-gateway:latest \\
  --mode=signal-accelerate --keep-libp2p=true`,
  },
]

export const SETUP_CHECKLIST = [
  {
    id: 'register',
    title: 'Request Gateway Credentials via Optimum Console',
    detail: 'Verify your operator profile on console.getoptimum.xyz to obtain production bootstrap peers.',
  },
  {
    id: 'beacon-api',
    title: 'Expose Local Beacon REST API (Loopback Only)',
    detail: 'Bind to 127.0.0.1 so consensus endpoints never leak to the public internet.',
  },
  {
    id: 'sidecar',
    title: 'Launch mump2p Sidecar with libp2p Enabled',
    detail: 'Keep native Ethereum Gossipsub active alongside RLNC for additive fault tolerance.',
  },
  {
    id: 'no-keys',
    title: 'Confirm Zero Validator Key Exposure',
    detail: 'The gateway only accelerates block & attestation messages. Never mount keystores.',
  },
  {
    id: 'metrics',
    title: 'Track Head-Vote Accuracy & Bid Value on Hub',
    detail: 'Compare 7-day rolling slot arrival time and bid uplift vs baseline Gossipsub.',
  },
]

export const CONTRIBUTOR_ROLES = [
  { id: 'builder', label: 'Ecosystem Builder', badge: 'BUILDER', accent: '#22d3ee' },
  { id: 'flexnode', label: 'Flexnode Operator', badge: 'NODE OPS', accent: '#34d399' },
  { id: 'signal', label: 'Signal Analyst', badge: 'ALPHA DESK', accent: '#38bdf8' },
  { id: 'educator', label: 'RLNC Educator', badge: 'COMMUNITY', accent: '#cbd5e1' },
]

export const RECENT_MILESTONES = [
  {
    date: 'Jan 2, 2027',
    title: 'Hub Xatu Report: 3.43M ETH TVB across 27 operators (2.3x tighter p95 spread)',
    tag: 'Hub',
  },
  {
    date: 'Jan 1, 2027',
    title: '"2026: Proof of speed. 2027: Speed at scale." Focus shifts to Optimum Signal',
    tag: 'Scale',
  },
  {
    date: 'Dec 22, 2026',
    title: 'Article: "Markets are global. Speed should be too."',
    tag: 'Vision',
  },
  {
    date: 'Dec 16, 2026',
    title: '@quixotic_eth joins as Product Engineer (ex-bloXroute, Blocknative, Nethermind)',
    tag: 'Team',
  },
  {
    date: 'Dec 7, 2026',
    title: 'Optimum Signal Early Access goes live (Hyperliquid & Robinhood Chain)',
    tag: 'Launch',
  },
  {
    date: 'Oct 20, 2026',
    title: 'mump2p launches on Ethereum Mainnet with ether.fi mandate & $3.4B TVB',
    tag: 'Mainnet',
  },
]
