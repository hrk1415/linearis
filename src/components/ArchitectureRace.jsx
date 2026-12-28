import { useEffect, useState } from 'react'
import { Play, RotateCcw, Zap } from 'lucide-react'

export function ArchitectureRace({ leadMs = 90, publicMs = 138, venueLabel = 'Hyperliquid · Tokyo' }) {
  const optimumMs = Math.max(12, publicMs - leadMs)
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [raceKey, setRaceKey] = useState(0)

  const maxTime = publicMs + 20

  const startRace = () => {
    setElapsed(0)
    setRaceKey((k) => k + 1)
    setRunning(true)
  }

  useEffect(() => {
    if (!running) return
    const scale = 14
    const start = performance.now()
    let raf

    const tick = (now) => {
      const simMs = (now - start) / scale
      if (simMs >= maxTime) {
        setElapsed(maxTime)
        setRunning(false)
        return
      }
      setElapsed(simMs)
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [running, raceKey, maxTime])

  useEffect(() => {
    const t = setTimeout(startRace, 350)
    return () => clearTimeout(t)
  }, [leadMs, publicMs])

  const optProgress = Math.min(1, elapsed / optimumMs)
  const pubProgress = Math.min(1, elapsed / publicMs)
  const optDone = elapsed >= optimumMs
  const pubDone = elapsed >= publicMs
  const shardsDecoded = Math.min(4, Math.floor(optProgress * 4.4))

  return (
    <div className="cloud-card text-[#0B1220]">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0B1220]/10 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 bg-[#1E50A2]" />
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0B1220]">
              RLNC Multi-Path vs. Public API Race
            </div>
            <div className="text-[11px] text-[#51617A]">
              {venueLabel} · slow-motion telemetry model
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] text-[#51617A]">
            t = <span className="font-semibold text-[#0B1220]">{Math.round(elapsed)} ms</span>
          </span>
          <button
            onClick={startRace}
            className="inline-flex items-center gap-1.5 bg-[#1E50A2] px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#0B1220] transition cursor-pointer"
          >
            {running ? <RotateCcw className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {running ? 'Restart' : 'Replay'}
          </button>
        </div>
      </div>

      {/* SVG Stage */}
      <div className="relative overflow-x-auto bg-gradient-to-br from-[#EAF4FC]/80 via-white/70 to-[#F9E9EE]/65 p-4 sm:p-6 dot-matrix">
        <svg viewBox="0 0 820 210" className="w-full min-w-[600px] h-auto" role="img" aria-label="RLNC multi-path architecture race">
          <defs>
            <linearGradient id="cloudLaneGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1E50A2" />
              <stop offset="55%" stopColor="#895B8A" />
              <stop offset="100%" stopColor="#F09199" />
            </linearGradient>
          </defs>

          {/* Origin */}
          <rect x="16" y="70" width="114" height="68" fill="#FFFFFF" stroke="rgba(11,18,32,0.18)" strokeWidth="1.2" />
          <text x="73" y="99" textAnchor="middle" fill="#0B1220" fontSize="11.5" fontWeight="600">
            Validator /
          </text>
          <text x="73" y="114" textAnchor="middle" fill="#0B1220" fontSize="11.5" fontWeight="600">
            Sequencer
          </text>
          <text x="73" y="129" textAnchor="middle" fill="#66758C" fontSize="8" fontFamily="JetBrains Mono, monospace" letterSpacing="0.08em">
            ORIGIN
          </text>

          {/* Optimum Path */}
          <path d="M130 92 L184 56" stroke="#1E50A2" strokeWidth="1.6" />
          <rect x="184" y="28" width="130" height="56" fill="#1E50A2" />
          <text x="249" y="52" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600">
            Optimum Encoder
          </text>
          <text x="249" y="67" textAnchor="middle" fill="#DCE9FF" fontSize="8" fontFamily="JetBrains Mono, monospace" letterSpacing="0.06em">
            RLNC · CO-LOCATED
          </text>

          {/* 3 Parallel Lanes */}
          <path d="M314 56 C394 12, 540 12, 626 56" fill="none" stroke="url(#cloudLaneGrad)" strokeOpacity="0.55" strokeWidth="1.6" />
          <path d="M314 56 L626 56" fill="none" stroke="url(#cloudLaneGrad)" strokeWidth="2.1" />
          <path d="M314 56 C394 100, 540 100, 626 56" fill="none" stroke="url(#cloudLaneGrad)" strokeOpacity="0.55" strokeWidth="1.6" />

          <text x="470" y="16" textAnchor="middle" fill="#1E50A2" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fontWeight="600" letterSpacing="0.08em">
            ENCODED SHARDS · MULTI-PATH ({shardsDecoded}/4 DECODED)
          </text>

          {[
            { dy: -29, offset: 0, label: 'S1' },
            { dy: 0, offset: -0.05, label: 'S2' },
            { dy: 29, offset: -0.09, label: 'S3' },
          ].map((lane, i) => {
            const p = Math.max(0, Math.min(1, optProgress + lane.offset))
            const x = 324 + p * (614 - 324)
            const y = 56 + lane.dy * (4 * p * (1 - p))
            return (
              <g key={i}>
                <rect x={x - 7} y={y - 7} width="14" height="14" fill="#1E50A2" stroke="#FFFFFF" strokeWidth="1.2" />
                <text x={x} y={y + 2.8} textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                  {lane.label}
                </text>
              </g>
            )
          })}

          {/* Optimum Destination */}
          <rect
            x="626"
            y="24"
            width="176"
            height="64"
            fill={optDone ? '#1E50A2' : '#FFFFFF'}
            stroke="#1E50A2"
            strokeWidth={optDone ? '1.8' : '1.2'}
          />
          <text x="714" y="48" textAnchor="middle" fill={optDone ? '#FFFFFF' : '#0B1220'} fontSize="11.5" fontWeight="600">
            Your Desk · Optimum
          </text>
          <text x="714" y="65" textAnchor="middle" fill={optDone ? '#FADADD' : '#1E50A2'} fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">
            {optDone ? `${optimumMs} ms [FIRST]` : `${Math.round(Math.min(elapsed, optimumMs))} ms`}
          </text>
          <text x="714" y="79" textAnchor="middle" fill={optDone ? '#DCE9FA' : '#66758C'} fontSize="8" fontFamily="JetBrains Mono, monospace" letterSpacing="0.06em">
            {optDone ? `LEAD ${leadMs}MS` : 'DECODING...'}
          </text>

          {/* Public API Path */}
          <path d="M130 116 L184 152" stroke="rgba(11,18,32,0.22)" strokeWidth="1.2" strokeDasharray="3 3" />
          <rect x="184" y="128" width="130" height="52" fill="rgba(255,255,255,0.8)" stroke="rgba(11,18,32,0.16)" strokeWidth="1" />
          <text x="249" y="151" textAnchor="middle" fill="#42546E" fontSize="11" fontWeight="500">
            Public API
          </text>
          <text x="249" y="166" textAnchor="middle" fill="#66758C" fontSize="8" fontFamily="JetBrains Mono, monospace" letterSpacing="0.06em">
            VENUE DEFAULT
          </text>

          <path d="M314 154 L626 154" fill="none" stroke="rgba(11,18,32,0.22)" strokeWidth="1.2" strokeDasharray="5 5" />
          <text x="470" y="144" textAnchor="middle" fill="#66758C" fontSize="8" fontFamily="JetBrains Mono, monospace" letterSpacing="0.08em">
            SINGLE PATH · OPEN INTERNET
          </text>

          <rect x={314 + pubProgress * (626 - 314) - 5} y="149" width="10" height="10" fill="#64748B" />

          {/* Public Destination */}
          <rect x="626" y="122" width="176" height="64" fill="rgba(255,255,255,0.82)" stroke="rgba(11,18,32,0.16)" strokeWidth="1" />
          <text x="714" y="146" textAnchor="middle" fill="#42546E" fontSize="11.5" fontWeight="500">
            Your Desk · Public
          </text>
          <text x="714" y="163" textAnchor="middle" fill="#51617A" fontSize="11" fontFamily="JetBrains Mono, monospace">
            {pubDone ? `${publicMs} ms` : `${Math.round(Math.min(elapsed, publicMs))} ms`}
          </text>
          <text x="714" y="177" textAnchor="middle" fill="#66758C" fontSize="8" fontFamily="JetBrains Mono, monospace" letterSpacing="0.06em">
            {pubDone ? `+${leadMs}MS BEHIND` : 'IN TRANSIT'}
          </text>
        </svg>
      </div>

      {/* Bottom progress bars */}
      <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#0B1220]/10 border-t border-[#0B1220]/10">
        <div className="p-4">
          <div className="flex items-center justify-between font-mono text-[11px] mb-2">
            <span className="flex items-center gap-1.5 font-semibold text-[#0B1220]">
              <Zap className="w-3 h-3 text-[#1E50A2]" />
              Optimum Signal (RLNC)
            </span>
            <span className="font-semibold text-[#1E50A2]">{optDone ? `${optimumMs} ms` : `${Math.round(optProgress * 100)}%`}</span>
          </div>
          <div className="h-1.5 bg-[#0B1220]/10">
            <div className="h-full bg-gradient-to-r from-[#1E50A2] via-[#895B8A] to-[#F09199] transition-all duration-75" style={{ width: `${optProgress * 100}%` }} />
          </div>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between font-mono text-[11px] mb-2">
            <span className="text-[#51617A]">Public API Feed</span>
            <span className="text-[#66758C]">{pubDone ? `${publicMs} ms (+${leadMs}ms)` : `${Math.round(pubProgress * 100)}%`}</span>
          </div>
          <div className="h-1.5 bg-[#0B1220]/10">
            <div className="h-full bg-[#64748B] transition-all duration-75" style={{ width: `${pubProgress * 100}%` }} />
          </div>
        </div>
      </div>
    </div>
  )
}
