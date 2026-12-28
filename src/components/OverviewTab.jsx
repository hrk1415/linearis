import { useState } from 'react'
import { ArrowRight, ExternalLink, Terminal } from 'lucide-react'
import { OPTIMUM_META, SIGNAL_FEEDS } from '../data/optimumData'
import { SlotTimeline } from './SlotTimeline'
import { ArchitectureRace } from './ArchitectureRace'
import { CodeQuickstart } from './CodeQuickstart'

export function OverviewTab({ onNavigate }) {
  const [feedId, setFeedId] = useState(SIGNAL_FEEDS[0].id)
  const [volumeM, setVolumeM] = useState(30)
  const [edgeBps, setEdgeBps] = useState(0.4)

  const [validators, setValidators] = useState(16)
  const [ethPrice, setEthPrice] = useState(3200)
  const [upliftPct, setUpliftPct] = useState(14.5)

  const feed = SIGNAL_FEEDS.find((f) => f.id === feedId) || SIGNAL_FEEDS[0]
  const monthlyFeedCost = Math.round(feed.weeklyPrice * (52 / 12))
  const monthlyEdgeUsd = Math.round(volumeM * 1_000_000 * (edgeBps / 10_000))
  const netMonthlyUsd = monthlyEdgeUsd - monthlyFeedCost
  const breakEvenM = (monthlyFeedCost / ((edgeBps / 10_000) * 1_000_000)).toFixed(1)

  const totalEth = validators * 32
  const baseAnnualEth = totalEth * 0.034
  const upliftEth = baseAnnualEth * 0.28 * (upliftPct / 100) + baseAnnualEth * 0.0035
  const upliftUsd = Math.round(upliftEth * ethPrice)
  const boostedApr = 3.4 + (upliftEth / totalEth) * 100

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 sm:py-10 space-y-10">
      {/* Compact Utility Title Strip */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-[#0B1220]/10 pb-6">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#0B1220]">
            Linearis · Optimum RLNC Workbench
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#42546E]">
            Interactive tools built alongside Optimum&rsquo;s public docs: estimate Signal feed break-even,
            model mump2p validator uplift, and visualize 12s slot propagation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-[#51617A] shrink-0">
          <span>Benchmarks: Dec 2026</span>
          <span className="text-[#0B1220]/20">|</span>
          <span>No wallet required</span>
          <a
            href={OPTIMUM_META.hubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#1E50A2] hover:text-[#0B1220] transition"
          >
            Live Hub <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </section>

      {/* ABOVE THE FOLD: Dual Live Calculators */}
      <section className="grid gap-5 lg:grid-cols-2">
        {/* Tool 1: Signal Break-Even Calculator */}
        <div className="cloud-card p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#0B1220]/10">
              <div>
                <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#0B1220]">
                  Signal Feed Break-Even
                </h2>
                <p className="text-xs text-[#51617A]">Hyperliquid &amp; Robinhood Chain early access pricing</p>
              </div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E50A2] border border-[#1E50A2]/25 bg-[#1E50A2]/8 px-2 py-0.5">
                Tool 01
              </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-px bg-[#0B1220]/10 border border-[#0B1220]/10">
              {SIGNAL_FEEDS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFeedId(f.id)}
                  className={`px-2 py-2.5 text-center transition cursor-pointer ${
                    feedId === f.id
                      ? 'bg-[#1E50A2] text-white'
                      : 'bg-white/75 text-[#42546E] hover:bg-white hover:text-[#0B1220]'
                  }`}
                >
                  <div className="text-[10px] font-medium truncate">{f.shortName}</div>
                  <div className="font-mono text-xs font-semibold">${f.weeklyPrice}/wk</div>
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <div className="flex justify-between font-mono text-xs mb-2">
                  <span className="text-[#42546E]">Monthly Trading Volume</span>
                  <span className="font-semibold text-[#0B1220]">${volumeM}M</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="250"
                  value={volumeM}
                  onChange={(e) => setVolumeM(Number(e.target.value))}
                  className="opt-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs mb-2">
                  <span className="text-[#42546E]">Captured Latency Edge</span>
                  <span className="font-semibold text-[#1E50A2]">{edgeBps.toFixed(2)} bps</span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="2.5"
                  step="0.05"
                  value={edgeBps}
                  onChange={(e) => setEdgeBps(Number(e.target.value))}
                  className="opt-slider w-full"
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-px bg-[#0B1220]/10 border border-[#0B1220]/10 font-mono">
              <div className="bg-white/70 p-3.5">
                <div className="text-[10px] text-[#66758C]">Cost / mo</div>
                <div className="mt-1 text-base font-semibold text-[#0B1220]">${monthlyFeedCost.toLocaleString()}</div>
              </div>
              <div className="bg-white/70 p-3.5">
                <div className="text-[10px] text-[#66758C]">Break-Even</div>
                <div className="mt-1 text-base font-semibold text-[#1E50A2]">${breakEvenM}M</div>
              </div>
              <div className="bg-[#1E50A2] p-3.5 text-white">
                <div className="text-[10px] text-white/75">Net Edge</div>
                <div className={`mt-1 text-base font-semibold ${netMonthlyUsd >= 0 ? 'text-white' : 'text-[#FADADD]'}`}>
                  {netMonthlyUsd >= 0 ? '+' : '-'}${Math.abs(netMonthlyUsd).toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#0B1220]/10 flex items-center justify-between text-xs">
            <span className="font-mono text-[11px] text-[#51617A]">
              {feed.winRate}% faster · $1 / 24h trial
            </span>
            <button
              onClick={() => onNavigate('signal')}
              className="inline-flex items-center gap-1.5 font-semibold text-[#1E50A2] hover:text-[#0B1220] transition cursor-pointer"
            >
              Open full tape <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Tool 2: Validator mump2p Uplift Estimator */}
        <div className="cloud-card p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#0B1220]/10">
              <div>
                <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#0B1220]">
                  mump2p Validator Uplift
                </h2>
                <p className="text-xs text-[#51617A]">Free Ethereum mainnet sidecar (zero key custody)</p>
              </div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#895B8A] border border-[#895B8A]/30 bg-[#895B8A]/10 px-2 py-0.5">
                Tool 02
              </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-px bg-[#0B1220]/10 border border-[#0B1220]/10">
              {[
                { label: 'Conservative', val: 13 },
                { label: 'Midpoint', val: 14.5 },
                { label: 'High Band', val: 16 },
              ].map((s) => (
                <button
                  key={s.val}
                  onClick={() => setUpliftPct(s.val)}
                  className={`px-2 py-2.5 text-center transition cursor-pointer ${
                    upliftPct === s.val
                      ? 'bg-[#1E50A2] text-white'
                      : 'bg-white/75 text-[#42546E] hover:bg-white hover:text-[#0B1220]'
                  }`}
                >
                  <div className="text-[10px] font-medium">{s.label}</div>
                  <div className="font-mono text-xs font-semibold">+{s.val}% bid</div>
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <div className="flex justify-between font-mono text-xs mb-2">
                  <span className="text-[#42546E]">Validators (32 ETH each)</span>
                  <span className="font-semibold text-[#0B1220]">{validators} ({totalEth.toLocaleString()} ETH)</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="500"
                  value={validators}
                  onChange={(e) => setValidators(Number(e.target.value))}
                  className="opt-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs mb-2">
                  <span className="text-[#42546E]">ETH Price (USD)</span>
                  <span className="font-semibold text-[#0B1220]">${ethPrice.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="1500"
                  max="6000"
                  step="100"
                  value={ethPrice}
                  onChange={(e) => setEthPrice(Number(e.target.value))}
                  className="opt-slider w-full"
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-px bg-[#0B1220]/10 border border-[#0B1220]/10 font-mono">
              <div className="bg-white/70 p-3.5">
                <div className="text-[10px] text-[#66758C]">Boosted APR</div>
                <div className="mt-1 text-base font-semibold text-[#0B1220]">{boostedApr.toFixed(2)}%</div>
              </div>
              <div className="bg-white/70 p-3.5">
                <div className="text-[10px] text-[#66758C]">ETH / Year</div>
                <div className="mt-1 text-base font-semibold text-[#1E50A2]">+{upliftEth.toFixed(2)}</div>
              </div>
              <div className="bg-[#1E50A2] p-3.5 text-white">
                <div className="text-[10px] text-white/75">USD / Year</div>
                <div className="mt-1 text-base font-semibold text-white">+${upliftUsd.toLocaleString()}</div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#0B1220]/10 flex items-center justify-between text-xs">
            <span className="font-mono text-[11px] text-[#51617A]">
              50–150ms slot speedup · 98.8–99.1% head-vote
            </span>
            <button
              onClick={() => onNavigate('validator')}
              className="inline-flex items-center gap-1.5 font-semibold text-[#1E50A2] hover:text-[#0B1220] transition cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5" /> Sidecar CLI kit
            </button>
          </div>
        </div>
      </section>

      {/* Interactive 12-Second Ethereum Slot Propagation Visualizer */}
      <section>
        <SlotTimeline />
      </section>

      {/* RLNC Race + Code Quickstart */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ArchitectureRace />
        </div>
        <div className="lg:col-span-5 flex flex-col gap-6">
          <CodeQuickstart />
          <div className="cloud-card p-5 flex flex-col justify-between flex-1">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E50A2]">
                About this tool
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#42546E]">
                Built by{' '}
                <a
                  href={OPTIMUM_META.builderXUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono font-semibold text-[#0B1220] hover:text-[#1E50A2] hover:underline"
                >
                  {OPTIMUM_META.builderHandle}
                </a>{' '}
                for the @get_optimum community. Everything here fills gaps not on getoptimum.xyz: calculators,
                visual propagation models, sidecar config templates, and shareable contributor cards.
                Simulated streams are labeled inline; no native token or airdrop is implied.
              </p>
            </div>
            <button
              onClick={() => onNavigate('card')}
              className="mt-4 w-full bg-[#0B1220] py-2.5 text-xs font-semibold text-white hover:bg-[#1E50A2] transition cursor-pointer"
            >
              Generate Contributor Pass PNG
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
