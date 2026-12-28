import { useEffect, useState } from 'react'

const SAMPLE_FRAMES = {
  hl: [
    { px: '94,218.5', sz: '1.42', pair: 'BTC-PERP', lead: 94, pub: 141, seq: 8149201 },
    { px: '3,312.4', sz: '18.5', pair: 'ETH-PERP', lead: 103, pub: 149, seq: 8149202 },
    { px: '28.41', sz: '420', pair: 'HYPE-PERP', lead: 89, pub: 136, seq: 8149203 },
    { px: '138.90', sz: '65.0', pair: 'xyz:NVDA', lead: 108, pub: 162, seq: 8149204 },
    { px: '196.72', sz: '31.2', pair: 'SOL-PERP', lead: 92, pub: 139, seq: 8149205 },
  ],
  rh: [
    { block: 21480912, txs: 14, lead: 37, pub: 74, region: 'tyo-1' },
    { block: 21480913, txs: 9, lead: 29, pub: 64, region: 'tyo-1' },
    { block: 21480914, txs: 21, lead: 35, pub: 71, region: 'lon-1' },
    { block: 21480915, txs: 11, lead: 21, pub: 48, region: 'iad-1' },
    { block: 21480916, txs: 17, lead: 33, pub: 69, region: 'tyo-1' },
  ],
}

export function HeroStreamPreview() {
  const [feed, setFeed] = useState('hl')
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setIdx((i) => (i + 1) % 5)
    }, 1600)
    return () => clearInterval(id)
  }, [])

  const frame = SAMPLE_FRAMES[feed][idx]

  return (
    <div className="w-full max-w-[420px] border border-white/15 bg-[#06080D]/88 backdrop-blur-md text-left">
      <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 font-mono text-[10px]">
        <div className="flex items-center gap-2 text-zinc-400">
          <span className="h-1.5 w-1.5 bg-[#0057FF] pulse-soft" />
          <span>{feed === 'hl' ? 'wss://signal/hl · binary' : 'wss://signal/rh · json'}</span>
        </div>
        <div className="flex gap-px bg-white/10 border border-white/10">
          {[
            { id: 'hl', label: 'HL' },
            { id: 'rh', label: 'RH' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setFeed(t.id)
                setIdx(0)
              }}
              className={`px-2 py-0.5 text-[9px] font-semibold cursor-pointer transition ${
                feed === t.id ? 'bg-[#0057FF] text-white' : 'bg-[#06080D] text-zinc-500 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <pre className="px-4 py-3.5 font-mono text-[11px] leading-[1.65] text-zinc-300 overflow-x-auto">
        {feed === 'hl' ? (
          <>
            <span className="text-zinc-500">{'{'}</span>
            {'\n'}
            {'  '}<span className="text-zinc-500">"seq":</span> <span className="text-white">{frame.seq}</span>,
            {'\n'}
            {'  '}<span className="text-zinc-500">"market":</span> <span className="text-[#93C5FD]">"{frame.pair}"</span>,
            {'\n'}
            {'  '}<span className="text-zinc-500">"px":</span> <span className="text-white">{frame.px}</span>, <span className="text-zinc-500">"sz":</span> <span className="text-white">{frame.sz}</span>,
            {'\n'}
            {'  '}<span className="text-zinc-500">"lead_ms":</span> <span className="text-[#60A5FA] font-semibold">-{frame.lead}</span> <span className="text-zinc-600">// vs {frame.pub}ms public</span>
            {'\n'}
            <span className="text-zinc-500">{'}'}</span>
          </>
        ) : (
          <>
            <span className="text-zinc-500">{'{'}</span>
            {'\n'}
            {'  '}<span className="text-zinc-500">"sequencer_block":</span> <span className="text-white">{frame.block}</span>,
            {'\n'}
            {'  '}<span className="text-zinc-500">"tx_count":</span> <span className="text-white">{frame.txs}</span>, <span className="text-zinc-500">"pop":</span> <span className="text-[#93C5FD]">"{frame.region}"</span>,
            {'\n'}
            {'  '}<span className="text-zinc-500">"delta_ms":</span> <span className="text-[#60A5FA] font-semibold">-{frame.lead}</span> <span className="text-zinc-600">// vs {frame.pub}ms public</span>
            {'\n'}
            <span className="text-zinc-500">{'}'}</span>
          </>
        )}
      </pre>

      <div className="flex items-center justify-between border-t border-white/10 px-3.5 py-1.5 font-mono text-[9.5px] text-zinc-500">
        <span>Sample frame (simulated)</span>
        <span className="text-[#60A5FA]">
          {feed === 'hl' ? '99.86% first' : '98.8% first'}
        </span>
      </div>
    </div>
  )
}
