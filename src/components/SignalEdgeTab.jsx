import { useEffect, useMemo, useState } from 'react'
import { Activity, DollarSign, ExternalLink, Pause, Play, ShieldAlert, Zap } from 'lucide-react'
import { OPTIMUM_META, SIGNAL_FEEDS } from '../data/optimumData'
import { ArchitectureRace } from './ArchitectureRace'

const HL_PAIRS = ['BTC-PERP', 'ETH-PERP', 'SOL-PERP', 'HYPE-PERP', 'xyz:NVDA (HIP-3)']
const RH_EVENTS = ['SEQ_BLOCK', 'BATCH_TX', 'STATE_ROOT', 'ORDER_COMMIT']

function makeSimulatedTick(feed, region, id) {
  const leadBase = feed.avgLeadMs[region] || 90
  const pubBase = feed.publicLatencyMs[region] || leadBase + 45
  const optimumWins = Math.random() * 100 < feed.winRate
  const jitterOpt = Math.round((Math.random() - 0.5) * 14)
  const jitterPub = Math.round((Math.random() - 0.4) * 24)
  const optMs = Math.max(12, pubBase - leadBase + jitterOpt)
  const pubMs = optimumWins
    ? Math.max(optMs + 10, pubBase + jitterPub)
    : Math.max(10, optMs - Math.round(Math.random() * 8 + 2))

  const symbol =
    feed.venue === 'Hyperliquid'
      ? HL_PAIRS[Math.floor(Math.random() * HL_PAIRS.length)]
      : RH_EVENTS[Math.floor(Math.random() * RH_EVENTS.length)]

  const side = Math.random() > 0.5 ? 'BUY' : 'SELL'
  const size =
    feed.venue === 'Hyperliquid'
      ? `$${(Math.random() * 140 + 4).toFixed(1)}k`
      : `${Math.floor(Math.random() * 18 + 2)} txs`

  return {
    id,
    ts: new Date().toLocaleTimeString('en-US', { hour12: false }),
    symbol,
    side,
    size,
    optMs,
    pubMs,
    delta: pubMs - optMs,
    optimumWins,
  }
}

