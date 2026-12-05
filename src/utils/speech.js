export function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}

export function speakText({ text, lang = 'en-IN', onEnd, onError }) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
    onError?.()
    return false
  }

  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang
    utterance.rate = 0.94
    utterance.pitch = 1

    const voices = window.speechSynthesis.getVoices?.() || []
    if (voices.length > 0) {
      const prefix = lang.split('-')[0].toLowerCase()
      const exactMatch = voices.find((v) => v.lang?.toLowerCase() === lang.toLowerCase())
      const prefixMatch = voices.find((v) => v.lang?.toLowerCase().startsWith(prefix))
      if (exactMatch) {
        utterance.voice = exactMatch
      } else if (prefixMatch) {
        utterance.voice = prefixMatch
      }
    }

    utterance.onend = () => onEnd?.()
    utterance.onerror = () => onError?.()
    window.speechSynthesis.speak(utterance)
    return true
  } catch {
    onError?.()
    return false
  }
}
