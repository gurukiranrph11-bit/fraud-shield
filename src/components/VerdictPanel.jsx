import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, ArrowRight, CheckCircle2, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react'
import { SCAM_STAGES } from '../services/gemini'

const VERDICT_STYLES = {
  idle: {
    badge: 'STANDBY',
    badgeClass: 'border-[#00E5FF]/35 bg-[#040917] text-[#00E5FF]',
    lineColor: '#00E5FF',
    Icon: ShieldCheck,
  },
  scanning: {
    badge: 'SCANNING',
    badgeClass: 'border-[#00E5FF]/70 bg-[#00E5FF]/15 text-[#00E5FF] animate-pulse',
    lineColor: '#00E5FF',
    Icon: Sparkles,
  },
  safe: {
    badge: 'SAFE',
    badgeClass: 'border-[#00FF9D]/60 bg-[#00FF9D]/15 text-[#00FF9D] shadow-[0_0_14px_rgba(0,255,157,0.28)]',
    lineColor: '#00FF9D',
    Icon: CheckCircle2,
  },
  verify: {
    badge: 'VERIFY',
    badgeClass: 'border-[#FFB800]/60 bg-[#FFB800]/15 text-[#FFB800] shadow-[0_0_14px_rgba(255,184,0,0.28)]',
    lineColor: '#FFB800',
    Icon: AlertTriangle,
  },
  high_risk: {
    badge: 'HIGH RISK',
    badgeClass: 'border-[#FF2A5F]/65 bg-[#FF2A5F]/15 text-[#FF2A5F] shadow-[0_0_16px_rgba(255,42,95,0.34)]',
    lineColor: '#FF2A5F',
    Icon: ShieldAlert,
  },
}

const FLAG_CHIP_CLASSES = {
  CRITICAL: 'border-[#FF2A5F]/50 bg-[#FF2A5F]/15 text-[#FF2A5F]',
  HIGH: 'border-[#FFB800]/50 bg-[#FFB800]/15 text-[#FFB800]',
  MEDIUM: 'border-[#00E5FF]/45 bg-[#00E5FF]/12 text-[#00E5FF]',
  LOW: 'border-[#00FF9D]/45 bg-[#00FF9D]/12 text-[#00FF9D]',
}

function useAnimatedValue(target, durationMs = 520, instant = false) {
  const [value, setValue] = useState(target)
  const currentRef = useRef(target)

  useEffect(() => {
    const startVal = instant ? target : 0
    const startTime = performance.now()
    let frameId = 0

    const tick = (now) => {
      const progress = instant ? 1 : Math.min(1, (now - startTime) / durationMs)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = Math.round(startVal + (target - startVal) * eased)
      currentRef.current = next
      setValue(next)
      if (progress < 1) {
        frameId = requestAnimationFrame(tick)
      }
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [target, durationMs, instant])

  return value
}

function computeTelemetryMetrics(status, result) {
  if (status === 'scanning') {
    return {
      riskScore: 48,
      spoof: 64,
      urgency: 58,
      integrity: 44,
      currentStep: 2,
      sparkline: [22, 35, 31, 49, 44, 62, 58, 70, 66, 74],
    }
  }

  if (!result || status === 'idle') {
    return {
      riskScore: 0,
      spoof: 0,
      urgency: 0,
      integrity: 100,
      currentStep: 0,
      sparkline: [18, 22, 20, 24, 21, 25, 22, 20, 23, 21],
    }
  }

  const tactics = result.hook_tactics || { spoof: 50, urgency: 50, integrity: 50 }
  const riskScore = Math.round(result.riskScore ?? result.confidence ?? 0)
  const currentStep = Number(result.current_step ?? (result.verdict === 'HIGH RISK' ? 4 : 1))

  const sparkline =
    result.verdict === 'HIGH RISK'
      ? [24, 38, 45, 58, 69, 77, 86, 91, 95, riskScore]
      : result.verdict === 'VERIFY'
        ? [20, 32, 28, 46, 54, 49, 61, 57, 64, riskScore]
        : [26, 21, 18, 15, 14, 12, 10, 9, 8, Math.max(6, riskScore)]

  return {
    riskScore,
    spoof: Math.round(tactics.spoof ?? 0),
    urgency: Math.round(tactics.urgency ?? 0),
    integrity: Math.round(tactics.integrity ?? 100),
    currentStep,
    sparkline,
  }
}

function CircularGauge({ value, label, color, calmMode, naLabel = null }) {
  const animated = useAnimatedValue(naLabel ? 0 : value, 580, calmMode)
  const radius = 22
  const circumference = 2 * Math.PI * radius
  const clamped = naLabel ? 0 : Math.max(0, Math.min(100, animated))
  const dashOffset = circumference - (clamped / 100) * circumference

  return (
    <div className="flex flex-col items-center gap-1 rounded-lg border border-[#00E5FF]/15 bg-[#040917]/90 p-2 text-center">
      <div className="relative h-12 w-12">
        <svg className="h-12 w-12 -rotate-90" viewBox="0 0 56 56">
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.16)"
            strokeWidth="4.2"
          />
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke={naLabel ? '#475569' : color}
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{
              filter: calmMode || naLabel ? 'none' : `drop-shadow(0 0 6px ${color})`,
              transition: 'stroke 250ms ease',
            }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] font-semibold tabular-nums text-white">
          {naLabel ? 'N/A' : `${clamped}%`}
        </span>
      </div>
      <span className="font-mono text-[9px] leading-tight uppercase tracking-wider text-slate-300">
        {label}
      </span>
      {naLabel && (
        <span className="font-mono text-[8px] leading-tight text-slate-400">
          {naLabel}
        </span>
      )}
    </div>
  )
}

