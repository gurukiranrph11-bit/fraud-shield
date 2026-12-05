import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Languages,
  Loader2,
  RotateCcw,
  ShieldAlert,
  UploadCloud,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { CALM_LANGUAGES, DEMO_PRESETS } from '../services/gemini'
import { speakText, stopSpeech } from '../utils/speech'

const CALM_BANNERS = {
  'HIGH RISK': {
    headline: 'STOP — LIKELY SCAM',
    containerClass:
      'border-2 border-[#FF2A5F]/80 bg-[#2A0714]/95 text-white shadow-[0_0_24px_rgba(255,42,95,0.22)]',
    badgeClass: 'bg-[#FF2A5F] text-white',
    Icon: ShieldAlert,
  },
  VERIFY: {
    headline: 'PAUSE & VERIFY',
    containerClass:
      'border-2 border-[#FFB800]/80 bg-[#261A03]/95 text-white shadow-[0_0_24px_rgba(255,184,0,0.2)]',
    badgeClass: 'bg-[#FFB800] text-[#05070E]',
    Icon: AlertTriangle,
  },
  SAFE: {
    headline: 'LOOKS SAFE',
    containerClass:
      'border-2 border-[#00FF9D]/75 bg-[#032417]/95 text-white shadow-[0_0_24px_rgba(0,255,157,0.18)]',
    badgeClass: 'bg-[#00FF9D] text-[#020612]',
    Icon: CheckCircle2,
  },
}

function normalizeMoves(nextMove, fallback) {
  if (Array.isArray(nextMove)) return nextMove.slice(0, 2)
  if (typeof nextMove === 'string' && nextMove.trim()) return [nextMove]
  return fallback
}

