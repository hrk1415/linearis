import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

const SNIPPETS = [
  {
    id: 'go',
    label: 'Signal · Go Client',
    filename: 'stream_hl.go',
    code: `// Connect to Optimum Signal compact binary stream (example)
conn, _, err := websocket.DefaultDialer.Dial(
    "wss://signal.getoptimum.xyz/v1/hyperliquid?region=tokyo",
    http.Header{"X-API-Key": {os.Getenv("OPTIMUM_API_KEY")}},
)
if err != nil {
    log.Fatal(err)
}
for {
    _, frame, err := conn.ReadMessage()
    if err != nil { break }
    tick := decodeBinaryTopOfBook(frame) // 90ms avg lead vs public API
    orderRouter.OnBook(tick)
}`,
  },
  {
    id: 'ws',
    label: 'Robinhood · JSON',
    filename: 'sequencer.ts',
    code: `// Drop-in official JSON format on Robinhood Chain L2 (example)
const ws = new WebSocket(
  "wss://signal.getoptimum.xyz/v1/robinhood-chain?region=iad",
  { headers: { "X-API-Key": process.env.OPTIMUM_API_KEY } }
);

ws.on("message", (raw) => {
  const block = JSON.parse(raw.toString());
  // 17.1–37ms faster than default sequencer feed (98.8% first)
  handleSequencerBlock(block);
});`,
  },
  {
    id: 'sidecar',
    label: 'mump2p · Sidecar',
    filename: 'run-sidecar.sh',
    code: `# Run beside Lighthouse/Prysm/Teku/Nimbus/Lodestar (reference)
# No validator keys mounted. Native libp2p stays enabled.
docker run -d --name optimum-mump2p \\
  --network host \\
  -e OPTIMUM_REGION=us-east \\
  -e BEACON_API_URL=http://127.0.0.1:5052 \\
  ghcr.io/getoptimum/mump2p-gateway:latest \\
  --mode=signal-accelerate --keep-libp2p=true`,
  },
]

export function CodeQuickstart() {
  const [activeId, setActiveId] = useState('go')
  const [copied, setCopied] = useState(false)
  const current = SNIPPETS.find((s) => s.id === activeId) || SNIPPETS[0]

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // ignore
    }
  }

  return (
    <div className="cloud-card text-[#0B1220]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0B1220]/10 px-4 py-2.5">
        <div className="flex flex-wrap gap-1">
          {SNIPPETS.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveId(s.id)}
              className={`px-3 py-1.5 font-mono text-[11px] font-medium transition cursor-pointer ${
                activeId === s.id
                  ? 'bg-[#1E50A2] text-white'
                  : 'text-[#42546E] hover:text-[#0B1220] hover:bg-white/60'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px] text-[#51617A]">
          <span className="hidden sm:inline">{current.filename}</span>
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1 border border-[#0B1220]/15 bg-white/75 px-2.5 py-1 text-[10px] font-semibold text-[#0B1220] hover:bg-white cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-[#1E50A2]" /> : <Copy className="w-3 h-3" />}
            {copied ? 'COPIED' : 'COPY'}
          </button>
        </div>
      </div>

      <pre className="overflow-x-auto bg-white/55 p-5 sm:p-6 font-mono text-[12px] leading-[1.7] text-[#0B1220]">
        {current.code}
      </pre>
      <div className="border-t border-[#0B1220]/10 px-5 py-2 font-mono text-[10px] text-[#51617A]">
        Illustrative integration examples. Check exact endpoints and container tags on console.getoptimum.xyz
      </div>
    </div>
  )
}
