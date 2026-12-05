const PREFERRED_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/mp4',
]

export function getSupportedAudioMimeType() {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return ''
  }
  return PREFERRED_MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type)) || ''
}

function encodeWavFromAudioBuffer(audioBuffer) {
  const sampleRate = audioBuffer.sampleRate
  const channelData = audioBuffer.getChannelData(0)
  const numSamples = channelData.length
  const buffer = new ArrayBuffer(44 + numSamples * 2)
  const view = new DataView(buffer)

  const writeAscii = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i))
    }
  }

  writeAscii(0, 'RIFF')
  view.setUint32(4, 36 + numSamples * 2, true)
  writeAscii(8, 'WAVE')
  writeAscii(12, 'fmt ')
  view.setUint32(16, 16, true) // PCM header size
  view.setUint16(20, 1, true) // PCM format
  view.setUint16(22, 1, true) // Mono channel
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeAscii(36, 'data')
  view.setUint32(40, numSamples * 2, true)

  let offset = 44
  for (let i = 0; i < numSamples; i += 1) {
    const sample = Math.max(-1, Math.min(1, channelData[i]))
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true)
    offset += 2
  }

  return new Blob([buffer], { type: 'audio/wav' })
}

/**
 * Converts a recorded MediaRecorder Blob into a Gemini-compatible File
 * (16-bit PCM WAV when Web Audio decoding is available, otherwise normalized base MIME).
 */
export async function convertRecordedBlobToFile(blob) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  const AudioCtx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)

  if (AudioCtx) {
    const ctx = new AudioCtx()
    try {
      const arrayBuffer = await blob.arrayBuffer()
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer)
      const wavBlob = encodeWavFromAudioBuffer(audioBuffer)
      return new File([wavBlob], `live_audio_${timestamp}.wav`, { type: 'audio/wav' })
    } catch {
      // Fall back to normalized original container MIME if decoding fails
    } finally {
      ctx.close().catch(() => {})
    }
  }

  const baseMime = (blob.type || 'audio/webm').split(';')[0]
  const ext = baseMime.includes('mp4') ? 'mp4' : baseMime.includes('ogg') ? 'ogg' : 'webm'
  return new File([blob], `live_audio_${timestamp}.${ext}`, { type: baseMime })
}
