import { ArrowUpRight, ExternalLink } from 'lucide-react'
import { LinearisLogo } from './LinearisLogo'
import { OPTIMUM_META } from '../data/optimumData'

const TABS = [
  { id: 'overview', label: 'Workbench' },
  { id: 'signal', label: 'Signal Studio' },
  { id: 'validator', label: 'Validator Kit' },
  { id: 'card', label: 'Pass Generator' },
]

export function Header({ activeTab, onTabChange }) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/70 bg-white/60 backdrop-blur-2xl shadow-[0_6px_28px_-18px_rgba(30,80,162,0.22)]">
      <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6">
        <button
          onClick={() => onTabChange('overview')}
          className="flex items-center gap-2.5 text-left hover:opacity-85 transition cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E50A2]/40 rounded"
        >
          <LinearisLogo className="w-6 h-6" />
          <span className="font-[var(--font-display)] text-[15px] font-semibold tracking-tight text-[#0B1220]">
            Linearis
          </span>
          <span className="hidden sm:inline border border-[#1E50A2]/20 bg-[#1E50A2]/8 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-[#1E50A2]">
            for Optimum RLNC
          </span>
        </button>

        <nav className="hidden md:flex h-full items-center">
          {TABS.map(({ id, label }) => {
            const active = activeTab === id
            return (
              <button
                key={id}
                onClick={() => onTabChange(id)}
                className={`relative flex h-full items-center px-4 text-[12.5px] font-medium transition-colors cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-[#1E50A2] ${
                  active ? 'text-[#0B1220] font-semibold' : 'text-[#51617A] hover:text-[#0B1220]'
                }`}
              >
                {label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1E50A2]" />
                )}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href={OPTIMUM_META.website}
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-1 font-mono text-[11px] text-[#51617A] hover:text-[#1E50A2] transition"
          >
            getoptimum.xyz <ExternalLink className="w-3 h-3" />
          </a>
          <button
            onClick={() => onTabChange(activeTab === 'card' ? 'signal' : 'card')}
            className="inline-flex items-center gap-1.5 bg-[#1E50A2] px-3.5 py-2 text-[11.5px] font-semibold text-white hover:bg-[#0B1220] transition cursor-pointer"
          >
            {activeTab === 'card' ? 'Open Signal' : 'Export Pass'}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-[#0B1220]/10 px-4 py-2 no-scrollbar">
        {TABS.map(({ id, label }) => {
          const active = activeTab === id
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`shrink-0 px-3 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                active ? 'bg-[#1E50A2] text-white' : 'text-[#51617A] hover:text-[#0B1220]'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>
    </header>
  )
}