function SparklineChart({ points, color, statusLabel, calmMode }) {
  const width = 280
  const height = 46
  const padX = 6
  const padY = 6

  const coords = points.map((val, idx) => {
    const x = padX + (idx / Math.max(1, points.length - 1)) * (width - padX * 2)
    const y = height - padY - (Math.max(0, Math.min(100, val)) / 100) * (height - padY * 2)
    return { x, y }
  })

  const linePath = coords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ')
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${height} L ${coords[0].x.toFixed(1)} ${height} Z`
  const last = coords[coords.length - 1]

  return (
    <div className="rounded-lg border border-[#00E5FF]/15 bg-[#040917]/90 p-2.5">
      <div className="mb-1 flex items-center justify-between">
        <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
          SIGNAL WAVEFORM TRACE
        </span>
        <span className="font-mono text-[10px] font-medium" style={{ color }}>
          {statusLabel}
        </span>
      </div>
      <svg className="h-11 w-full overflow-visible" viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="hudSparkFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <line
          x1={0}
          y1={height - 1}
          x2={width}
          y2={height - 1}
          stroke="rgba(0, 229, 255, 0.14)"
          strokeWidth="1"
        />
        <path d={areaPath} fill="url(#hudSparkFill)" />
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: calmMode ? 'none' : `drop-shadow(0 0 6px ${color})` }}
        />
        <circle cx={last.x} cy={last.y} r="3" fill={color} />
      </svg>
    </div>
  )
}

export default function VerdictPanel({
  status = 'idle',
  result = null,
  hasAudioOrVideo = false,
  calmMode = false,
  onOpenPlaybook,
}) {
  const style = VERDICT_STYLES[status] || VERDICT_STYLES.idle
  const VerdictIcon = style.Icon
  const metrics = computeTelemetryMetrics(status, result)
  const animatedRiskScore = useAnimatedValue(metrics.riskScore, 620, calmMode)

  const gaugeSpoofColor = metrics.spoof >= 70 ? '#FF2A5F' : metrics.spoof >= 35 ? '#FFB800' : '#00E5FF'
  const gaugeUrgencyColor =
    metrics.urgency >= 70 ? '#FF2A5F' : metrics.urgency >= 35 ? '#FFB800' : '#8B5CF6'
  const gaugeIntegrityColor =
    metrics.integrity >= 75 ? '#00FF9D' : metrics.integrity >= 45 ? '#FFB800' : '#FF2A5F'

  return (
    <aside className="hud-panel flex h-full flex-col justify-between gap-3.5 p-5">
      {/* Header with animated 0-100 risk score */}
      <div className="flex items-center justify-between border-b border-[#00E5FF]/15 pb-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#00E5FF]/80">
            TELEMETRY STACK
          </span>
          <h2 className="text-base font-semibold tracking-tight text-white">Threat Assessment</h2>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-right">
            <div className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
              RISK
            </div>
            <div
              className="font-mono text-sm font-bold tabular-nums leading-none"
              style={{ color: style.lineColor }}
            >
              {animatedRiskScore}/100
            </div>
          </div>

          <div
            className={`flex items-center gap-1 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider ${
              calmMode ? style.badgeClass.replace(/animate-\w+/g, '') : style.badgeClass
            }`}
          >
            <VerdictIcon className="h-3.5 w-3.5" />
            <span>{style.badge}</span>
          </div>
        </div>
      </div>

      {/* 3 Circular Neon Ring-Gauge Indicators (hook_tactics) */}
      <div className="grid grid-cols-3 gap-2">
        <CircularGauge
          value={metrics.spoof}
          label="Voice/Face Spoof"
          color={gaugeSpoofColor}
          calmMode={calmMode}
          naLabel={hasAudioOrVideo ? null : 'N/A (text only)'}
        />
        <CircularGauge
          value={metrics.urgency}
          label="Urgency Manip."
          color={gaugeUrgencyColor}
          calmMode={calmMode}
        />
        <CircularGauge
          value={metrics.integrity}
          label="Sender Integrity"
          color={gaugeIntegrityColor}
          calmMode={calmMode}
        />
      </div>

      {/* 4-Step Scam Stage Stepper: Approach -> Panic Hook -> Isolation -> Extraction */}
      <div className="rounded-lg border border-[#00E5FF]/15 bg-[#040917]/85 p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
            SCAM STAGE PREDICTOR
          </span>
          <span className="font-mono text-[10px] text-[#00E5FF]">
            {metrics.currentStep > 0 ? `STEP 0${metrics.currentStep}/04` : 'STANDBY'}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {SCAM_STAGES.map((stage, idx) => {
            const isReached = metrics.currentStep >= stage.step
            const isActive = metrics.currentStep === stage.step && status !== 'idle'
            return (
              <div
                key={stage.key}
                style={{ animationDelay: calmMode ? '0ms' : `${idx * 120}ms` }}
                className={`flex flex-col items-center rounded-md border px-1 py-1.5 text-center transition-all ${
                  isActive
                    ? `border-[#00E5FF] bg-[#00E5FF]/15 text-white ${
                        calmMode ? '' : 'hud-stage-lit animate-pulse shadow-[0_0_12px_rgba(0,229,255,0.35)]'
                      }`
                    : isReached
                      ? 'hud-stage-lit border-[#00E5FF]/45 bg-[#00E5FF]/10 text-[#00E5FF]'
                      : 'border-slate-800 bg-[#060D1F] text-slate-500'
                }`}
              >
                <span className="font-mono text-[9px] tabular-nums">0{stage.step}</span>
                <span className="mt-0.5 truncate font-mono text-[9px] font-medium">
                  {stage.label}
                </span>
              </div>
            )
          })}
        </div>

        <p className="mt-2 text-[11px] leading-relaxed text-slate-300">
          {status === 'scanning'
            ? 'Predicting scam escalation stage and next tactical move…'
            : result
              ? calmMode && result.calmSummary
                ? result.calmSummary
                : result.nextMovePrediction || result.summary
              : 'Attach media or paste text, then trigger Scan for Fraud.'}
        </p>
      </div>

      {/* Staggered Red-Flag Highlighter Chips */}
      {result && status !== 'scanning' && result.redFlags?.length > 0 && (
        <div className="flex flex-col gap-1.5 rounded-lg border border-[#00E5FF]/15 bg-[#040917]/85 p-2.5">
          <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
            RED-FLAG HIGHLIGHTER
          </span>
          <div className="flex flex-wrap gap-1.5">
            {result.redFlags.slice(0, 4).map((flag, idx) => (
              <span
                key={`${flag.phrase}-${idx}`}
                style={{ animationDelay: calmMode ? '0ms' : `${idx * 85}ms` }}
                className={`hud-chip-stagger rounded border px-2 py-0.5 font-mono text-[10px] ${
                  FLAG_CHIP_CLASSES[flag.severity] || FLAG_CHIP_CLASSES.MEDIUM
                }`}
              >
                {flag.phrase}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Mini Glowing Line Sparkline Chart + View Full Playbook */}
      <div className="flex flex-col gap-2">
        <SparklineChart
          points={metrics.sparkline}
          color={style.lineColor}
          statusLabel={result ? result.verdict : status.toUpperCase()}
          calmMode={calmMode}
        />

        {result && status !== 'scanning' && onOpenPlaybook && (
          <button
            type="button"
            onClick={(e) => onOpenPlaybook(e)}
            className="flex items-center justify-center gap-2 rounded-lg border border-[#00E5FF]/45 bg-[#00E5FF]/10 px-3 py-2 font-mono text-xs font-medium text-[#00E5FF] transition-all hover:bg-[#00E5FF]/20 hover:shadow-[0_0_16px_rgba(0,229,255,0.28)]"
          >
            <span>View Full Playbook</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </aside>
  )
}
