import { useCallback, useEffect, useRef, useState } from 'react'
import CalmModeScannerView from './components/CalmModeScannerView'
import CenterpieceCard from './components/CenterpieceCard'
import CyberBackdrop from './components/CyberBackdrop'
import EvidencePanel from './components/EvidencePanel'
import GlassTransition from './components/GlassTransition'
import HeaderBar from './components/HeaderBar'
import PlaybookView from './components/PlaybookView'
import ThreatLogView from './components/ThreatLogView'
import VerdictPanel from './components/VerdictPanel'
import { analyzeEvidence, DEMO_PRESETS } from './services/gemini'

const STORAGE_KEY = 'fraud-shield-threat-log'

function loadStoredLog() {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function mapVerdictToStatus(verdict) {
  if (verdict === 'SAFE') return 'safe'
  if (verdict === 'VERIFY') return 'verify'
  if (verdict === 'HIGH RISK') return 'high_risk'
  return 'idle'
}

function formatTimestamp() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export default function App() {
  const [activeView, setActiveView] = useState('scanner')
  const [shatterState, setShatterState] = useState(null)
  const shatterSeqRef = useRef(0)

  const [calmMode, setCalmMode] = useState(false)
  const [calmLang, setCalmLang] = useState('en')
  const [status, setStatus] = useState('idle')
  const [evidenceText, setEvidenceText] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [attachmentLabel, setAttachmentLabel] = useState('')
  const [attachmentMeta, setAttachmentMeta] = useState(null)
  const [activePresetId, setActivePresetId] = useState(null)
  const [result, setResult] = useState(null)

  const [threatLog, setThreatLog] = useState(loadStoredLog)
  const [playbookEntry, setPlaybookEntry] = useState(null)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threatLog.slice(0, 50)))
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [threatLog])

  const switchView = (nextView, event) => {
    if (nextView === activeView) return
    setActiveView(nextView)

    const hasPointerCoords =
      event && typeof event.clientX === 'number' && (event.clientX !== 0 || event.clientY !== 0)
    const x = hasPointerCoords ? event.clientX : window.innerWidth / 2
    const y = hasPointerCoords ? event.clientY : window.innerHeight / 2

    shatterSeqRef.current += 1
    setShatterState({ id: shatterSeqRef.current, x, y })
  }

  const handleShatterComplete = useCallback((completedId) => {
    setShatterState((current) => (current && current.id === completedId ? null : current))
  }, [])

  const handleTextChange = (value) => {
    setEvidenceText(value)
    if (activePresetId) {
      setActivePresetId(null)
    }
  }

  const handleSelectFile = (file) => {
    setSelectedFile(file)
    setAttachmentLabel('')
    setAttachmentMeta(null)
    setActivePresetId(null)
  }

  const handleClearAttachment = () => {
    setSelectedFile(null)
    setAttachmentLabel('')
    setAttachmentMeta(null)
    setActivePresetId(null)
  }

  const handleLoadPreset = (presetId) => {
    const preset = DEMO_PRESETS[presetId]
    if (!preset) return
    setActivePresetId(preset.id)
    setEvidenceText(preset.text)
    setSelectedFile(null)
    setAttachmentLabel(preset.attachmentName)
    setAttachmentMeta({
      type: preset.attachmentType,
      sizeLabel: preset.attachmentSizeLabel,
    })
    setResult(null)
    setStatus('idle')
  }

  const handleReset = () => {
    setEvidenceText('')
    setSelectedFile(null)
    setAttachmentLabel('')
    setAttachmentMeta(null)
    setActivePresetId(null)
    setResult(null)
    setStatus('idle')
  }

  const handleScan = async () => {
    if (!evidenceText.trim() && !selectedFile && !attachmentLabel) return
    setStatus('scanning')
    setResult(null)

    const analysis = await analyzeEvidence({
      text: evidenceText,
      file: selectedFile,
      attachmentLabel,
      attachmentMimeType: attachmentMeta?.type || '',
      presetId: activePresetId,
    })

    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: formatTimestamp(),
      attachmentName: selectedFile?.name || attachmentLabel || '',
      textPreview: evidenceText.trim(),
      ...analysis,
    }

    setResult(analysis)
    setPlaybookEntry(entry)
    setThreatLog((prev) => [entry, ...prev].slice(0, 50))
    setStatus(mapVerdictToStatus(analysis.verdict))
  }

  const handleInspectLogEntry = (entry, event) => {
    setPlaybookEntry(entry)
    switchView('playbook', event)
  }

  const handleClearLog = () => {
    setThreatLog([])
  }

  const canScan = Boolean(evidenceText.trim() || selectedFile || attachmentLabel)
  const hasAudioOrVideoAttached = Boolean(
    selectedFile?.type?.startsWith('audio/') ||
      selectedFile?.type?.startsWith('video/') ||
      attachmentMeta?.type?.startsWith('audio/') ||
      attachmentMeta?.type?.startsWith('video/'),
  )
  const activePlaybookEntry = playbookEntry || threatLog[0] || null

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-3 py-5 text-on-surface sm:px-6 sm:py-8">
      <CyberBackdrop />

      {/* 3D Glass Shatter Transition Overlay */}
      <GlassTransition shatter={shatterState} onComplete={handleShatterComplete} />

      {/* Outer Sci-Fi HUD Console Wrapper with Electric-Cyan Side-Wing Brackets */}
      <div className="relative w-full max-w-[1380px]">
        {/* Left Electric-Cyan Neon Side-Wing Bracket */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-1.5 bottom-12 top-12 z-30 hidden w-2 rounded-l-full bg-[#00E5FF] shadow-[0_0_30px_#00E5FF] md:block"
        >
          <div className="absolute -left-1 top-6 h-16 w-1 rounded-full bg-[#00E5FF] shadow-[0_0_18px_#00E5FF]" />
          <div className="absolute -left-1 bottom-6 h-16 w-1 rounded-full bg-[#00E5FF] shadow-[0_0_18px_#00E5FF]" />
        </div>

        {/* Right Electric-Cyan Neon Side-Wing Bracket */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-1.5 bottom-12 top-12 z-30 hidden w-2 rounded-r-full bg-[#00E5FF] shadow-[0_0_30px_#00E5FF] md:block"
        >
          <div className="absolute -right-1 top-6 h-16 w-1 rounded-full bg-[#00E5FF] shadow-[0_0_18px_#00E5FF]" />
          <div className="absolute -right-1 bottom-6 h-16 w-1 rounded-full bg-[#00E5FF] shadow-[0_0_18px_#00E5FF]" />
        </div>

        {/* Chamfered HUD Console Frame */}
        <div className="hud-console-frame relative overflow-hidden border-y border-[#00E5FF]/45">
          {/* Top 1px Cyan Circuit-Line Accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 z-30 flex items-center justify-between"
          >
            <span className="h-[2px] w-24 bg-[#00E5FF] shadow-[0_0_12px_#00E5FF]" />
            <span className="h-[1px] flex-1 bg-gradient-to-r from-[#00E5FF]/50 via-[#00E5FF]/20 to-[#00E5FF]/50" />
            <span className="h-[2px] w-24 bg-[#00E5FF] shadow-[0_0_12px_#00E5FF]" />
          </div>

          <HeaderBar
            status={status}
            activeView={activeView}
            onSelectView={switchView}
            logCount={threatLog.length}
            calmMode={calmMode}
            onToggleCalmMode={() => setCalmMode((prev) => !prev)}
          />

          <main className="relative px-4 py-5 sm:px-7 sm:py-6">
            {activeView === 'scanner' &&
              (calmMode ? (
                <CalmModeScannerView
                  text={evidenceText}
                  onTextChange={handleTextChange}
                  selectedFile={selectedFile}
                  attachmentLabel={attachmentLabel}
                  activePresetId={activePresetId}
                  status={status}
                  result={result}
                  calmLang={calmLang}
                  onChangeCalmLang={setCalmLang}
                  onSelectFile={handleSelectFile}
                  onClearAttachment={handleClearAttachment}
                  onLoadPreset={handleLoadPreset}
                  onReset={handleReset}
                  onScan={handleScan}
                  onOpenPlaybook={(e) => switchView('playbook', e)}
                />
              ) : (
                <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
                  {/* Left Column: Evidence Input */}
                  <div className="lg:col-span-4">
                    <EvidencePanel
                      text={evidenceText}
                      onTextChange={handleTextChange}
                      selectedFile={selectedFile}
                      attachmentLabel={attachmentLabel}
                      attachmentMeta={attachmentMeta}
                      activePresetId={activePresetId}
                      isScanning={status === 'scanning'}
                      onSelectFile={handleSelectFile}
                      onClearAttachment={handleClearAttachment}
                      onLoadPreset={handleLoadPreset}
                      onReset={handleReset}
                    />
                  </div>

                  {/* Center Column: Shield3D Centerpiece + Scan CTA + 3 Tiles */}
                  <div className="lg:col-span-4">
                    <CenterpieceCard
                      status={status}
                      latencyMs={result?.latencyMs ?? null}
                      engineSource={result?.engineSource ?? null}
                      canScan={canScan}
                      isScanning={status === 'scanning'}
                      calmMode={calmMode}
                      onScan={handleScan}
                    />
                  </div>

                  {/* Right Column: Threat Assessment Gauges + Stepper + Sparkline */}
                  <div className="lg:col-span-4">
                    <VerdictPanel
                      status={status}
                      result={result}
                      hasAudioOrVideo={result?.hasAudioOrVideo ?? hasAudioOrVideoAttached}
                      calmMode={calmMode}
                      onOpenPlaybook={(e) => switchView('playbook', e)}
                    />
                  </div>
                </div>
              ))}

            {activeView === 'playbook' && (
              <PlaybookView
                entry={activePlaybookEntry}
                calmMode={calmMode}
                calmLang={calmLang}
                onChangeCalmLang={setCalmLang}
                onGoScanner={(e) => switchView('scanner', e)}
              />
            )}

            {activeView === 'log' && (
              <ThreatLogView
                entries={threatLog}
                onInspectEntry={handleInspectLogEntry}
                onClearLog={handleClearLog}
                onGoScanner={(e) => switchView('scanner', e)}
              />
            )}
          </main>

          {/* Bottom 1px Cyan Circuit-Line Accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 bottom-0 z-30 flex items-center justify-between"
          >
            <span className="h-[2px] w-20 bg-[#00E5FF] shadow-[0_0_12px_#00E5FF]" />
            <span className="h-[1px] flex-1 bg-gradient-to-r from-[#00E5FF]/50 via-[#00E5FF]/20 to-[#00E5FF]/50" />
            <span className="h-[2px] w-20 bg-[#00E5FF] shadow-[0_0_12px_#00E5FF]" />
          </div>
        </div>
      </div>
    </div>
  )
}
