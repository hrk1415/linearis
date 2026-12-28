import { useState } from 'react'

const SCENARIOS = [
  {
    id: 'quiet',
    label: 'Quiet Slot',
    blockSize: '140 KB · 2 blobs',
    mump2pMs: 118,
    gossipMs: 194,
    spreadSaved: '46%',
    headVote: '99.1%',
    bidUplift: '+13.2%',
  },
  {
    id: 'peak',
    label: 'Peak Blob Slot',
    blockSize: '780 KB · 6 blobs',
    mump2pMs: 168,
    gossipMs: 312,
    spreadSaved: '53%',
    headVote: '98.9%',
    bidUplift: '+15.8%',
  },
]

export function SlotTimeline() {
  const [scenarioId, setScenarioId] = useState('peak')
  const s = SCENARIOS.find((x) => x.id === scenarioId) || SCENARIOS[1]
  const delta = s.gossipMs - s.mump2pMs

  // Visual positions along 0–450ms zoomed propagation window
  const maxMs = 420
  const mumpPct = Math.min(92, (s.mump2pMs / maxMs) * 100)
  const gossipPct = Math.min(96, (s.gossipMs / maxMs) * 100)

  return (
    <div className="cloud-card text-[#0B1220]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0B1220]/10 px-6 py-4">
        <div>
          <h3 className="font-[var(--font-display)] text-lg font-semibold text-[#0B1220]">
            Inside a 12-second Ethereum slot (first 420 ms)
          </h3>
          <p className="mt-0.5 text-xs text-[#42546E]">
            Why shaving {delta} ms before the 4s attestation cutoff raises head-vote accuracy and proposer bids.
          </p>
        </div>

        <div className="flex gap-px bg-[#0B1220]/10 border border-[#0B1220]/10">
          {SCENARIOS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setScenarioId(opt.id)}
              className={`px-3.5 py-2 font-mono text-[11px] transition cursor-pointer ${
                scenarioId === opt.id
                  ? 'bg-[#1E50A2] text-white'
                  : 'bg-white/75 text-[#42546E] hover:bg-white hover:text-[#0B1220]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 sm:p-8 dot-matrix space-y-7">
        <div className="flex justify-between font-mono text-[10px] text-[#66758C] border-b border-[#0B1220]/10 pb-2">
          <span>0 ms · Block proposed</span>
          <span className="hidden sm:inline">150 ms</span>
          <span className="hidden sm:inline">300 ms</span>
          <span>420 ms · (→ 4,000 ms attest cutoff)</span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-[#0B1220] font-semibold">mump2p sidecar (RLNC)</span>
            <span className="text-[#1E50A2] font-semibold">
              {s.mump2pMs} ms median · −{delta} ms earlier
            </span>
          </div>
          <div className="relative h-8 bg-white/60 border border-[#0B1220]/12">
            <div
              className="absolute top-0 bottom-0 bg-[#1E50A2]/25 border-r-2 border-[#1E50A2] transition-all duration-500"
              style={{ width: `${mumpPct}%` }}
            />
            <div
              className="absolute -top-1 -bottom-1 w-[2px] bg-[#0B1220] transition-all duration-500"
              style={{ left: `${Math.max(4, mumpPct - 4)}%` }}
            />
            <span
              className="absolute top-1.5 font-mono text-[10px] font-semibold text-[#1E50A2] transition-all duration-500"
              style={{ left: `calc(${Math.max(8, mumpPct - 18)}%)` }}
            >
              decoded
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-[#51617A]">Standard libp2p Gossipsub</span>
            <span className="text-[#51617A]">{s.gossipMs} ms median · baseline</span>
          </div>
          <div className="relative h-8 bg-white/45 border border-[#0B1220]/10">
            <div
              className="absolute top-0 bottom-0 bg-[#0B1220]/12 border-r-2 border-[#64748B] transition-all duration-500"
              style={{ width: `${gossipPct}%` }}
            />
            <span
              className="absolute top-1.5 font-mono text-[10px] text-[#42546E] transition-all duration-500"
              style={{ left: `calc(${Math.max(12, gossipPct - 16)}%)` }}
            >
              received
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[#0B1220]/10 border border-[#0B1220]/10 font-mono">
          <div className="bg-white/75 p-3.5">
            <div className="text-[10px] text-[#66758C]">Payload</div>
            <div className="mt-0.5 text-xs font-semibold text-[#0B1220]">{s.blockSize}</div>
          </div>
          <div className="bg-white/75 p-3.5">
            <div className="text-[10px] text-[#66758C]">Arrival spread</div>
            <div className="mt-0.5 text-xs font-semibold text-[#1E50A2]">−{s.spreadSaved} tighter</div>
          </div>
          <div className="bg-white/75 p-3.5">
            <div className="text-[10px] text-[#66758C]">Head-vote accuracy</div>
            <div className="mt-0.5 text-xs font-semibold text-[#0B1220]">{s.headVote} (vs ~98.6%)</div>
          </div>
          <div className="bg-white/75 p-3.5">
            <div className="text-[10px] text-[#66758C]">Avg bid uplift</div>
            <div className="mt-0.5 text-xs font-semibold text-[#1E50A2]">{s.bidUplift}</div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#0B1220]/10 px-6 py-2.5 font-mono text-[10px] text-[#51617A]">
        Illustrative model calibrated to published Optimum mump2p ranges (50–150 ms speedup, 53% tighter spread, +13–16% avg bid).
      </div>
    </div>
  )
}