export function SignalEdgeTab({ onExportStat }) {
  const [selectedFeedId, setSelectedFeedId] = useState(SIGNAL_FEEDS[0].id)
  const feed = useMemo(
    () => SIGNAL_FEEDS.find((f) => f.id === selectedFeedId) || SIGNAL_FEEDS[0],
    [selectedFeedId],
  )
  const [region, setRegion] = useState(feed.regions[0])
  const [streaming, setStreaming] = useState(true)
  const [ticks, setTicks] = useState([])

  const [monthlyVolumeM, setMonthlyVolumeM] = useState(25)
  const [edgeBps, setEdgeBps] = useState(0.4)
  const [billingWeeks, setBillingWeeks] = useState(4)

  useEffect(() => {
    if (!feed.regions.includes(region)) {
      setRegion(feed.regions[0])
    }
    setTicks(Array.from({ length: 7 }, (_, i) => makeSimulatedTick(feed, feed.regions[0], i + 1)))
  }, [feed.id])

  useEffect(() => {
    setTicks(Array.from({ length: 7 }, (_, i) => makeSimulatedTick(feed, region, Date.now() + i)))
  }, [region])

  useEffect(() => {
    if (!streaming) return
    const interval = setInterval(() => {
      setTicks((prev) => [makeSimulatedTick(feed, region, Date.now()), ...prev].slice(0, 8))
    }, 1350)
    return () => clearInterval(interval)
  }, [streaming, feed, region])

  const liveAvgDelta = useMemo(() => {
    if (!ticks.length) return feed.avgLeadMs[region] || 0
    return Math.round(ticks.reduce((sum, t) => sum + t.delta, 0) / ticks.length)
  }, [ticks, feed, region])

  const monthlyCost = Math.round(feed.weeklyPrice * (52 / 12))
  const estimatedMonthlyEdgeUsd = Math.round(monthlyVolumeM * 1_000_000 * (edgeBps / 10_000))
  const netMonthlyRoiUsd = estimatedMonthlyEdgeUsd - monthlyCost
  const breakEvenVolumeM = (monthlyCost / ((edgeBps / 10_000) * 1_000_000)).toFixed(1)
  const periodCost = feed.weeklyPrice * billingWeeks
  const lockSavings3Mo = Math.round(monthlyCost * 3 * 0.15)

  const leadMs = feed.avgLeadMs[region] || 90
  const publicMs = feed.publicLatencyMs[region] || leadMs + 45

  return (
    <div className="space-y-8 text-[#0B1220]">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#0B1220]/10 pb-6">
        <div>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E50A2] flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-[#1E50A2]" />
            Optimum Signal · Edge Studio
          </div>
          <h1 className="mt-2 font-[var(--font-display)] text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#0B1220]">
            Latency comparator &amp; desk break-even.
          </h1>
        </div>
        <a
          href={OPTIMUM_META.tradersDocsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 border border-[#0B1220]/15 bg-white/70 px-3.5 py-2 font-mono text-xs text-[#0B1220] hover:bg-white transition"
        >
          Traders Docs <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Feed Selector */}
      <div className="grid gap-px bg-[#0B1220]/10 md:grid-cols-3 border border-[#0B1220]/10">
        {SIGNAL_FEEDS.map((f) => {
          const active = f.id === feed.id
          return (
            <button
              key={f.id}
              onClick={() => setSelectedFeedId(f.id)}
              className={`p-6 text-left transition cursor-pointer ${
                active ? 'bg-[#1E50A2] text-white' : 'bg-white/75 text-[#0B1220] hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className={active ? 'text-white/80' : 'text-[#51617A]'}>{f.venue.toUpperCase()}</span>
                <span className={`px-1.5 py-0.5 ${active ? 'bg-white/20 text-white' : 'bg-[#1E50A2]/10 text-[#1E50A2]'}`}>
                  {f.tag}
                </span>
              </div>
              <div className="mt-3 font-[var(--font-display)] text-lg font-semibold">
                {f.name}
              </div>
              <p className={`mt-1 text-xs ${active ? 'text-white/80' : 'text-[#42546E]'}`}>{f.protocol}</p>
              <div className={`mt-5 pt-4 border-t flex items-baseline justify-between font-mono ${active ? 'border-white/20' : 'border-[#0B1220]/10'}`}>
                <div>
                  <span className="text-2xl font-semibold">${f.weeklyPrice}</span>
                  <span className={`text-xs ${active ? 'text-white/75' : 'text-[#66758C]'}`}>/wk</span>
                </div>
                <span className={`text-xs font-semibold ${active ? 'text-[#FADADD]' : 'text-[#1E50A2]'}`}>{f.winRate}% faster</span>
              </div>
            </button>
          )
        })}
      </div>

      {/* Region Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 cloud-card px-5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#51617A] mr-2">Region</span>
          {feed.regions.map((r) => (
            <button
              key={r}
              onClick={() => setRegion(r)}
              className={`px-3 py-1 font-mono text-xs transition cursor-pointer ${
                region === r
                  ? 'bg-[#1E50A2] text-white'
                  : 'border border-[#0B1220]/12 bg-white/70 text-[#42546E] hover:text-[#0B1220]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <div className="font-mono text-xs text-[#42546E]">
          Published benchmark: <span className="text-[#0B1220] font-semibold">{leadMs} ms avg lead</span>
        </div>
      </div>

      <ArchitectureRace leadMs={leadMs} publicMs={publicMs} venueLabel={`${feed.venue} · ${region}`} />

      {/* Tape + Break-Even */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="term-card lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0B1220]/10 px-5 py-3.5">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#0B1220]">
                <Activity className="w-3.5 h-3.5 text-[#1E50A2]" />
                LIVE COMPARISON TAPE
              </div>
              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#6D3154]">
                <ShieldAlert className="w-3 h-3 shrink-0" />
                Simulated from published Dec 2026 benchmarks ({feed.winRate}% win rate)
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="border border-[#1E50A2]/25 bg-[#1E50A2]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#1E50A2]">
                AVG Δ {liveAvgDelta > 0 ? `+${liveAvgDelta}` : liveAvgDelta}ms
              </span>
              <button
                onClick={() => setStreaming((s) => !s)}
                className="inline-flex items-center gap-1 border border-[#0B1220]/15 bg-white/75 px-3 py-1 font-mono text-[11px] text-[#0B1220] hover:bg-white cursor-pointer"
              >
                {streaming ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {streaming ? 'PAUSE' : 'RESUME'}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto p-5">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#0B1220]/12 font-mono text-[10px] uppercase tracking-wider text-[#66758C]">
                  <th className="pb-2.5 pr-3">Time</th>
                  <th className="pb-2.5 pr-3">Market / Event</th>
                  <th className="pb-2.5 pr-3">Size</th>
                  <th className="pb-2.5 pr-3 text-right">Optimum</th>
                  <th className="pb-2.5 pr-3 text-right">Public</th>
                  <th className="pb-2.5 text-right">Edge (Δ)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0B1220]/[0.07] font-mono">
                {ticks.map((t) => (
                  <tr key={t.id} className="hover:bg-white/55">
                    <td className="py-2.5 pr-3 text-[#66758C]">{t.ts}</td>
                    <td className="py-2.5 pr-3 font-sans font-semibold text-[#0B1220]">
                      {t.symbol}{' '}
                      {feed.venue === 'Hyperliquid' && (
                        <span
                          className={`ml-1.5 px-1.5 py-0.5 font-mono text-[9px] font-semibold ${
                            t.side === 'BUY' ? 'bg-[#1E50A2]/15 text-[#1E50A2]' : 'bg-[#F09199]/35 text-[#6D3154]'
                          }`}
                        >
                          {t.side}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 text-[#42546E]">{t.size}</td>
                    <td className="py-2.5 pr-3 text-right font-semibold text-[#1E50A2]">{t.optMs}ms</td>
                    <td className="py-2.5 pr-3 text-right text-[#66758C]">{t.pubMs}ms</td>
                    <td className="py-2.5 text-right">
                      <span
                        className={`px-1.5 py-0.5 font-semibold ${
                          t.optimumWins ? 'bg-[#1E50A2]/12 text-[#1E50A2]' : 'bg-[#F09199]/35 text-[#6D3154]'
                        }`}
                      >
                        {t.delta > 0 ? `-${t.delta}ms` : `+${Math.abs(t.delta)}ms`}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Break-Even */}
        <div className="term-card lg:col-span-5 flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#0B1220]">
              <DollarSign className="w-3.5 h-3.5 text-[#1E50A2]" />
              DESK BREAK-EVEN &amp; ALPHA LOCK
            </div>
            <p className="mt-1.5 text-xs text-[#42546E]">
              Volume needed to cover {feed.shortName} (${feed.weeklyPrice}/week).
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <div className="flex justify-between font-mono text-xs mb-2">
                  <span className="text-[#42546E]">Monthly Volume</span>
                  <span className="font-semibold text-[#0B1220]">${monthlyVolumeM}M</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="250"
                  value={monthlyVolumeM}
                  onChange={(e) => setMonthlyVolumeM(Number(e.target.value))}
                  className="opt-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs mb-2">
                  <span className="text-[#42546E]">Captured Edge</span>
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
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="font-mono text-[#42546E]">Billing Window</span>
                <div className="flex gap-px bg-[#0B1220]/10 border border-[#0B1220]/10">
                  {[1, 4, 12].map((w) => (
                    <button
                      key={w}
                      onClick={() => setBillingWeeks(w)}
                      className={`px-3 py-1 font-mono text-[11px] cursor-pointer transition ${
                        billingWeeks === w ? 'bg-[#1E50A2] text-white' : 'bg-white/75 text-[#42546E] hover:text-[#0B1220]'
                      }`}
                    >
                      {w}w
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-px bg-[#0B1220]/10 border border-[#0B1220]/10 font-mono">
              <div className="bg-white/75 p-4">
                <div className="text-[10px] uppercase text-[#66758C]">Feed Cost ({billingWeeks}w)</div>
                <div className="mt-1 text-xl font-semibold text-[#0B1220]">${periodCost.toLocaleString()}</div>
              </div>
              <div className="bg-white/75 p-4">
                <div className="text-[10px] uppercase text-[#66758C]">Break-Even / mo</div>
                <div className="mt-1 text-xl font-semibold text-[#1E50A2]">${breakEvenVolumeM}M</div>
              </div>
              <div className="col-span-2 bg-[#1E50A2] p-4 flex items-center justify-between text-white">
                <div>
                  <div className="text-[10px] uppercase text-white/75">Est. Net Monthly Edge</div>
                  <div className={`mt-1 text-2xl font-semibold ${netMonthlyRoiUsd >= 0 ? 'text-white' : 'text-[#FADADD]'}`}>
                    {netMonthlyRoiUsd >= 0 ? '+' : '-'}${Math.abs(netMonthlyRoiUsd).toLocaleString()}/mo
                  </div>
                </div>
                <div className="text-right text-[10px] text-white/80">
                  Alpha Lock Est.<br />
                  <span className="text-[#FADADD] font-semibold">~${lockSavings3Mo}/3mo</span>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => onExportStat?.(`${leadMs}ms Signal Edge · ${feed.venue}`)}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-[#0B1220] py-3 text-xs font-semibold text-white hover:bg-[#1E50A2] transition cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            Export Stat to Contributor Pass
          </button>
        </div>
      </div>
    </div>
  )
}
