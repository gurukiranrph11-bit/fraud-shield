import { useState } from 'react'
import { ArrowUpRight, History, Radar, Trash2 } from 'lucide-react'

const VERDICT_BADGES = {
  'HIGH RISK': 'border-[#FF2A5F]/55 bg-[#FF2A5F]/15 text-[#FF2A5F]',
  VERIFY: 'border-[#FFB800]/55 bg-[#FFB800]/15 text-[#FFB800]',
  SAFE: 'border-[#00FF9D]/55 bg-[#00FF9D]/15 text-[#00FF9D]',
}

export default function ThreatLogView({ entries = [], onInspectEntry, onClearLog, onGoScanner }) {
  const [filter, setFilter] = useState('ALL')

  const counts = {
    total: entries.length,
    highRisk: entries.filter((e) => e.verdict === 'HIGH RISK').length,
    verify: entries.filter((e) => e.verdict === 'VERIFY').length,
    safe: entries.filter((e) => e.verdict === 'SAFE').length,
  }

  const filtered =
    filter === 'ALL' ? entries : entries.filter((entry) => entry.verdict === filter)

  return (
    <div className="flex flex-col gap-5">
      {/* Telemetry Summary Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="hud-panel p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            TOTAL SCANNED
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#00E5FF]">
            {counts.total}
          </div>
        </div>
        <div className="hud-panel !border-[#FF2A5F]/35 p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            HIGH RISK
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#FF2A5F]">
            {counts.highRisk}
          </div>
        </div>
        <div className="hud-panel !border-[#FFB800]/35 p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            VERIFY
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#FFB800]">
            {counts.verify}
          </div>
        </div>
        <div className="hud-panel !border-[#00FF9D]/35 p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            SAFE
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#00FF9D]">
            {counts.safe}
          </div>
        </div>
      </div>

      {/* Main History Table Card */}
      <section className="hud-panel flex flex-col gap-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#00E5FF]/15 pb-4">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-[#00E5FF]" />
            <div>
              <h2 className="text-lg font-bold tracking-tight text-white">
                Analyzed Sample Threat Log
              </h2>
              <p className="font-mono text-[11px] text-slate-400">
                Session forensic audit trail • Click any item to inspect its Playbook
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['ALL', 'HIGH RISK', 'VERIFY', 'SAFE'].map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-all ${
                  filter === key
                    ? 'border-[#00F5FF]/55 bg-[#00F5FF]/15 text-[#00F5FF]'
                    : 'border-slate-700 bg-[#060913] text-slate-400 hover:text-slate-100'
                }`}
              >
                {key}
              </button>
            ))}

            {entries.length > 0 && (
              <button
                type="button"
                onClick={onClearLog}
                className="ml-1 flex items-center gap-1 rounded-lg border border-[#FF2A5F]/35 bg-[#FF2A5F]/10 px-2.5 py-1 font-mono text-[11px] text-[#FF2A5F] transition-colors hover:bg-[#FF2A5F]/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear Log</span>
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-cyan-400/20 bg-[#060913]/75 p-10 text-center">
            <p className="text-sm text-slate-400">
              {entries.length === 0
                ? 'No samples analyzed yet. Run a scan in the Scanner tab to populate the Threat Log.'
                : `No samples match the "${filter}" filter.`}
            </p>
            {entries.length === 0 && (
              <button
                type="button"
                onClick={(e) => onGoScanner?.(e)}
                className="hud-cta-btn"
              >
                <Radar className="h-3.5 w-3.5" />
                <span>Go to Scanner</span>
              </button>
            )}
          </div>
        ) : (
          <ul className="flex flex-col divide-y divide-cyan-400/10 rounded-xl border border-cyan-400/15 bg-[#060913]/85">
            {filtered.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-[#10172B]/70 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        VERDICT_BADGES[entry.verdict] || VERDICT_BADGES.VERIFY
                      }`}
                    >
                      {entry.verdict}
                    </span>
                    <span className="font-mono text-xs font-medium tabular-nums text-slate-200">
                      {entry.confidence.toFixed(1)}% Confidence
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {entry.timestamp}
                    </span>
                    {entry.attachmentName && (
                      <span className="rounded border border-violet-400/30 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] text-violet-300">
                        {entry.attachmentName}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 truncate text-xs text-slate-300">
                    {entry.textPreview || entry.summary}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-mono text-[11px] text-slate-400">
                    {entry.signals.length} {entry.signals.length === 1 ? 'flag' : 'flags'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => onInspectEntry?.(entry, e)}
                    className="flex items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-[#10172B] px-3 py-1.5 font-mono text-xs font-medium text-[#00F5FF] transition-all hover:border-[#00F5FF]/70 hover:bg-[#18223D] hover:shadow-[0_0_14px_rgba(0,245,255,0.22)]"
                  >
                    <span>Playbook</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
