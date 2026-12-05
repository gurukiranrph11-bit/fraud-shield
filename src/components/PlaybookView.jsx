import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  BellRing,
  Check,
  CheckCircle2,
  Copy,
  FileWarning,
  Languages,
  MessageCircle,
  MessageSquareQuote,
  ShieldAlert,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { CALM_LANGUAGES, SCAM_STAGES } from '../services/gemini'
import { speakText, stopSpeech } from '../utils/speech'

const VERDICT_META = {
  'HIGH RISK': {
    badgeClass:
      'border-[#FF2A5F]/60 bg-[#FF2A5F]/15 text-[#FF2A5F] shadow-[0_0_20px_rgba(255,42,95,0.28)]',
    accentText: 'text-[#FF2A5F]',
    borderGlow: '!border-[#FF2A5F]/45',
    Icon: ShieldAlert,
  },
  VERIFY: {
    badgeClass:
      'border-[#FFB800]/60 bg-[#FFB800]/15 text-[#FFB800] shadow-[0_0_18px_rgba(255,184,0,0.22)]',
    accentText: 'text-[#FFB800]',
    borderGlow: '!border-[#FFB800]/45',
    Icon: AlertTriangle,
  },
  SAFE: {
    badgeClass:
      'border-[#00FF9D]/60 bg-[#00FF9D]/15 text-[#00FF9D] shadow-[0_0_18px_rgba(0,255,157,0.22)]',
    accentText: 'text-[#00FF9D]',
    borderGlow: '!border-[#00FF9D]/45',
    Icon: CheckCircle2,
  },
}

const FLAG_CHIP_CLASSES = {
  CRITICAL: 'border-[#FF2A5F]/50 bg-[#FF2A5F]/15 text-[#FF2A5F]',
  HIGH: 'border-[#FFB800]/50 bg-[#FFB800]/15 text-[#FFB800]',
  MEDIUM: 'border-[#00E5FF]/45 bg-[#00E5FF]/12 text-[#00E5FF]',
  LOW: 'border-[#00FF9D]/45 bg-[#00FF9D]/12 text-[#00FF9D]',
}

function buildVerificationScript(entry) {
  if (!entry) return ''
  if (entry.verdict === 'HIGH RISK') {
    return `CALLBACK VERIFICATION SCRIPT (HIGH RISK)\n\n"Hi [Name], I just received an urgent payment / account verification request referencing '${entry.attachmentName || 'your message'}'. Per our security protocol, I cannot act on urgent links or voice notes directly. Could you confirm your identity using our shared verification phrase or our official directory extension before we proceed?"`
  }
  if (entry.verdict === 'VERIFY') {
    return `OUT-OF-BAND CONFIRMATION SCRIPT (VERIFY)\n\n"Hey [Name], before I click or approve anything from the recent message, I'm double-checking via a separate channel—did you just send a request regarding '${entry.attachmentName || 'this account update'}'? Please reply here or call me back on our saved number."`
  }
  return `SAFE LOG CONFIRMATION NOTE\n\n"Checked incoming payload via Fraud Shield (${entry.confidence.toFixed(1)}% SAFE confidence). No urgency coercion, credential harvesting, or spoofed domain markers detected. Standard verification hygiene still applies before sharing sensitive data."`
}

function buildFamilyAlert(entry) {
  if (!entry) return ''
  if (entry.family_sos_message) return entry.family_sos_message
  if (entry.verdict === 'HIGH RISK') {
    return `URGENT SCAM ALERT — DO NOT RESPOND OR SEND MONEY\n\nFraud Shield flagged a HIGH RISK (${entry.confidence.toFixed(1)}% confidence) impersonation/phishing attempt: "${entry.summary}"`
  }
  if (entry.verdict === 'VERIFY') {
    return `HEADS UP — VERIFY BEFORE ACTING\n\nAn incoming message/media item was flagged for manual verification (${entry.confidence.toFixed(1)}% confidence): "${entry.summary}"`
  }
  return `STATUS UPDATE — NO THREAT DETECTED\n\nFraud Shield reviewed the message/media and found no active scam indicators (${entry.confidence.toFixed(1)}% confidence).`
}

