import { useEffect, useRef, useState } from 'react'
import {
  FileAudio,
  FileImage,
  FileVideo,
  Mic,
  RotateCcw,
  Square,
  UploadCloud,
  X,
} from 'lucide-react'
import { DEMO_PRESETS } from '../services/gemini'
import { convertRecordedBlobToFile, getSupportedAudioMimeType } from '../utils/audioRecorder'

const MAX_RECORDING_SECONDS = 15

function formatFileSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatTimer(seconds) {
  return `00:${String(seconds).padStart(2, '0')}`
}

function MediaIcon({ mimeType }) {
  if (mimeType?.startsWith('audio/')) return <FileAudio className="h-5 w-5 text-[#00E5FF]" />
  if (mimeType?.startsWith('video/')) return <FileVideo className="h-5 w-5 text-[#8B5CF6]" />
  if (mimeType?.startsWith('image/')) return <FileImage className="h-5 w-5 text-[#00E5FF]" />
  return <UploadCloud className="h-5 w-5 text-[#00E5FF]" />
}

export default function EvidencePanel({
  text,
  onTextChange,
  selectedFile,
  attachmentLabel,
  attachmentMeta,
  activePresetId,
  isScanning,
  onSelectFile,
  onClearAttachment,
  onLoadPreset,
  onReset,
}) {
  const fileInputRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const streamRef = useRef(null)
  const timerRef = useRef(null)
  const chunksRef = useRef([])

  const [isDragging, setIsDragging] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingSeconds, setRecordingSeconds] = useState(0)
  const [micError, setMicError] = useState('')

  const stopTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      clearTimer()
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop()
        } catch {
          // Ignore teardown errors
        }
      }
      stopTracks()
    }
  }, [])

  const stopRecording = () => {
    clearTimer()
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    setIsRecording(false)
  }

  const startRecording = async () => {
    setMicError('')

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setMicError('Live audio recording is not supported in this browser. Please upload an audio file instead.')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      chunksRef.current = []

      const mimeType = getSupportedAudioMimeType()
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream)

      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      recorder.onstop = async () => {
        clearTimer()
        stopTracks()
        setIsRecording(false)
        setRecordingSeconds(0)

        if (chunksRef.current.length === 0) return
        const rawBlob = new Blob(chunksRef.current, {
          type: recorder.mimeType || mimeType || 'audio/webm',
        })
        chunksRef.current = []

        const audioFile = await convertRecordedBlobToFile(rawBlob)
        onSelectFile(audioFile)
      }

      recorder.onerror = () => {
        clearTimer()
        stopTracks()
        setIsRecording(false)
        setRecordingSeconds(0)
        setMicError('Recording failed unexpectedly. Please upload an audio file instead.')
      }

      recorder.start(250)
      setIsRecording(true)
      setRecordingSeconds(0)

      let elapsed = 0
      timerRef.current = setInterval(() => {
        elapsed += 1
        setRecordingSeconds(elapsed)
        if (elapsed >= MAX_RECORDING_SECONDS) {
          stopRecording()
        }
      }, 1000)
    } catch (err) {
      stopTracks()
      setIsRecording(false)
      setRecordingSeconds(0)
      const errName = err?.name || ''
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setMicError(
          'Microphone permission was denied. Allow mic access in your browser settings or upload an audio file instead.',
        )
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setMicError('No microphone detected. Please connect a mic or upload an audio file instead.')
      } else {
        setMicError('Could not access microphone. Please upload an audio file instead.')
      }
    }
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (file) {
      setMicError('')
      onSelectFile(file)
    }
    event.target.value = ''
  }

  const handleDragOver = (event) => {
    event.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (event) => {
    event.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files?.[0]
    if (file) {
      setMicError('')
      onSelectFile(file)
    }
  }

  const hasAttachment = Boolean(selectedFile || attachmentLabel)
  const hasAnyInput = text.length > 0 || hasAttachment

  return (
    <section className="hud-panel flex h-full flex-col gap-3.5 p-5">
      <div className="flex items-center justify-between border-b border-[#00E5FF]/15 pb-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#00E5FF]/80">
            INGEST CHANNEL
          </span>
          <h2 className="text-base font-semibold tracking-tight text-white">Evidence Input</h2>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
          MAX 50MB
        </span>
      </div>

      {/* Dropzone with glowing square cyan/violet icon badges */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            fileInputRef.current?.click()
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`group cursor-pointer rounded-xl border border-dashed p-4 text-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/50 ${
          isDragging
            ? 'border-[#00E5FF] bg-[#0A1B3D]/90 shadow-[0_0_20px_rgba(0,229,255,0.28)]'
            : hasAttachment
              ? 'border-[#00E5FF]/55 bg-[#040917]/90'
              : 'border-[#00E5FF]/25 bg-[#040917]/80 hover:border-[#00E5FF]/60 hover:bg-[#081530]'
        }`}
      >
        <input
          ref={fileInputRef}
          accept="audio/*,video/*,image/*"
          className="hidden"
          type="file"
          onChange={handleFileChange}
        />

        {hasAttachment ? (
          <div className="flex items-center justify-between gap-3 text-left">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#00E5FF]/50 bg-[#081736] shadow-[0_0_16px_rgba(0,229,255,0.25)]">
                <MediaIcon mimeType={selectedFile?.type || attachmentMeta?.type} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-white">
                  {selectedFile ? selectedFile.name : attachmentLabel}
                </p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#00E5FF]">
                  {selectedFile
                    ? `${selectedFile.type || 'media'} • ${formatFileSize(selectedFile.size)}`
                    : `${attachmentMeta?.type || 'preset media'} • ${attachmentMeta?.sizeLabel || 'DEMO'}`}
                </p>
              </div>
            </div>

            <button
              type="button"
              aria-label="Remove attached file"
              onClick={(e) => {
                e.stopPropagation()
                onClearAttachment()
              }}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-slate-700 bg-[#0A152E] text-slate-400 transition-colors hover:border-[#FF2A5F]/60 hover:text-[#FF2A5F]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2.5">
            <div className="flex items-center justify-center gap-3">
              <div className="flex flex-col items-center gap-1">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#00E5FF]/55 bg-[#00E5FF]/15 text-[#00E5FF] shadow-[0_0_16px_rgba(0,229,255,0.3)]">
                  <FileAudio className="h-4.5 w-4.5" />
                </div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-[#00E5FF]">
                  Audio
                </span>
              </div>

              <div className="flex flex-col items-center gap-1">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#8B5CF6]/60 bg-[#8B5CF6]/15 text-[#A78BFA] shadow-[0_0_16px_rgba(139,92,246,0.32)]">
                  <FileVideo className="h-4.5 w-4.5" />
                </div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-[#A78BFA]">
                  Video
                </span>
              </div>

              <div className="flex flex-col items-center gap-1">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#00E5FF]/55 bg-[#00E5FF]/15 text-[#00E5FF] shadow-[0_0_16px_rgba(0,229,255,0.3)]">
                  <FileImage className="h-4.5 w-4.5" />
                </div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-[#00E5FF]">
                  Screen
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-100">
                Drop media or click to attach
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                WAV / MP3 / MP4 / PNG / JPG
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Record Live Audio (MediaRecorder, max 15s) */}
      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          disabled={isScanning}
          onClick={isRecording ? stopRecording : startRecording}
          className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 font-mono text-xs font-medium transition-all disabled:opacity-50 ${
            isRecording
              ? 'border-[#FF2A5F]/75 bg-[#FF2A5F]/15 text-[#FF2A5F] shadow-[0_0_18px_rgba(255,42,95,0.28)]'
              : 'border-[#00E5FF]/35 bg-[#040917]/90 text-[#00E5FF] hover:border-[#00E5FF]/70 hover:bg-[#091533]'
          }`}
        >
          <span className="flex items-center gap-2">
            {isRecording ? (
              <>
                <Mic className="h-4 w-4 animate-pulse text-[#FF2A5F]" />
                <span>Stop Recording</span>
              </>
            ) : (
              <>
                <Mic className="h-4 w-4 text-[#00E5FF]" />
                <span>Record Live Audio</span>
              </>
            )}
          </span>

          <span className="flex items-center gap-1.5 tabular-nums">
            {isRecording ? (
              <>
                <Square className="h-3 w-3 fill-current" />
                <span>
                  {formatTimer(recordingSeconds)} / {formatTimer(MAX_RECORDING_SECONDS)}
                </span>
              </>
            ) : (
              <span className="text-[10px] text-slate-400">MAX 15s</span>
            )}
          </span>
        </button>

        {micError && (
          <p
            role="alert"
            className="rounded-md border border-[#FF2A5F]/45 bg-[#FF2A5F]/10 px-2.5 py-1.5 font-mono text-[11px] leading-snug text-[#FF2A5F]"
          >
            {micError}
          </p>
        )}
      </div>

      {/* Text Paste Box */}
      <div className="flex flex-1 flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="evidence-text"
            className="font-mono text-[10px] font-medium uppercase tracking-wider text-slate-400"
          >
            MESSAGE / TRANSCRIPT
          </label>
          <span className="font-mono text-[10px] tabular-nums text-[#00E5FF]/80">
            {text.length} chars
          </span>
        </div>
        <textarea
          id="evidence-text"
          rows={4}
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="Paste suspicious SMS, email, voice transcript, or KYC URL..."
          className="w-full flex-1 resize-none rounded-lg border border-[#00E5FF]/25 bg-[#040917]/90 p-3 font-mono text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-[#00E5FF] focus:outline-none focus:ring-1 focus:ring-[#00E5FF]"
        />
      </div>

      {/* Preset Pills */}
      <div className="flex flex-col gap-2 pt-1">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            DEMO PRESETS
          </span>
          {hasAnyInput && (
            <button
              type="button"
              disabled={isScanning}
              onClick={onReset}
              className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-slate-400 transition-colors hover:text-[#00E5FF] disabled:opacity-50"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Clear</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {Object.values(DEMO_PRESETS).map((preset) => {
            const isActive = activePresetId === preset.id
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isScanning}
                onClick={() => onLoadPreset(preset.id)}
                className={`rounded-full border px-3 py-1.5 font-mono text-[11px] font-medium transition-all disabled:opacity-50 ${
                  isActive
                    ? 'border-[#00E5FF] bg-[#00E5FF]/20 text-[#00E5FF] shadow-[0_0_14px_rgba(0,229,255,0.3)]'
                    : 'border-[#8B5CF6]/40 bg-[#040917]/85 text-slate-200 hover:border-[#00E5FF]/60 hover:text-[#00E5FF]'
                }`}
              >
                {preset.label}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
