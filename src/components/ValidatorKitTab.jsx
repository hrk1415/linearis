import { useEffect, useMemo, useState } from 'react'
import { Check, CheckSquare, Copy, ExternalLink, Server, Shield, Square, Terminal, Zap } from 'lucide-react'
import { CONSENSUS_CLIENTS, OPTIMUM_META, SETUP_CHECKLIST } from '../data/optimumData'

const STORAGE_KEY = 'optimum-studio-checklist-v1'

export function ValidatorKitTab({ onExportStat }) {
  const [validators, setValidators] = useState(10)
  const [ethPrice, setEthPrice] = useState(3200)
  const [baseApr, setBaseApr] = useState(3.4)
  const [bidSharePct, setBidSharePct] = useState(28)
  const [upliftPct, setUpliftPct] = useState(14.5)

  const [clientId, setClientId] = useState('lighthouse')
  const [region, setRegion] = useState('us-east')
  const [metricsLabel, setMetricsLabel] = useState('my-eth-validator')
  const [copied, setCopied] = useState(false)

  const [checked, setChecked] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : { 'no-keys': true }
    } catch {
      return { 'no-keys': true }
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checked))
    } catch {
      // ignore
    }
  }, [checked])

  const selectedClient = useMemo(
    () => CONSENSUS_CLIENTS.find((c) => c.id === clientId) || CONSENSUS_CLIENTS[0],
    [clientId],
  )

  const totalEth = validators * 32
  const tvbUsd = totalEth * ethPrice
  const baseAnnualEth = totalEth * (baseApr / 100)
  const bidComponentEth = baseAnnualEth * (bidSharePct / 100)
  const upliftEth = bidComponentEth * (upliftPct / 100)
  const headVoteGainEth = baseAnnualEth * 0.0035
  const totalGainEth = upliftEth + headVoteGainEth
  const totalGainUsd = totalGainEth * ethPrice
  const boostedApr = baseApr + (totalGainEth / totalEth) * 100

  const endpoint = `http://127.0.0.1:${selectedClient.defaultPort}`
  const cliCommand = selectedClient.command(endpoint, region, metricsLabel || 'validator-node')

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText(cliCommand)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore
    }
  }

  const toggleCheck = (id) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }))
  const completedCount = SETUP_CHECKLIST.filter((s) => checked[s.id]).length
  const progressPct = Math.round((completedCount / SETUP_CHECKLIST.length) * 100)

  return (
    <div className="space-y-8 text-[#0B1220]">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#0B1220]/10 pb-6">
        <div>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E50A2] flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-[#1E50A2]" />
            mump2p · Validator &amp; Flexnode Toolkit
          </div>
          <h1 className="mt-2 font-[var(--font-display)] text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#0B1220]">
            Yield uplift &amp; sidecar setup kit.
          </h1>
        </div>
        <a
          href={OPTIMUM_META.docsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 border border-[#0B1220]/15 bg-white/70 px-3.5 py-2 font-mono text-xs text-[#0B1220] hover:bg-white transition"
        >
          Official Docs <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Calculator + Results */}
      <div className="grid gap-px bg-[#0B1220]/10 border border-[#0B1220]/10 lg:grid-cols-12">
        <div className="bg-white/75 backdrop-blur-xl p-6 sm:p-8 lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#0B1220]">
              Validator Boost Estimator
            </h2>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E50A2] border border-[#1E50A2]/25 bg-[#1E50A2]/8 px-2 py-0.5">
              Free · Zero Custody
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <div className="flex justify-between font-mono text-xs mb-2">
                <span className="text-[#42546E]">Validators (32 ETH)</span>
                <span className="font-semibold text-[#0B1220]">{validators} ({totalEth.toLocaleString()} ETH)</span>
              </div>
              <input type="range" min="1" max="500" value={validators} onChange={(e) => setValidators(Number(e.target.value))} className="opt-slider w-full" />
            </div>
            <div>
              <div className="flex justify-between font-mono text-xs mb-2">
                <span className="text-[#42546E]">ETH Price (USD)</span>
                <span className="font-semibold text-[#0B1220]">${ethPrice.toLocaleString()}</span>
              </div>
              <input type="range" min="1500" max="6000" step="100" value={ethPrice} onChange={(e) => setEthPrice(Number(e.target.value))} className="opt-slider w-full" />
            </div>
            <div>
              <div className="flex justify-between font-mono text-xs mb-2">
                <span className="text-[#42546E]">Baseline Staking APR</span>
                <span className="font-semibold text-[#0B1220]">{baseApr.toFixed(1)}%</span>
              </div>
              <input type="range" min="2.0" max="6.0" step="0.1" value={baseApr} onChange={(e) => setBaseApr(Number(e.target.value))} className="opt-slider w-full" />
            </div>
            <div>
              <div className="flex justify-between font-mono text-xs mb-2">
                <span className="text-[#42546E]">MEV / Bid Share</span>
                <span className="font-semibold text-[#0B1220]">{bidSharePct}%</span>
              </div>
              <input type="range" min="10" max="55" value={bidSharePct} onChange={(e) => setBidSharePct(Number(e.target.value))} className="opt-slider w-full" />
            </div>
          </div>

          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#66758C] mb-2.5">
              Published Bid Uplift Scenario
            </div>
            <div className="grid grid-cols-3 gap-px bg-[#0B1220]/10 border border-[#0B1220]/10">
              {[
                { label: 'Conservative', val: 13 },
                { label: 'Midpoint', val: 14.5 },
                { label: 'High Band', val: 16 },
              ].map((s) => (
                <button
                  key={s.val}
                  onClick={() => setUpliftPct(s.val)}
                  className={`py-3 text-center transition cursor-pointer ${
                    upliftPct === s.val ? 'bg-[#1E50A2] text-white' : 'bg-white/80 text-[#42546E] hover:text-[#0B1220]'
                  }`}
                >
                  <div className="font-mono text-sm font-semibold">+{s.val}%</div>
                  <div className="text-[10px] opacity-80">{s.label}</div>
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-[#51617A]">
            Models published mump2p ranges (+13–16% avg bid value, 98.8–99.1% vs ~98.6% head-vote accuracy). Actual payouts depend on relays and network conditions.
          </p>
        </div>

        <div className="bg-[#1E50A2] text-white p-6 sm:p-8 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/75">
              Projected Annual Uplift
            </div>
            <div className="mt-3 font-[var(--font-display)] text-5xl font-semibold tracking-[-0.04em] text-white">
              +{totalGainEth.toFixed(3)} <span className="text-2xl text-white/75">ETH</span>
            </div>
            <div className="mt-1 font-mono text-sm text-[#FADADD]">
              ≈ +${Math.round(totalGainUsd).toLocaleString()} / year
            </div>

            <div className="mt-8 grid grid-cols-2 gap-px bg-white/15 border border-white/15 font-mono">
              <div className="bg-[#173F82] p-4">
                <div className="text-[10px] uppercase text-white/70">Your TVB</div>
                <div className="mt-1 text-base font-semibold text-white">${(tvbUsd / 1_000_000).toFixed(2)}M</div>
              </div>
              <div className="bg-[#173F82] p-4">
                <div className="text-[10px] uppercase text-white/70">Boosted APR</div>
                <div className="mt-1 text-base font-semibold text-[#FADADD]">{boostedApr.toFixed(2)}%</div>
              </div>
              <div className="bg-[#173F82] p-4">
                <div className="text-[10px] uppercase text-white/70">Head-Vote</div>
                <div className="mt-1 text-base font-semibold text-white">98.8–99.1%</div>
              </div>
              <div className="bg-[#173F82] p-4">
                <div className="text-[10px] uppercase text-white/70">Slot Gain</div>
                <div className="mt-1 text-base font-semibold text-[#FADADD]">50–150ms</div>
              </div>
            </div>
          </div>

          <button
            onClick={() => onExportStat?.(`+${totalGainEth.toFixed(2)} ETH/yr est. · ${validators} Validators`)}
            className="mt-8 w-full inline-flex items-center justify-center gap-2 bg-[#0B1220] py-3 text-xs font-semibold text-white hover:bg-white hover:text-[#0B1220] transition cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            Export Stat to Contributor Pass
          </button>
        </div>
      </div>

      {/* CLI Generator + Checklist */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="term-card lg:col-span-7 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#0B1220]">
              <Terminal className="w-3.5 h-3.5 text-[#1E50A2]" />
              SIDECAR REFERENCE CONFIG
            </div>
            <span className="font-mono text-[10px] font-semibold text-[#895B8A]">
              TEMPLATE · VERIFY IMAGE ON CONSOLE
            </span>
          </div>

          <div className="flex flex-wrap gap-px bg-[#0B1220]/10 border border-[#0B1220]/10 w-fit">
            {CONSENSUS_CLIENTS.map((c) => (
              <button
                key={c.id}
                onClick={() => setClientId(c.id)}
                className={`px-3.5 py-2 font-mono text-xs transition cursor-pointer ${
                  clientId === c.id ? 'bg-[#1E50A2] text-white' : 'bg-white/80 text-[#42546E] hover:text-[#0B1220]'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#51617A] mb-1.5">Region</label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full border border-[#0B1220]/15 bg-white/80 px-3 py-2 font-mono text-xs text-[#0B1220] outline-none focus:border-[#1E50A2]"
              >
                <option value="us-east">US East (Virginia / Ohio)</option>
                <option value="eu-west">Europe (London / Frankfurt)</option>
                <option value="ap-northeast">Asia Pacific (Tokyo)</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#51617A] mb-1.5">Metrics Label</label>
              <input
                type="text"
                value={metricsLabel}
                onChange={(e) => setMetricsLabel(e.target.value)}
                placeholder="my-validator-01"
                className="w-full border border-[#0B1220]/15 bg-white/80 px-3 py-2 font-mono text-xs text-[#0B1220] outline-none focus:border-[#1E50A2]"
              />
            </div>
          </div>

          <div className="border border-[#0B1220]/15 bg-white/70">
            <div className="flex items-center justify-between border-b border-[#0B1220]/10 px-4 py-2 font-mono text-[11px] text-[#42546E]">
              <div className="flex items-center gap-2 truncate">
                <Server className="w-3.5 h-3.5 text-[#1E50A2] shrink-0" />
                <span className="truncate">{selectedClient.flagHint}</span>
              </div>
              <button
                onClick={copyCommand}
                className="inline-flex items-center gap-1 border border-[#0B1220]/15 bg-white/80 px-2.5 py-1 text-[10px] font-semibold text-[#0B1220] hover:bg-white cursor-pointer shrink-0 ml-2"
              >
                {copied ? <Check className="w-3 h-3 text-[#1E50A2]" /> : <Copy className="w-3 h-3" />}
                {copied ? 'COPIED' : 'COPY'}
              </button>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[11.5px] leading-relaxed text-[#0B1220]">
              {cliCommand}
            </pre>
          </div>
        </div>

        <div className="term-card lg:col-span-5 p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#0B1220]">
              <Shield className="w-3.5 h-3.5 text-[#1E50A2]" />
              DEPLOYMENT CHECKLIST
            </div>
            <span className="font-mono text-xs font-semibold text-[#1E50A2]">
              {completedCount}/{SETUP_CHECKLIST.length}
            </span>
          </div>

          <div className="h-1.5 bg-[#0B1220]/10 mb-5">
            <div className="h-full bg-[#1E50A2] transition-all duration-300" style={{ width: `${progressPct}%` }} />
          </div>

          <div className="divide-y divide-[#0B1220]/10 border-t border-[#0B1220]/10">
            {SETUP_CHECKLIST.map((item) => {
              const done = Boolean(checked[item.id])
              return (
                <button
                  key={item.id}
                  onClick={() => toggleCheck(item.id)}
                  className="w-full flex items-start gap-3 py-3.5 text-left hover:bg-white/50 transition cursor-pointer"
                >
                  {done ? (
                    <CheckSquare className="w-4 h-4 shrink-0 text-[#1E50A2] mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 shrink-0 text-[#66758C] mt-0.5" />
                  )}
                  <div>
                    <div className={`text-xs font-semibold ${done ? 'text-[#0B1220]' : 'text-[#42546E]'}`}>
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#51617A] leading-snug">
                      {item.detail}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
