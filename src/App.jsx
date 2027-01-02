import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { OverviewTab } from './components/OverviewTab'
import { SignalEdgeTab } from './components/SignalEdgeTab'
import { ValidatorKitTab } from './components/ValidatorKitTab'
import { ContributorCardTab } from './components/ContributorCardTab'
import { IridescentBackdrop } from './components/IridescentBackdrop'
import { LinearisLogo } from './components/LinearisLogo'
import { OPTIMUM_META } from './data/optimumData'

export default function App() {
  const [activeTab, setActiveTab] = useState('overview')
  const [exportedStat, setExportedStat] = useState('')

  useEffect(() => {
    const handlePointerMove = (e) => {
      const card = e.target.closest?.('.cloud-card, .term-card')
      if (!card) return
      const rect = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`)
      card.style.setProperty('--my', `${e.clientY - rect.top}px`)
    }
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [])

  const navigate = (tab) => {
    setActiveTab(tab)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleExportStat = (stat) => {
    setExportedStat(stat)
    navigate('card')
  }

  return (
    <div className="relative min-h-screen flex flex-col text-[#0B1220]">
      <IridescentBackdrop />

      <Header activeTab={activeTab} onTabChange={navigate} />

      <main className="flex-1">
        {activeTab === 'overview' && <OverviewTab onNavigate={navigate} />}
        {activeTab !== 'overview' && (
          <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 sm:py-10">
            {activeTab === 'signal' && <SignalEdgeTab onExportStat={handleExportStat} />}
            {activeTab === 'validator' && <ValidatorKitTab onExportStat={handleExportStat} />}
            {activeTab === 'card' && (
              <ContributorCardTab importedStat={exportedStat} />
            )}
          </div>
        )}
      </main>

      <footer className="mt-12 border-t border-[#0B1220]/10 bg-white/55 backdrop-blur-xl text-[#42546E]">
        <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2.5">
                <LinearisLogo className="w-6 h-6" />
                <span className="font-[var(--font-display)] text-base font-semibold tracking-tight text-[#0B1220]">
                  Linearis
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#66758C]">
                  Optimum RLNC Workbench
                </span>
              </div>
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#42546E]">
                Independent calculators and visual simulators referencing published Jan 2027
                benchmarks for{' '}
                <a
                  href={OPTIMUM_META.xUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#1E50A2] font-medium hover:underline"
                >
                  {OPTIMUM_META.handle}
                </a>
                . Not affiliated with Optimum. No native token or airdrop is implied.
              </p>
            </div>

            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-xs">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#66758C] mb-3">
                  Tools
                </div>
                <div className="flex flex-col gap-2">
                  <button onClick={() => navigate('overview')} className="text-left hover:text-[#0B1220] cursor-pointer">Workbench</button>
                  <button onClick={() => navigate('signal')} className="text-left hover:text-[#0B1220] cursor-pointer">Signal Studio</button>
                  <button onClick={() => navigate('validator')} className="text-left hover:text-[#0B1220] cursor-pointer">Validator Kit</button>
                  <button onClick={() => navigate('card')} className="text-left hover:text-[#0B1220] cursor-pointer">Pass Generator</button>
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#66758C] mb-3">
                  Official
                </div>
                <div className="flex flex-col gap-2">
                  <a href={OPTIMUM_META.website} target="_blank" rel="noreferrer" className="hover:text-[#0B1220]">getoptimum.xyz</a>
                  <a href={OPTIMUM_META.hubUrl} target="_blank" rel="noreferrer" className="hover:text-[#0B1220]">Live Hub</a>
                  <a href={OPTIMUM_META.consoleUrl} target="_blank" rel="noreferrer" className="hover:text-[#0B1220]">Console</a>
                  <a href={OPTIMUM_META.docsUrl} target="_blank" rel="noreferrer" className="hover:text-[#0B1220]">Docs</a>
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#66758C] mb-3">
                  Channels
                </div>
                <div className="flex flex-col gap-2">
                  <a href={OPTIMUM_META.xUrl} target="_blank" rel="noreferrer" className="hover:text-[#0B1220]">X (@get_optimum)</a>
                  <a href={OPTIMUM_META.tradersDocsUrl} target="_blank" rel="noreferrer" className="hover:text-[#0B1220]">Traders Docs</a>
                  <span>Seed: $11M (1kx)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-[#0B1220]/10 pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 font-mono text-[11px] text-[#66758C]">
            <span>
              Independent build by{' '}
              <a
                href={OPTIMUM_META.builderXUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#0B1220] font-medium hover:text-[#1E50A2] hover:underline"
              >
                {OPTIMUM_META.builderHandle}
              </a>{' '}
              · metrics Jan 2027
            </span>
            <span>Simulated streams labeled inline · no wallet required</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
