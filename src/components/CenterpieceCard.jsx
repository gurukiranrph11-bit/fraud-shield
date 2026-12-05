import { Loader2, Radar } from 'lucide-react'
import Shield3D from './Shield3D'

const STATUS_SUBHEAD = {
  idle: 'MULTIMODAL ENGINE STANDBY',
  scanning: 'SCANNING MULTIMODAL TELEMETRY...',
  safe: 'VERIFIED AUTHENTIC BASELINE',
  verify: 'ANOMALY REVIEW REQUIRED',
  high_risk: 'CRITICAL FRAUD VECTOR LOCKED',
}

const EQ_BARS = [
  { id: 1, height: '45%', delay: '0ms' },
  { id: 2, height: '82%', delay: '90ms' },
  { id: 3, height: '60%', delay: '180ms' },
  { id: 4, height: '95%', delay: '40ms' },
  { id: 5, height: '70%', delay: '220ms' },
  { id: 6, height: '100%', delay: '110ms' },
  { id: 7, height: '55%', delay: '260ms' },
  { id: 8, height: '88%', delay: '70ms' },
  { id: 9, height: '74%', delay: '160ms' },
  { id: 10, height: '92%', delay: '20ms' },
  { id: 11, height: '58%', delay: '200ms' },
  { id: 12, height: '80%', delay: '130ms' },
  { id: 13, height: '48%', delay: '240ms' },
  { id: 14, height: '86%', delay: '60ms' },
]

export default function CenterpieceCard({
  status = 'idle',
  latencyMs = null,
  engineSource = null,
  canScan = false,
  isScanning = false,
  calmMode = false,
  onScan,
}) {
  return (
    <section className="hud-panel flex h-full flex-col justify-between gap-4 p-5">
      {/* Top micro telemetry */}
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#00E5FF]">
          {STATUS_SUBHEAD[status] || STATUS_SUBHEAD.idle}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
          {calmMode ? 'CALM VIEW' : '3D CORE'}
        </span>
      </div>

      {/* 3D Shield3D Centerpiece + Scanning Radar Sweep Overlay */}
      <div className="relative">
        <Shield3D status={calmMode && status === 'high_risk' ? 'verify' : status} />

        {isScanning && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
          >
            <div className="relative h-52 w-52 rounded-full border border-[#00E5FF]/45 shadow-[0_0_24px_rgba(0,229,255,0.22)]">
              <div className="absolute inset-4 rounded-full border border-dashed border-[#00E5FF]/30" />
              <div className="absolute inset-10 rounded-full border border-[#00E5FF]/25" />
              <div
                className={`absolute inset-0 rounded-full ${
                  calmMode ? 'bg-[#00E5FF]/10' : 'hud-radar-sweep'
                }`}
              />
            </div>
          </div>
        )}
      </div>

      {/* Reactive Equalizer / Waveform Bars during scanning */}
      <div className="flex h-7 items-end justify-center gap-1.5" aria-hidden="true">
        {EQ_BARS.map((bar) => (
          <span
            key={bar.id}
            style={{
              height: isScanning ? bar.height : '22%',
              animationDelay: bar.delay,
              animationPlayState: isScanning && !calmMode ? 'running' : 'paused',
            }}
            className={`w-1.5 rounded-full transition-all duration-300 ${
              isScanning
                ? calmMode
                  ? 'bg-[#00E5FF]/55'
                  : 'hud-eq-bar bg-[#00E5FF] shadow-[0_0_8px_rgba(0,229,255,0.6)]'
                : 'bg-[#00E5FF]/25'
            }`}
          />
        ))}
      </div>

      {/* Crisp White Title, Subtitle & Glowing HUD-Bordered CTA */}
      <div className="flex flex-col items-center text-center">
        <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
          Multimodal Fraud Shield
        </h1>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-300">
          {calmMode
            ? 'Gentle check for rushed links, voice clones, and urgent scam pressure.'
            : 'Real-time deepfake voice, synthetic media & Stage 02 Hook telemetry.'}
        </p>

        <button
          type="button"
          disabled={!canScan || isScanning}
          onClick={onScan}
          className="hud-cta-btn mt-4 w-full sm:w-auto"
        >
          {isScanning ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Scanning Payload…</span>
            </>
          ) : (
            <>
              <Radar className="h-4 w-4" />
              <span>Scan for Fraud</span>
            </>
          )}
        </button>
      </div>

      {/* 3 Compact Bottom Status Tiles */}
      <div className="grid grid-cols-3 gap-2.5 border-t border-[#00E5FF]/15 pt-4">
        <div className="rounded-lg border border-[#00E5FF]/20 bg-[#040917]/90 p-2.5 text-center">
          <div className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
            Latency
          </div>
          <div className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-white">
            {isScanning ? 'Scanning…' : latencyMs !== null ? `${latencyMs} ms` : '—'}
          </div>
        </div>

        <div className="rounded-lg border border-[#8B5CF6]/25 bg-[#040917]/90 p-2.5 text-center">
          <div className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
            Model Pipeline
          </div>
          <div className="mt-0.5 font-mono text-xs font-semibold text-[#A78BFA]">
            {engineSource === 'gemini' ? 'Gemini 3.8' : 'FS-v4.2'}
          </div>
        </div>

        <div className="rounded-lg border border-[#00FF9D]/25 bg-[#040917]/90 p-2.5 text-center">
          <div className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
            Zero-Retention
          </div>
          <div className="mt-0.5 font-mono text-xs font-semibold text-[#00FF9D]">
            ACTIVE
          </div>
        </div>
      </div>
    </section>
  )
}