function build1930Report(entry) {
  if (!entry) return ''
  const phrases =
    entry.highlighted_phrases?.length > 0
      ? entry.highlighted_phrases.map((p) => `"${p}"`).join(', ')
      : 'None'
  const whatToDo =
    entry.actions?.length > 0
      ? entry.actions.map((step, i) => `${i + 1}. ${step}`).join('\n')
      : 'Hang up and dial 1930 if threatened.'

  return [
    '1930 CYBERCRIME INCIDENT SUMMARY (FRAUD SHIELD)',
    `Timestamp: ${entry.timestamp || new Date().toLocaleTimeString()}`,
    `Scam Type: ${entry.scam_type || entry.verdict}`,
    `Risk Score: ${Math.round(entry.riskScore ?? entry.confidence ?? 0)}/100 (${entry.verdict})`,
    `Highlighted Phrases: ${phrases}`,
    'What To Do Now:',
    whatToDo,
  ].join('\n')
}

function CopyButton({ textToCopy, label }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition-all ${
        copied
          ? 'border-[#00FF9D]/55 bg-[#00FF9D]/15 text-[#00FF9D]'
          : 'border-[#00E5FF]/35 bg-[#040917] text-[#00E5FF] hover:border-[#00E5FF]/70 hover:bg-[#0B1733]'
      }`}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  )
}

export default function PlaybookView({
  entry,
  calmMode = false,
  calmLang = 'en',
  onChangeCalmLang,
  onGoScanner,
}) {
  const [isSpeaking, setIsSpeaking] = useState(false)

  useEffect(() => {
    return () => {
      stopSpeech()
    }
  }, [])

  if (!entry) {
    return (
      <section className="hud-panel mx-auto flex max-w-3xl flex-col items-center gap-5 p-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[#00E5FF]/50 bg-[#040917] text-[#00E5FF] shadow-[0_0_24px_rgba(0,229,255,0.28)]">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#00E5FF]">
            LIVE VERDICT &amp; PLAYBOOK
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-white">
            No Active Threat Scan Selected
          </h2>
          <p className="mt-2 max-w-md text-sm text-slate-300">
            Run a multimodal scan or load a demo preset in the Scanner view to generate a deep-dive
            forensic breakdown, callback verification script, and shareable family alert.
          </p>
        </div>
        <button type="button" onClick={(e) => onGoScanner?.(e)} className="hud-cta-btn">
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Scanner</span>
        </button>
      </section>
    )
  }

  const meta = VERDICT_META[entry.verdict] || VERDICT_META.VERIFY
  const VerdictIcon = meta.Icon
  const verificationScript = buildVerificationScript(entry)
  const familyAlert = buildFamilyAlert(entry)
  const cybercrimeReport = build1930Report(entry)
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(familyAlert)}`
  const currentStep = Number(entry.current_step ?? 1)
  const calmHeadline =
    entry.verdict === 'HIGH RISK'
      ? 'STOP — LIKELY SCAM'
      : entry.verdict === 'SAFE'
        ? 'LOOKS SAFE'
        : 'PAUSE & VERIFY'
  const baseSummary = entry.calmSummary || entry.summary
  const nextMoves =
    entry.nextMoves?.slice(0, 2) ||
    (entry.nextMovePrediction ? [entry.nextMovePrediction] : [])
  const baseActions = entry.actions?.slice(0, 3) || []

  const localized = calmLang !== 'en' ? entry.calm_translations?.[calmLang] : null
  const displaySummary = localized?.summary || baseSummary
  const displayNextMoves = localized
    ? Array.isArray(localized.next_move)
      ? localized.next_move.slice(0, 2)
      : [localized.next_move]
    : nextMoves
  const displayActions =
    Array.isArray(localized?.steps) && localized.steps.length > 0
      ? localized.steps.slice(0, 3)
      : baseActions

  const handleSelectLanguage = (langId) => {
    stopSpeech()
    setIsSpeaking(false)
    onChangeCalmLang?.(langId)
  }

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stopSpeech()
      setIsSpeaking(false)
      return
    }
    const langConfig = CALM_LANGUAGES.find((l) => l.id === calmLang) || CALM_LANGUAGES[0]
    const movesText = displayNextMoves.length ? displayNextMoves.join(' ') : ''
    const stepsText = displayActions.length
      ? displayActions.map((s, i) => `${i + 1}. ${s}`).join(' ')
      : ''
    const spokenContent =
      calmLang === 'en'
        ? `${calmHeadline}. ${displaySummary} What they will try next: ${movesText} Safe steps: ${stepsText}`
        : `${displaySummary} ${movesText} ${stepsText}`

    setIsSpeaking(true)
    speakText({
      text: spokenContent,
      lang: langConfig.speechLang,
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    })
  }

  if (calmMode) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <section className={`rounded-2xl border-2 bg-[#081229]/95 p-7 ${meta.borderGlow}`}>
          <div className="flex flex-col gap-4 border-b border-white/15 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <VerdictIcon className={`h-8 w-8 shrink-0 ${meta.accentText}`} />
              <h2 className="text-[26px] font-extrabold text-white">{calmHeadline}</h2>
            </div>

            <button
              type="button"
              onClick={handleToggleSpeech}
              className="flex items-center justify-center gap-2 rounded-xl border-2 border-white/40 bg-[#040917] px-5 py-3 text-[18px] font-bold text-white hover:border-[#00E5FF] hover:text-[#00E5FF]"
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="h-5 w-5" />
                  <span>Stop Reading</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-5 w-5" />
                  <span>🔊 Read Aloud</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-[15px] font-medium text-slate-200">
              <Languages className="h-4 w-4 text-[#00E5FF]" />
              <span>Language:</span>
            </span>
            {CALM_LANGUAGES.map((lang) => {
              const isSelected = calmLang === lang.id
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => handleSelectLanguage(lang.id)}
                  className={`rounded-full border px-3.5 py-1 text-[15px] font-semibold transition-colors ${
                    isSelected
                      ? 'border-[#00E5FF] bg-[#00E5FF] text-[#020612]'
                      : 'border-white/30 bg-[#040917]/80 text-white hover:border-[#00E5FF]/70'
                  }`}
                >
                  {lang.label}
                </button>
              )
            })}
          </div>

          <p className="mt-5 text-[20px] font-medium leading-relaxed text-white">
            {displaySummary}
          </p>

          {displayNextMoves.length > 0 && (
            <div className="mt-6 rounded-xl border-2 border-[#FFB800]/65 bg-[#040917] p-5">
              <h3 className="text-[20px] font-bold text-[#FFB800]">What They Will Try Next</h3>
              <ul className="mt-3 flex flex-col gap-2.5 text-[18px] leading-relaxed text-slate-100">
                {displayNextMoves.map((move, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#FFB800]" />
                    <span>{move}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6">
            <h3 className="mb-3 text-[20px] font-bold text-white">Safe Steps To Take</h3>
            <ol className="flex flex-col gap-3">
              {displayActions.map((step, index) => (
                <li
                  key={`${index}-${step}`}
                  className="flex items-start gap-4 rounded-xl border border-white/20 bg-[#040917] p-4"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#00E5FF] text-[18px] font-extrabold text-[#020612]">
                    {index + 1}
                  </span>
                  <span className="text-[18px] leading-relaxed text-white">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div className="hud-panel flex flex-col gap-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BellRing className="h-5 w-5 text-[#00E5FF]" />
              <h3 className="text-[20px] font-bold text-white">Share Family Warning</h3>
            </div>
            <CopyButton textToCopy={familyAlert} label="Copy Alert" />
          </div>
          <pre className="whitespace-pre-wrap rounded-xl border border-[#00E5FF]/25 bg-[#040917] p-4 text-[17px] leading-relaxed text-slate-100">
            {familyAlert}
          </pre>
          <div className="flex flex-wrap gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#00FF9D] px-4 py-3 text-[17px] font-bold text-[#020612] transition-colors hover:bg-[#5CFFB9]"
            >
              <MessageCircle className="h-5 w-5" />
              <span>Send Family SOS on WhatsApp</span>
            </a>
            <CopyButton textToCopy={cybercrimeReport} label="Copy 1930 Cybercrime Report" />
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => onGoScanner?.(e)}
          className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#00E5FF]/60 bg-[#040917] px-5 py-3.5 text-[18px] font-bold text-[#00E5FF] hover:bg-[#0B1733]"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Return to Scanner</span>
        </button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left 7 cols: Deep-Dive Breakdown */}
      <section className={`hud-panel flex flex-col gap-5 p-6 lg:col-span-7 ${meta.borderGlow}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#00E5FF]/15 pb-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#00E5FF]">
              DEEP-DIVE FORENSIC BREAKDOWN
            </span>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight text-white">
              Live Verdict &amp; Response Playbook
            </h2>
          </div>

          <div
            className={`flex items-center gap-2 rounded-lg border px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wider ${meta.badgeClass}`}
          >
            <VerdictIcon className="h-4 w-4" />
            <span>{entry.verdict}</span>
            <span className="opacity-75">• {entry.confidence.toFixed(1)}%</span>
          </div>
        </div>

        {/* Calm Mode reassurance banner */}
        {calmMode && entry.calmSummary && (
          <div className="rounded-xl border border-[#00FF9D]/40 bg-[#00FF9D]/10 p-4 text-sm leading-relaxed text-slate-100">
            <span className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-[#00FF9D]">
              PARENT / CALM MODE GUIDANCE
            </span>
            {entry.calmSummary}
          </div>
        )}

        {/* Scam Stage Stepper + Next Move Predictor */}
        <div className="rounded-xl border border-[#00E5FF]/20 bg-[#040917]/90 p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#00E5FF]">
              SCAMMER&apos;S NEXT MOVE PREDICTOR
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              STAGE 0{currentStep}/04
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {SCAM_STAGES.map((stage, idx) => {
              const isReached = currentStep >= stage.step
              const isActive = currentStep === stage.step
              return (
                <div
                  key={stage.key}
                  style={{ animationDelay: calmMode ? '0ms' : `${idx * 120}ms` }}
                  className={`rounded-lg border px-2 py-2 text-center ${
                    isActive
                      ? `border-[#00E5FF] bg-[#00E5FF]/15 text-white ${
                          calmMode ? '' : 'hud-stage-lit animate-pulse'
                        }`
                      : isReached
                        ? 'hud-stage-lit border-[#00E5FF]/45 bg-[#00E5FF]/10 text-[#00E5FF]'
                        : 'border-slate-800 bg-[#060D1F] text-slate-500'
                  }`}
                >
                  <div className="font-mono text-[10px]">0{stage.step}</div>
                  <div className="mt-0.5 font-mono text-[11px] font-semibold">{stage.label}</div>
                </div>
              )
            })}
          </div>
          {entry.nextMovePrediction && (
            <p className="mt-3 text-xs leading-relaxed text-slate-300">
              {entry.nextMovePrediction}
            </p>
          )}
        </div>

        {/* Red-Flag Highlighter Chips */}
        {entry.redFlags?.length > 0 && (
          <div className="flex flex-col gap-2">
            <span className="font-mono text-xs font-medium uppercase tracking-wider text-slate-200">
              RED-FLAG HIGHLIGHTER
            </span>
            <div className="flex flex-wrap gap-2">
              {entry.redFlags.map((flag, idx) => (
                <span
                  key={`${flag.phrase}-${idx}`}
                  style={{ animationDelay: calmMode ? '0ms' : `${idx * 85}ms` }}
                  className={`hud-chip-stagger rounded-md border px-2.5 py-1 font-mono text-xs ${
                    FLAG_CHIP_CLASSES[flag.severity] || FLAG_CHIP_CLASSES.MEDIUM
                  }`}
                >
                  {flag.category}: &ldquo;{flag.phrase}&rdquo;
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Evidence Snapshot */}
        <div className="rounded-xl border border-[#00E5FF]/20 bg-[#040917]/90 p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              ANALYZED EVIDENCE PAYLOAD
            </span>
            <span className="font-mono text-[11px] text-[#00E5FF]">
              {entry.timestamp} • {entry.latencyMs} ms
            </span>
          </div>

          {entry.attachmentName && (
            <div className="mb-2 inline-flex items-center gap-2 rounded border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-2.5 py-1 font-mono text-xs text-violet-200">
              Attachment: {entry.attachmentName}
            </div>
          )}

          <p className="font-mono text-xs leading-relaxed text-slate-300">
            {entry.textPreview || '(Media-only payload)'}
          </p>
        </div>

        {/* Numbered Action Steps */}
        <div className="flex flex-col gap-2.5">
          <span className="font-mono text-xs font-medium uppercase tracking-wider text-slate-200">
            CONTAINMENT &amp; SAFE ACTION STEPS
          </span>
          <ol className="flex flex-col gap-2">
            {entry.actions.map((step, index) => (
              <li
                key={step}
                className="flex items-start gap-3 rounded-lg border border-[#00E5FF]/20 bg-[#040917]/80 p-3"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#00E5FF]/45 bg-[#00E5FF]/15 font-mono text-xs font-semibold text-[#00E5FF]">
                  {index + 1}
                </span>
                <span className="text-xs leading-relaxed text-slate-200">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Right 5 cols: Copyable Verification Script + Family Alert */}
      <aside className="flex flex-col gap-5 lg:col-span-5">
        <div className="hud-panel flex flex-col gap-4 p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MessageSquareQuote className="h-4.5 w-4.5 text-[#00E5FF]" />
              <h3 className="text-sm font-semibold text-white">
                Copyable Verification Script
              </h3>
            </div>
            <CopyButton textToCopy={verificationScript} label="Copy Script" />
          </div>
          <pre className="whitespace-pre-wrap rounded-lg border border-[#00E5FF]/20 bg-[#040917]/90 p-3.5 font-mono text-xs leading-relaxed text-slate-300">
            {verificationScript}
          </pre>
        </div>

        <div className="hud-panel flex flex-col gap-4 !border-[#8B5CF6]/35 p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BellRing className="h-4.5 w-4.5 text-[#8B5CF6]" />
              <h3 className="text-sm font-semibold text-white">
                Family &amp; Team Alert Broadcast
              </h3>
            </div>
            <CopyButton textToCopy={familyAlert} label="Copy Alert" />
          </div>
          <pre className="whitespace-pre-wrap rounded-lg border border-[#8B5CF6]/25 bg-[#040917]/90 p-3.5 font-mono text-xs leading-relaxed text-slate-300">
            {familyAlert}
          </pre>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-lg border border-[#00FF9D]/70 bg-[#00FF9D]/15 px-4 py-2.5 font-mono text-xs font-semibold text-[#00FF9D] shadow-[0_0_16px_rgba(0,255,157,0.22)] transition-all hover:bg-[#00FF9D] hover:text-[#020612]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Send Family SOS on WhatsApp</span>
          </a>
        </div>

        <div className="hud-panel flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-2">
            <FileWarning className="h-4 w-4 text-[#FFB800]" />
            <span className="font-mono text-xs text-slate-200">
              1930 Cybercrime Helpline Summary
            </span>
          </div>
          <CopyButton textToCopy={cybercrimeReport} label="Copy 1930 Cybercrime Report" />
        </div>

        <button
          type="button"
          onClick={(e) => onGoScanner?.(e)}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#00E5FF]/35 bg-[#040917]/90 px-4 py-3 font-mono text-xs font-medium text-slate-200 transition-all hover:border-[#00E5FF]/70 hover:text-[#00E5FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Scanner</span>
        </button>
      </aside>
    </div>
  )
}
