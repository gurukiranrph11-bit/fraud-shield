import { FileText, HeartHandshake, History, Radar, Shield } from 'lucide-react'

const ENGINE_PILL_STYLES = {
  idle: {
    label: 'Engine: Idle',
    dotClass: 'bg-[#00E5FF] animate-pulse',
    textClass: 'text-[#00E5FF]',
    borderClass: 'border-[#00E5FF]/35 shadow-[0_0_12px_rgba(0,229,255,0.2)]',
  },
  scanning: {
    label: 'Engine: Scanning',
    dotClass: 'bg-[#00E5FF] animate-ping',
    textClass: 'text-[#00E5FF]',
    borderClass: 'border-[#00E5FF]/70 shadow-[0_0_18px_rgba(0,229,255,0.38)]',
  },
  safe: {
    label: 'Engine: Safe',
    dotClass: 'bg-[#00FF9D]',
    textClass: 'text-[#00FF9D]',
    borderClass: 'border-[#00FF9D]/55 shadow-[0_0_16px_rgba(0,255,157,0.25)]',
  },
  verify: {
    label: 'Engine: Verify',
    dotClass: 'bg-[#FFB800] animate-pulse',
    textClass: 'text-[#FFB800]',
    borderClass: 'border-[#FFB800]/55 shadow-[0_0_16px_rgba(255,184,0,0.25)]',
  },
  high_risk: {
    label: 'Engine: High Risk',
    dotClass: 'bg-[#FF2A5F] animate-ping',
    textClass: 'text-[#FF2A5F]',
    borderClass: 'border-[#FF2A5F]/65 shadow-[0_0_20px_rgba(255,42,95,0.38)]',
  },
}

const NAV_ITEMS = [
  { id: 'scanner', label: 'Scanner', Icon: Radar },
  { id: 'playbook', label: 'Live Verdict & Playbook', Icon: FileText },
  { id: 'log', label: 'Threat Log', Icon: History },
]

export default function HeaderBar({
  status = 'idle',
  activeView = 'scanner',
  onSelectView,
  logCount = 0,
  calmMode = false,
  onToggleCalmMode,
}) {
  const pill = ENGINE_PILL_STYLES[status] || ENGINE_PILL_STYLES.idle

  return (
    <header className="relative z-20 border-b border-[#00E5FF]/25 bg-[#040917]/80 px-4 py-3 backdrop-blur-xl sm:px-7">
      <div className="grid grid-cols-1 items-center gap-3 lg:grid-cols-12">
        {/* Left: Compact Fraud Shield brand mark */}
        <div className="flex items-center justify-between lg:col-span-3 lg:justify-start">
          <button
            type="button"
            onClick={(e) => onSelectView?.('scanner', e)}
            className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-90"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#00E5FF]/50 bg-[#08152E] text-[#00E5FF] shadow-[0_0_16px_rgba(0,229,255,0.3)]">
              <Shield className="h-4 w-4" strokeWidth={2.2} />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold tracking-tight text-white">
                Fraud Shield
              </span>
              <span className="hidden font-mono text-[10px] uppercase tracking-widest text-[#00E5FF]/80 sm:inline">
                STAGE 02
              </span>
            </div>
          </button>

          {/* Mobile controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={onToggleCalmMode}
              aria-pressed={calmMode}
              className={`flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[10px] font-medium transition-colors ${
                calmMode
                  ? 'border-[#00FF9D]/55 bg-[#00FF9D]/15 text-[#00FF9D]'
                  : 'border-slate-700 bg-[#060D1F] text-slate-300'
              }`}
            >
              <HeartHandshake className="h-3 w-3" />
              <span>{calmMode ? 'Calm' : 'Standard'}</span>
            </button>

            <div
              className={`flex items-center gap-1.5 rounded-md border bg-[#060D1F] px-2.5 py-1 ${pill.borderClass}`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  calmMode ? pill.dotClass.replace(/animate-\w+/g, '') : pill.dotClass
                }`}
              />
              <span className={`font-mono text-[11px] font-semibold ${pill.textClass}`}>
                {pill.label}
              </span>
            </div>
          </div>
        </div>

        {/* Center: 3 Nav Tabs */}
        <nav
          aria-label="HUD navigation"
          className="flex items-center justify-center gap-1 rounded-lg border border-[#00E5FF]/25 bg-[#040917]/90 p-1 lg:col-span-6 lg:justify-self-center"
        >
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activeView === id
            return (
              <button
                key={id}
                type="button"
                onClick={(e) => onSelectView?.(id, e)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-[11px] font-medium transition-all duration-200 sm:text-xs ${
                  isActive
                    ? 'border border-[#00E5FF]/60 bg-[#00E5FF]/15 text-[#00E5FF] shadow-[0_0_16px_rgba(0,229,255,0.28)]'
                    : 'border border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="whitespace-nowrap">{label}</span>
                {id === 'log' && logCount > 0 && (
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] tabular-nums ${
                      isActive
                        ? 'bg-[#00E5FF]/25 text-[#00E5FF]'
                        : 'bg-[#0D1A36] text-slate-300'
                    }`}
                  >
                    {logCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Right: Calm Mode toggle + Status Badge */}
        <div className="hidden items-center justify-end gap-2 lg:col-span-3 lg:flex">
          <button
            type="button"
            onClick={onToggleCalmMode}
            aria-pressed={calmMode}
            title="Toggle Parent / Calm Mode for gentle motion and plain reassurance"
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-all ${
              calmMode
                ? 'border-[#00FF9D]/55 bg-[#00FF9D]/15 text-[#00FF9D] shadow-[0_0_12px_rgba(0,255,157,0.2)]'
                : 'border-[#00E5FF]/25 bg-[#040917]/90 text-slate-300 hover:border-[#00E5FF]/50 hover:text-[#00E5FF]'
            }`}
          >
            <HeartHandshake className="h-3.5 w-3.5" />
            <span>{calmMode ? 'Calm Mode: ON' : 'Calm Mode'}</span>
          </button>

          <div
            className={`flex items-center gap-2 rounded-lg border bg-[#040917]/90 px-3 py-1.5 transition-all duration-200 ${pill.borderClass}`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                calmMode ? pill.dotClass.replace(/animate-\w+/g, '') : pill.dotClass
              }`}
            />
            <span className={`font-mono text-xs font-semibold tracking-wider ${pill.textClass}`}>
              {pill.label}
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}