export default function CalmModeScannerView({
  text,
  onTextChange,
  selectedFile,
  attachmentLabel,
  activePresetId,
  status,
  result,
  calmLang = 'en',
  onChangeCalmLang,
  onSelectFile,
  onClearAttachment,
  onLoadPreset,
  onReset,
  onScan,
  onOpenPlaybook,
}) {
  const fileInputRef = useRef(null)
  const [isSpeaking, setIsSpeaking] = useState(false)

  useEffect(() => {
    return () => {
      stopSpeech()
    }
  }, [])

  const isScanning = status === 'scanning'
  const hasAttachment = Boolean(selectedFile || attachmentLabel)
  const canScan = !isScanning && (text.trim().length > 0 || hasAttachment)
  const hasAnyInput = text.length > 0 || hasAttachment

  const banner = result ? CALM_BANNERS[result.verdict] || CALM_BANNERS.VERIFY : null
  const BannerIcon = banner?.Icon

  const baseSummary = result?.calmSummary || result?.summary || ''
  const baseNextMoves =
    result?.nextMoves?.slice(0, 2) ||
    (result?.nextMovePrediction ? [result.nextMovePrediction] : [])
  const baseActions = result?.actions?.slice(0, 3) || []

  const localized =
    calmLang !== 'en' ? result?.calm_translations?.[calmLang] : null

  const displaySummary = localized?.summary || baseSummary
  const displayNextMoves = localized
    ? normalizeMoves(localized.next_move, baseNextMoves)
    : baseNextMoves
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
    if (!result) return

    if (isSpeaking) {
      stopSpeech()
      setIsSpeaking(false)
      return
    }

    const langConfig = CALM_LANGUAGES.find((l) => l.id === calmLang) || CALM_LANGUAGES[0]
    const movesText = displayNextMoves.length > 0 ? displayNextMoves.join(' ') : ''
    const stepsText =
      displayActions.length > 0
        ? displayActions.map((step, i) => `${i + 1}. ${step}`).join(' ')
        : ''

    const spokenContent =
      calmLang === 'en'
        ? `${banner?.headline || result.verdict}. ${displaySummary} What they will try next: ${movesText} Safe steps: ${stepsText}`
        : `${displaySummary} ${movesText} ${stepsText}`

    setIsSpeaking(true)
    speakText({
      text: spokenContent,
      lang: langConfig.speechLang,
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    })
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      {/* High-Contrast Single-Focus Input Card */}
      <section className="rounded-2xl border-2 border-[#00E5FF]/40 bg-[#081229]/95 p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-white">
              Check a Suspicious Message or Call
            </h1>
            <p className="mt-1 text-[18px] leading-snug text-slate-200">
              Try an example below, or paste a message you received.
            </p>
          </div>
          {hasAnyInput && (
            <button
              type="button"
              disabled={isScanning}
              onClick={() => {
                stopSpeech()
                setIsSpeaking(false)
                onReset()
              }}
              className="flex items-center gap-2 rounded-xl border border-slate-600 bg-[#040917] px-4 py-2 text-[16px] font-medium text-slate-200 hover:border-[#00E5FF] hover:text-white disabled:opacity-50"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Clear</span>
            </button>
          )}
        </div>

        {/* 3 Large India-Specific Demo Presets */}
        <div className="mt-5 flex flex-wrap gap-3">
          {Object.values(DEMO_PRESETS).map((preset) => {
            const isActive = activePresetId === preset.id
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isScanning}
                onClick={() => {
                  stopSpeech()
                  setIsSpeaking(false)
                  onLoadPreset(preset.id)
                }}
                className={`rounded-xl border-2 px-4 py-2.5 text-[16px] font-semibold transition-colors disabled:opacity-50 ${
                  isActive
                    ? 'border-[#00E5FF] bg-[#00E5FF]/20 text-white'
                    : 'border-slate-600 bg-[#040917] text-slate-100 hover:border-[#00E5FF]/70'
                }`}
              >
                {preset.label}
              </button>
            )
          })}
        </div>

        {/* Simple Text Paste Box (18px+) */}
        <div className="mt-5">
          <label
            htmlFor="calm-evidence-text"
            className="mb-2 block text-[18px] font-semibold text-white"
          >
            Message, Call Transcript, or SMS
          </label>
          <textarea
            id="calm-evidence-text"
            rows={4}
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            placeholder="Paste the message or describe what the caller is asking you to do..."
            className="w-full resize-none rounded-xl border-2 border-[#00E5FF]/35 bg-[#040917] p-4 text-[18px] leading-relaxed text-white placeholder:text-slate-400 focus:border-[#00E5FF] focus:outline-none"
          />
        </div>

        {/* Simple File Attach + Big Primary Check Button */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              accept="audio/*,video/*,image/*"
              className="hidden"
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onSelectFile(file)
                e.target.value = ''
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 rounded-xl border border-[#00E5FF]/45 bg-[#040917] px-4 py-3 text-[16px] font-medium text-[#00E5FF] hover:bg-[#0D1A36]"
            >
              <UploadCloud className="h-5 w-5" />
              <span>{hasAttachment ? 'Change File' : 'Attach Audio / Screenshot'}</span>
            </button>

            {hasAttachment && (
              <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-[#040917] px-3 py-2 text-[15px] text-slate-200">
                <span className="max-w-[180px] truncate">
                  {selectedFile ? selectedFile.name : attachmentLabel}
                </span>
                <button
                  type="button"
                  aria-label="Remove attached file"
                  onClick={onClearAttachment}
                  className="text-slate-400 hover:text-[#FF2A5F]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!canScan || isScanning}
            onClick={() => {
              stopSpeech()
              setIsSpeaking(false)
              onScan()
            }}
            className="flex items-center justify-center gap-2.5 rounded-xl bg-[#00E5FF] px-7 py-3.5 text-[18px] font-bold text-[#020612] transition-colors hover:bg-[#67FFFF] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isScanning ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Checking Safely…</span>
              </>
            ) : (
              <span>Scan for Fraud</span>
            )}
          </button>
        </div>
      </section>

      {/* Scanning Reassurance State */}
      {isScanning && (
        <section className="rounded-2xl border-2 border-[#00E5FF]/50 bg-[#081229]/95 p-7 text-center">
          <p className="text-[22px] font-bold text-[#00E5FF]">
            Checking this carefully for you…
          </p>
          <p className="mt-2 text-[18px] text-slate-200">
            Do not rush or send any money while we check.
          </p>
        </section>
      )}

      {/* Calm Verdict Output Card (Instant 0ms Hindi/Kannada switching) */}
      {result && !isScanning && banner && (
        <section className={`rounded-2xl p-6 sm:p-7 ${banner.containerClass}`}>
          {/* Giant Unmistakable Banner + Read Aloud Button */}
          <div className="flex flex-col gap-4 border-b border-white/15 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${banner.badgeClass}`}
              >
                <BannerIcon className="h-7 w-7" />
              </div>
              <h2 className="text-[24px] font-extrabold tracking-tight text-white sm:text-[28px]">
                {banner.headline}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleToggleSpeech}
              className="flex items-center justify-center gap-2 rounded-xl border-2 border-white/40 bg-[#040917]/80 px-5 py-3 text-[18px] font-bold text-white transition-colors hover:border-[#00E5FF] hover:text-[#00E5FF]"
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

          {/* Instant Regional Language Pills (Calm Mode ONLY) */}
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

          {/* Calm 2-sentence plain-English (or Hindi/Kannada) summary */}
          <p className="mt-5 text-[20px] font-medium leading-relaxed text-white">
            {displaySummary}
          </p>

          {/* What They Will Try Next warning box (top 2 predicted moves) */}
          {displayNextMoves.length > 0 && (
            <div className="mt-6 rounded-xl border-2 border-[#FFB800]/65 bg-[#040917]/85 p-5">
              <h3 className="text-[20px] font-bold text-[#FFB800]">
                What They Will Try Next
              </h3>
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

          {/* 3 Big Numbered Steps */}
          <div className="mt-6">
            <h3 className="mb-3 text-[20px] font-bold text-white">
              What To Do Right Now
            </h3>
            <ol className="flex flex-col gap-3">
              {displayActions.map((step, idx) => (
                <li
                  key={`${idx}-${step}`}
                  className="flex items-start gap-4 rounded-xl border border-white/20 bg-[#040917]/85 p-4"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#00E5FF] text-[18px] font-extrabold text-[#020612]">
                    {idx + 1}
                  </span>
                  <span className="text-[18px] leading-relaxed text-white">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {onOpenPlaybook && (
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={(e) => onOpenPlaybook(e)}
                className="flex items-center gap-2 rounded-xl border border-[#00E5FF]/60 bg-[#040917]/90 px-5 py-3 text-[17px] font-semibold text-[#00E5FF] hover:bg-[#0B1733]"
              >
                <span>View Full Playbook</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
