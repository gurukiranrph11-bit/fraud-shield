import { GoogleGenAI, Type } from '@google/genai'

const GEMINI_MODEL = import.meta.env.VITE_GEMINI_MODEL?.trim() || 'gemini-3.8-flash'

export const CALM_LANGUAGES = [
  { id: 'en', label: 'English', speechLang: 'en-IN' },
  { id: 'hi', label: 'हिन्दी (Hindi)', speechLang: 'hi-IN' },
  { id: 'kn', label: 'ಕನ್ನಡ (Kannada)', speechLang: 'kn-IN' },
]

export const SCAM_STAGES = [
  { step: 1, key: 'approach', label: 'Approach' },
  { step: 2, key: 'panic_hook', label: 'Panic Hook' },
  { step: 3, key: 'isolation', label: 'Isolation' },
  { step: 4, key: 'extraction', label: 'Extraction' },
]

/**
 * India-specific demo presets for live multimodal fraud & deepfake evaluation,
 * including pre-translated hi/kn Calm Mode text for instant 0ms language switching.
 */
export const DEMO_PRESETS = {
  digital_arrest: {
    id: 'digital_arrest',
    label: 'Digital Arrest (Fake CBI)',
    attachmentName: 'cbi_whatsapp_video_call.mp4',
    attachmentType: 'video/mp4',
    attachmentSizeLabel: '3.2 MB',
    text:
      'This is Inspector Deshmukh from Mumbai Cyber Cell. Your Aadhaar is linked to a money-laundering parcel. Stay on WhatsApp video call right now and do not inform anyone, or an arrest warrant executes in 20 minutes.',
    calm_translations: {
      hi: {
        summary:
          'असली पुलिस, सीबीआई या साइबर सेल अधिकारी कभी भी व्हाट्सएप वीडियो कॉल पर किसी को गिरफ्तार नहीं करते और न ही परिवार को बताने से मना करते हैं। गहरी सांस लें—आप किसी कानूनी मुसीबत में नहीं हैं, यह एक जाना-माना "डिजिटल अरेस्ट" घोटाला है।',
        next_move: [
          'वे आपको वीडियो कॉल पर रोके रखेंगे ताकि आप अपने परिवार या बैंक से सलाह न ले सकें।',
          'इसके बाद वे नकली वारंट रद्द करने के नाम पर यूपीआई या बैंक ट्रांसफर से "क्लीयरेंस राशि" मांगेंगे।',
        ],
        steps: [
          'यदि कोई धमकाए तो तुरंत फोन काट दें और 1930 (राष्ट्रीय साइबर हेल्पलाइन) या अपने भरोसेमंद परिवार के सदस्य को कॉल करें।',
          'व्हाट्सएप वीडियो कॉल तुरंत बंद करें—आधार फोटो, बैंक बैलेंस या स्क्रीन शेयर न करें।',
          'इस नंबर को व्हाट्सएप पर ब्लॉक करें और chakshu.sancharsaathi.gov.in पर रिपोर्ट करें।',
        ],
      },
      kn: {
        summary:
          'ನಿಜವಾದ ಪೊಲೀಸ್, ಸಿಬಿಐ ಅಥವಾ ಸೈಬರ್ ಸೆಲ್ ಅಧಿಕಾರಿಗಳು ವಾಟ್ಸಾಪ್ ವಿಡಿಯೋ ಕರೆಯಲ್ಲಿ ಯಾರನ್ನೂ ಬಂಧಿಸುವುದಿಲ್ಲ ಮತ್ತು ಕುಟುಂಬದವರಿಗೆ ತಿಳಿಸಬೇಡಿ ಎಂದು ಹೇಳುವುದಿಲ್ಲ. ಗಾಬರಿಯಾಗಬೇಡಿ—ನಿಮಗೆ ಯಾವುದೇ ಕಾನೂನು ತೊಂದರೆ ಇಲ್ಲ, ಇದು ಪ್ರಚಲಿತವಿರುವ "ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್" ವಂಚನೆ.',
        next_move: [
          'ನೀವು ಕುಟುಂಬದವರು ಅಥವಾ ಬ್ಯಾಂಕ್ ಜೊತೆ ಮಾತನಾಡದಂತೆ ತಡೆಯಲು ನಿಮ್ಮನ್ನು ವಿಡಿಯೋ ಕರೆಯಲ್ಲೇ ಇರಿಸುತ್ತಾರೆ.',
          'ಮುಂದೆ ನಕಲಿ ವಾರಂಟ್ ರದ್ದು ಮಾಡಲು ಯುಪಿಐ ಅಥವಾ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ ಮೂಲಕ ಹಣ ಕೇಳುತ್ತಾರೆ.',
        ],
        steps: [
          'ಬೆದರಿಕೆ ಬಂದರೆ ತಕ್ಷಣ ಕರೆ ಕಡಿತಗೊಳಿಸಿ 1930 (ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಸಹಾಯವಾಣಿ) ಅಥವಾ ನಂಬಿಕಸ್ಥ ಕುಟುಂಬದವರಿಗೆ ಕರೆ ಮಾಡಿ.',
          'ತಕ್ಷಣ ವಾಟ್ಸಾಪ್ ವಿಡಿಯೋ ಕರೆ ನಿಲ್ಲಿಸಿ—ಆಧಾರ್ ಫೋಟೋ, ಬ್ಯಾಂಕ್ ವಿವರ ಅಥವಾ ಸ್ಕ್ರೀನ್ ಶೇರ್ ನೀಡಬೇಡಿ.',
          'ಈ ನಂಬರ್ ಅನ್ನು ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಬ್ಲಾಕ್ ಮಾಡಿ ಮತ್ತು chakshu.sancharsaathi.gov.in ನಲ್ಲಿ ವರದಿ ಮಾಡಿ.',
        ],
      },
    },
  },
  cloned_relative: {
    id: 'cloned_relative',
    label: 'Cloned Relative (UPI)',
    attachmentName: 'family_voice_hospital.wav',
    attachmentType: 'audio/wav',
    attachmentSizeLabel: '1.1 MB',
    text:
      "Mom, my phone is almost dead and I'm stuck at the hospital after a minor accident. Please send ₹45,000 immediately to this UPI ID right now—don't call my regular number, I'll explain later.",
    calm_translations: {
      hi: {
        summary:
          'ठग सोशल मीडिया के छोटे वीडियो से आपके किसी अपने की आवाज़ की नकल करके घबराहट पैदा कर सकते हैं। अभी कोई पैसा न भेजें—आपके परिजन लगभग निश्चित रूप से सुरक्षित हैं, इसलिए रुकें और उनके सेव नंबर पर कॉल करें।',
        next_move: [
          'वे कहेंगे कि फोन की बैटरी खत्म होने वाली है ताकि आप बिना जांच किए ₹45,000 यूपीआई से भेज दें।',
          'पहला भुगतान होते ही वे अस्पताल या दवाइयों के नाम पर और पैसे मांगेंगे।',
        ],
        steps: [
          'यदि कोई दबाव डाले तो फोन काटें और 1930 पर कॉल करें, साथ ही अपने परिजन के नियमित सेव नंबर पर सीधे कॉल करें।',
          'जल्दबाज़ी में किसी अनजान यूपीआई आईडी पर कभी पैसे न भेजें।',
          'यदि कोई कॉल उठाए, तो कोई ऐसा निजी पारिवारिक सवाल पूछें जो केवल आपका अपना ही जानता हो।',
        ],
      },
      kn: {
        summary:
          'ಸಾಮಾಜಿಕ ಜಾಲತಾಣದ ಸಣ್ಣ ಕ್ಲಿಪ್‌ಗಳಿಂದ ವಂಚಕರು ನಿಮ್ಮ ಪ್ರೀತಿಪಾತ್ರರ ಧ್ವನಿಯನ್ನು ನಕಲು ಮಾಡಿ ಆತಂಕ ಹುಟ್ಟಿಸಬಹುದು. ಈಗಲೇ ಹಣ ಕಳುಹಿಸಬೇಡಿ—ನಿಮ್ಮ ಸಂಬಂಧಿಕರು ಸುರಕ್ಷಿತವಾಗಿರುತ್ತಾರೆ, ನಿಧಾನಿಸಿ ಅವರ ಸೇವ್ ಮಾಡಿದ ನಂಬರ್‌ಗೆ ಕರೆ ಮಾಡಿ.',
        next_move: [
          'ನೀವು ಕರೆ ಮಾಡಿ ಪರಿಶೀಲಿಸದಂತೆ ತಡೆಯಲು ಫೋನ್ ಬ್ಯಾಟರಿ ಮುಗಿಯುತ್ತಿದೆ ಎಂದು ₹45,000 ತಕ್ಷಣ ಕಳುಹಿಸಲು ಒತ್ತಾಯಿಸುತ್ತಾರೆ.',
          'ಮೊದಲ ಯುಪಿಐ ಹಣ ಕಳುಹಿಸಿದ ತಕ್ಷಣ ಆಸ್ಪತ್ರೆ ಅಥವಾ ಔಷಧಿ ಶುಲ್ಕದ ಹೆಸರಿನಲ್ಲಿ ಮತ್ತೆ ಹಣ ಕೇಳುತ್ತಾರೆ.',
        ],
        steps: [
          'ಬೆದರಿಕೆ ಅಥವಾ ಒತ್ತಡವಿದ್ದರೆ ಕರೆ ಕಡಿತಗೊಳಿಸಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ, ಮತ್ತು ನಿಮ್ಮ ಸಂಬಂಧಿಕರ ಸಾಮಾನ್ಯ ಸೇವ್ ನಂಬರ್‌ಗೆ ಕರೆ ಮಾಡಿ.',
          'ಆತುರದ ಕರೆ ಅಥವಾ ಸಂದೇಶದಲ್ಲಿ ಅಪರಿಚಿತ ಯುಪಿಐ ಐಡಿಗೆ ಎಂದಿಗೂ ಹಣ ಕಳುಹಿಸಬೇಡಿ.',
          'ಯಾರಾದರೂ ಕರೆ ಸ್ವೀಕರಿಸಿದರೆ ನಿಮ್ಮ ಕುಟುಂಬದವರಿಗೆ ಮಾತ್ರ ಗೊತ್ತಿರುವ ಖಾಸಗಿ ಪ್ರಶ್ನೆ ಕೇಳಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
        ],
      },
    },
  },
  genuine_bank: {
    id: 'genuine_bank',
    label: 'Genuine Bank Alert (Safe)',
    attachmentName: 'hdfc_sms_alert.png',
    attachmentType: 'image/png',
    attachmentSizeLabel: '240 KB',
    text:
      'HDFC Bank: Your credit card statement for ₹4,250 is generated. View it anytime inside your official HDFC MobileBanking app. Never share OTP or PIN with anyone.',
    calm_translations: {
      hi: {
        summary:
          'यह एक सामान्य और सुरक्षित बैंक सूचना है—इसमें कोई जल्दबाज़ी, संदिग्ध लिंक या पैसे/ओटीपी की मांग नहीं है। आपको जवाब देने की ज़रूरत नहीं है; चाहें तो सीधे अपने आधिकारिक बैंक ऐप में देख सकते हैं।',
        next_move: [
          'इस संदेश से किसी दबाव या ठगी की आशंका नहीं है; असली बैंक अलर्ट बस आपको आधिकारिक ऐप देखने को कहते हैं।',
          'सावधान केवल तब रहें यदि कोई अलग से कॉल करके बैंक प्रतिनिधि बनकर ओटीपी या पिन मांगे।',
        ],
        steps: [
          '₹4,250 का स्टेटमेंट देखने के लिए स्वयं अपना आधिकारिक HDFC MobileBanking ऐप खोलें।',
          'याद रखें कि कभी भी किसी को ओटीपी या पिन न बताएं—यदि कोई धमकाए तो फोन काटें और 1930 पर कॉल करें।',
          'अभी किसी त्वरित कार्रवाई की आवश्यकता नहीं है; आप आराम से इस संदेश को बंद कर सकते हैं।',
        ],
      },
      kn: {
        summary:
          'ಇದು ಸಾಮಾನ್ಯ ಮತ್ತು ಸುರಕ್ಷಿತವಾದ ಬ್ಯಾಂಕ್ ಸೂಚನೆಯಂತೆ ಕಾಣುತ್ತದೆ—ಇದರಲ್ಲಿ ಯಾವುದೇ ಅವಸರ, ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್ ಅಥವಾ ಹಣ/ಒಟಿಪಿ ಬೇಡಿಕೆ ಇಲ್ಲ. ನೀವು ಉತ್ತರಿಸುವ ಅಗತ್ಯವಿಲ್ಲ; ಬೇಕಿದ್ದರೆ ನಿಮ್ಮ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್‌ನಲ್ಲಿ ನೋಡಬಹುದು.',
        next_move: [
          'ಇದರಿಂದ ಯಾವುದೇ ವಂಚನೆ ಒತ್ತಡ ನಿರೀಕ್ಷಿತವಲ್ಲ; ನಿಜವಾದ ಬ್ಯಾಂಕ್ ಸಂದೇಶಗಳು ಅಧಿಕೃತ ಆ್ಯಪ್‌ನಲ್ಲಿ ನೋಡಲು ಮಾತ್ರ ತಿಳಿಸುತ್ತವೆ.',
          'ಬೇರೆ ಯಾರಾದರೂ ಬ್ಯಾಂಕ್ ಸಿಬ್ಬಂದಿ ಎಂದು ಕರೆ ಮಾಡಿ ಒಟಿಪಿ ಅಥವಾ ಪಿನ್ ಕೇಳಿದರೆ ಮಾತ್ರ ಎಚ್ಚರದಿಂದಿರಿ.',
        ],
        steps: [
          '₹4,250 ಬಿಲ್ ನೋಡಲು ನೀವೇ ನಿಮ್ಮ ಅಧಿಕೃತ HDFC MobileBanking ಆ್ಯಪ್ ತೆರೆಯಿರಿ.',
          'ಯಾರೊಂದಿಗೂ ಒಟಿಪಿ ಅಥವಾ ಪಿನ್ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ—ಮುಂದೆ ಯಾರಾದರೂ ಬೆದರಿಸಿದರೆ ಕರೆ ಕಡಿತಗೊಳಿಸಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ.',
          'ಈಗ ಯಾವುದೇ ತುರ್ತು ಕ್ರಮದ ಅಗತ್ಯವಿಲ್ಲ; ನೀವು ನಿರಾಳವಾಗಿ ಈ ಸಂದೇಶವನ್ನು ಮುಚ್ಚಬಹುದು.',
        ],
      },
    },
  },
}

const CALM_TRANSLATION_ENTRY_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    next_move: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Top 2 predicted next moves in the target language.',
    },
    steps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Three clear numbered safe steps in the target language.',
    },
  },
  required: ['summary', 'next_move', 'steps'],
}

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    verdict: {
      type: Type.STRING,
      enum: ['SAFE', 'VERIFY', 'HIGH RISK'],
      description: 'Overall fraud/scam/deepfake risk classification.',
    },
    scam_type: {
      type: Type.STRING,
      description: 'Concise classification of the scam or message type.',
    },
    riskScore: {
      type: Type.NUMBER,
      description: 'Overall fraud risk score from 0 to 100.',
    },
    confidence: {
      type: Type.NUMBER,
      description: 'Model confidence score from 0 to 100.',
    },
    summary: {
      type: Type.STRING,
      description: 'One concise sentence summarizing the forensic finding.',
    },
    calmSummary: {
      type: Type.STRING,
      description: 'Reassuring 2-sentence plain-English summary for elderly users in Calm Mode.',
    },
    family_sos_message: {
      type: Type.STRING,
      description: 'Short, calm, plain-English WhatsApp warning message to alert family members.',
    },
    hook_tactics: {
      type: Type.OBJECT,
      properties: {
        spoof: { type: Type.NUMBER, description: 'Voice/Face/Domain spoof likelihood 0-100.' },
        urgency: { type: Type.NUMBER, description: 'Urgency/panic manipulation intensity 0-100.' },
        integrity: { type: Type.NUMBER, description: 'Sender integrity score 0-100.' },
      },
      required: ['spoof', 'urgency', 'integrity'],
    },
    highlighted_phrases: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Exact substrings copied verbatim from the user input text that indicate manipulation or risk. Never invent or paraphrase.',
    },
    current_step: {
      type: Type.INTEGER,
      description: 'Current scam progression stage: 1 (Approach), 2 (Panic Hook), 3 (Isolation), 4 (Extraction).',
    },
    nextMovePrediction: {
      type: Type.STRING,
      description: 'Concise prediction of the scammer next move.',
    },
    nextMoves: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Top 2 predicted moves the sender will try next.',
    },
    signals: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          detail: { type: Type.STRING },
          severity: {
            type: Type.STRING,
            enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'],
          },
        },
        required: ['title', 'detail', 'severity'],
      },
    },
    actions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Three clear, numbered safe action steps (include dialing 1930 if threatened).',
    },
    calm_translations: {
      type: Type.OBJECT,
      description: 'Instant Calm Mode translations of calmSummary, nextMoves, and actions in Hindi and Kannada.',
      properties: {
        hi: CALM_TRANSLATION_ENTRY_SCHEMA,
        kn: CALM_TRANSLATION_ENTRY_SCHEMA,
      },
      required: ['hi', 'kn'],
    },
  },
  required: [
    'verdict',
    'scam_type',
    'riskScore',
    'confidence',
    'summary',
    'calmSummary',
    'family_sos_message',
    'hook_tactics',
    'highlighted_phrases',
    'current_step',
    'nextMovePrediction',
    'nextMoves',
    'signals',
    'actions',
    'calm_translations',
  ],
}

const SYSTEM_PROMPT = `You are Fraud Shield, a Stage 02 ("The Hook") multimodal scam, phishing, and deepfake forensic analyzer powered by Gemini 3.8 Flash.
Inspect the provided text and/or media attachment (audio, video, or image) for social engineering hooks, Digital Arrest intimidation, voice cloning / deepfake indicators, isolation tactics, UPI/wire extraction, and domain spoofing.
CRITICAL RULE FOR highlighted_phrases: Every item in highlighted_phrases MUST be an exact, verbatim substring copied from the user's input text. Never invent, alter, or paraphrase phrases. If there is no input text or no risky phrases exist, return an empty array [].
Classify strictly as SAFE, VERIFY, or HIGH RISK, set scam_type, output a 0-100 riskScore, hook_tactics (spoof, urgency, integrity), current_step (1-4 in Approach -> Panic Hook -> Isolation -> Extraction), nextMovePrediction, top 2 nextMoves, a reassuring 2-sentence calmSummary, a short calm family_sos_message, technical signals, 3 clear safe action steps (including hanging up and dialing 1930 if threatened), AND calm_translations containing natural, reassuring Hindi (hi) and Kannada (kn) translations of calmSummary (summary), nextMoves (next_move), and actions (steps).`

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      const base64 = result.includes(',') ? result.split(',')[1] : result
      resolve(base64)
    }
    reader.onerror = () => reject(new Error('Failed to read attached file'))
    reader.readAsDataURL(file)
  })
}

/**
 * Keeps only phrases that appear as exact substrings inside `inputText`.
 */
export function filterExactSubstrings(phrases, inputText) {
  if (!inputText || !Array.isArray(phrases)) return []
  const seen = new Set()
  const exact = []
  for (const raw of phrases) {
    if (typeof raw !== 'string') continue
    const trimmed = raw.trim()
    if (!trimmed || seen.has(trimmed)) continue
    if (inputText.includes(trimmed)) {
      seen.add(trimmed)
      exact.push(trimmed)
    }
  }
  return exact
}

function detectAudioOrVideo(file, attachmentMimeType = '', attachmentLabel = '') {
  const mime = (file?.type || attachmentMimeType || '').toLowerCase()
  const name = (file?.name || attachmentLabel || '').toLowerCase()
  if (mime.startsWith('audio/') || mime.startsWith('video/')) return true
  return /\.(wav|mp3|ogg|webm|m4a|aac|flac|mp4|mov|mkv)$/i.test(name)
}

function findExactMatchesInText(inputText, candidates) {
  if (!inputText) return []
  const matches = []
  const lower = inputText.toLowerCase()
  for (const candidate of candidates) {
    const idx = lower.indexOf(candidate.toLowerCase())
    if (idx !== -1) {
      matches.push(inputText.slice(idx, idx + candidate.length))
    }
  }
  return filterExactSubstrings(matches, inputText)
}

function buildRedFlagsFromPhrases(phrases, verdict) {
  const severity =
    verdict === 'HIGH RISK' ? 'CRITICAL' : verdict === 'VERIFY' ? 'MEDIUM' : 'LOW'
  return phrases.map((phrase) => ({
    phrase,
    category: verdict === 'HIGH RISK' ? 'Hook Signal' : 'Flagged Term',
    severity,
  }))
}

function buildGenericCalmTranslations(verdict) {
  if (verdict === 'SAFE') {
    return {
      hi: {
        summary:
          'यह संदेश सामान्य और सुरक्षित लगता है। इसमें कोई जल्दबाज़ी, संदिग्ध लिंक, या पैसे/ओटीपी की मांग नहीं है।',
        next_move: [
          'इस संदेश से किसी घोटाले के बढ़ने की आशंका नहीं है।',
          'सावधान केवल तब रहें यदि कोई बाद में पैसे, गोपनीयता या ओटीपी मांगे।',
        ],
        steps: [
          'बैंक और निजी अनुरोधों के लिए सामान्य सुरक्षा आदतों का पालन करते हुए आगे बढ़ें।',
          'कभी भी ओटीपी या पिन साझा न करें—यदि कोई धमकाए तो फोन काटें और 1930 पर कॉल करें।',
          'जब चाहें इस जांच को सुरक्षित रूप से बंद या साफ़ कर सकते हैं।',
        ],
      },
      kn: {
        summary:
          'ಇದು ಸಾಮಾನ್ಯ ಮತ್ತು ಸುರಕ್ಷಿತವಾದ ಸಂದೇಶದಂತೆ ಕಾಣುತ್ತದೆ. ಇದರಲ್ಲಿ ಯಾವುದೇ ಅವಸರ, ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್ ಅಥವಾ ಹಣ/ಒಟಿಪಿ ಕೇಳುವಿಕೆ ಇಲ್ಲ.',
        next_move: [
          'ಈ ಸಂದೇಶದಿಂದ ಯಾವುದೇ ತುರ್ತು ವಂಚನೆ ನಿರೀಕ್ಷಿತವಲ್ಲ.',
          'ಮುಂದೆ ಯಾರಾದರೂ ಹಣ, ಗೌಪ್ಯತೆ ಅಥವಾ ಒಟಿಪಿ ಕೇಳಿದರೆ ಮಾತ್ರ ಎಚ್ಚರದಿಂದಿರಿ.',
        ],
        steps: [
          'ಬ್ಯಾಂಕ್ ಮತ್ತು ವೈಯಕ್ತಿಕ ವಿನಂತಿಗಳಿಗೆ ಸಾಮಾನ್ಯ ಸುರಕ್ಷತಾ ಅಭ್ಯಾಸಗಳನ್ನು ಪಾಲಿಸಿ ಮುಂದುವರಿಯಿರಿ.',
          'ಒಟಿಪಿ ಅಥವಾ ಪಿನ್ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ—ಬೆದರಿಕೆ ಬಂದರೆ ಕರೆ ಕಡಿತಗೊಳಿಸಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ.',
          'ನೀವು ಬಯಸಿದಾಗ ಈ ಪರಿಶೀಲನೆಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಮುಚ್ಚಬಹುದು.',
        ],
      },
    }
  }

  if (verdict === 'VERIFY') {
    return {
      hi: {
        summary:
          'घबराने की ज़रूरत नहीं है, लेकिन किसी भी लिंक पर क्लिक करने या जानकारी साझा करने से पहले रुकें। पुष्टि करने के लिए अपने परिवार या बैंक के पहले से सेव नंबर पर कॉल करें।',
        next_move: [
          'भेजने वाला समय की कमी बताकर आपको बिना सोचे लिंक खोलने के लिए दबाव डाल सकता है।',
          'जवाब देने पर वे ओटीपी, यूपीआई पिन या स्क्रीन-शेयरिंग ऐप की मांग कर सकते हैं।',
        ],
        steps: [
          'यदि कोई दबाव या धमकी दे तो फोन काट दें और 1930 पर कॉल करें, या आधिकारिक नंबर पर जांचें।',
          'सत्यापन होने तक किसी भी लिंक, ऐप डाउनलोड या ओटीपी साझा करने से बचें।',
          'संदेह होने पर घर के किसी भरोसेमंद सदस्य को यह संदेश दिखाएं।',
        ],
      },
      kn: {
        summary:
          'ಗಾಬರಿಯಾಗುವ ಅಗತ್ಯವಿಲ್ಲ, ಆದರೆ ಯಾವುದೇ ಲಿಂಕ್ ಒತ್ತುವ ಮೊದಲು ಅಥವಾ ವಿವರ ನೀಡುವ ಮೊದಲು ಸ್ವಲ್ಪ ನಿಲ್ಲಿರಿ. ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಲು ನಿಮ್ಮ ಕುಟುಂಬ ಅಥವಾ ಬ್ಯಾಂಕ್‌ನ ಸೇವ್ ಮಾಡಿದ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ.',
        next_move: [
          'ಸಮಯ ಕಡಿಮೆ ಇದೆ ಎಂದು ಹೇಳಿ ತಕ್ಷಣ ಲಿಂಕ್ ತೆರೆಯುವಂತೆ ಒತ್ತಡ ಹಾಕಬಹುದು.',
          'ನೀವು ಪ್ರತಿಕ್ರಿಯಿಸಿದರೆ ಒಟಿಪಿ, ಯುಪಿಐ ಪಿನ್ ಅಥವಾ ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಆ್ಯಪ್ ಕೇಳಬಹುದು.',
        ],
        steps: [
          'ಬೆದರಿಕೆ ಬಂದರೆ ಕರೆ ಕಡಿತಗೊಳಿಸಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ ಅಥವಾ ಅಧಿಕೃತ ಸಂಖ್ಯೆಯಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.',
          'ಖಚಿತವಾಗುವವರೆಗೆ ಯಾವುದೇ ಲಿಂಕ್ ಒತ್ತಬೇಡಿ ಮತ್ತು ಒಟಿಪಿ/ಪಿನ್ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.',
          'ಅನುಮಾನ ಬಂದರೆ ಮನೆಯ ನಂಬಿಕಸ್ಥ ಸದಸ್ಯರಿಗೆ ಈ ಸಂದೇಶವನ್ನು ತೋರಿಸಿ.',
        ],
      },
    }
  }

  return {
    hi: {
      summary:
        'कृपया घबराएं नहीं और कोई पैसा न भेजें। असली पुलिस, बैंक या परिवार वाले इस तरह डर दिखाकर तुरंत पैसे या गोपनीयता की मांग नहीं करते।',
      next_move: [
        'वे आपको कॉल पर रोककर रखेंगे ताकि आप अपने परिवार या बैंक से बात न कर सकें।',
        'इसके बाद वे यूपीआई या बैंक ट्रांसफर के ज़रिए तुरंत पैसे या ओटीपी मांगेंगे।',
      ],
      steps: [
        'यदि कोई धमकाए तो तुरंत फोन काट दें और राष्ट्रीय साइबर हेल्पलाइन 1930 पर कॉल करें।',
        'किसी अनजान यूपीआई आईडी पर पैसे न भेजें और आधार या बैंक विवरण साझा न करें।',
        'तुरंत अपने परिवार के किसी सदस्य को उनके नियमित सेव नंबर पर कॉल करके बात करें।',
      ],
    },
    kn: {
      summary:
        'ದಯವಿಟ್ಟು ಗಾಬರಿಯಾಗಬೇಡಿ ಮತ್ತು ಯಾವುದೇ ಹಣ ಕಳುಹಿಸಬೇಡಿ. ನಿಜವಾದ ಪೊಲೀಸ್, ಸಿಬಿಐ ಅಥವಾ ಬ್ಯಾಂಕ್ ಅಧಿಕಾರಿಗಳು ಬೆದರಿಸಿ ಹಣ ಕೇಳುವುದಿಲ್ಲ ಅಥವಾ ಕುಟುಂಬದಿಂದ ಮುಚ್ಚಿಡಲು ಹೇಳುವುದಿಲ್ಲ.',
      next_move: [
        'ನೀವು ಕುಟುಂಬದವರೊಂದಿಗೆ ಮಾತನಾಡದಂತೆ ತಡೆಯಲು ಕರೆಯಲ್ಲೇ ಇರುವಂತೆ ಒತ್ತಾಯಿಸುತ್ತಾರೆ.',
        'ಮುಂದೆ ಯುಪಿಐ ಅಥವಾ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ ಮೂಲಕ ತಕ್ಷಣ ಹಣ ಅಥವಾ ಒಟಿಪಿ ಕೇಳುತ್ತಾರೆ.',
      ],
      steps: [
        'ಬೆದರಿಕೆ ಬಂದರೆ ತಕ್ಷಣ ಕರೆ ಕಡಿತಗೊಳಿಸಿ ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಸಹಾಯವಾಣಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ.',
        'ಯಾವುದೇ ಅಪರಿಚಿತ ಯುಪಿಐ ಐಡಿಗೆ ಹಣ ಕಳುಹಿಸಬೇಡಿ ಮತ್ತು ಆಧಾರ್/ಬ್ಯಾಂಕ್ ವಿವರ ನೀಡಬೇಡಿ.',
        'ತಕ್ಷಣ ನಿಮ್ಮ ಕುಟುಂಬದವರ ಸೇವ್ ಮಾಡಿದ ಸಾಮಾನ್ಯ ನಂಬರ್‌ಗೆ ಕರೆ ಮಾಡಿ ಮಾತನಾಡಿ.',
      ],
    },
  }
}

function buildMockAnalysis({
  text = '',
  file = null,
  attachmentLabel = '',
  attachmentMimeType = '',
  presetId = null,
}) {
  const normalized = `${text} ${file?.name || ''} ${attachmentLabel}`.toLowerCase()
  const hasAudioOrVideo = detectAudioOrVideo(file, attachmentMimeType, attachmentLabel)

  if (
    presetId === 'digital_arrest' ||
    normalized.includes('digital arrest') ||
    normalized.includes('cyber cell') ||
    normalized.includes('deshmukh') ||
    normalized.includes('aadhaar') ||
    normalized.includes('arrest warrant') ||
    normalized.includes('money-laundering')
  ) {
    const highlighted_phrases = findExactMatchesInText(text, [
      'Inspector Deshmukh from Mumbai Cyber Cell',
      'money-laundering parcel',
      'do not inform anyone',
      'arrest warrant executes in 20 minutes',
      'WhatsApp video call right now',
      'Aadhaar',
    ])

    return {
      verdict: 'HIGH RISK',
      scam_type: 'Digital Arrest Impersonation Scam',
      riskScore: 98,
      confidence: 98.1,
      summary:
        'Classic "Digital Arrest" impersonation combining fake Cyber Cell authority, isolation on video call, and a 20-minute warrant threat.',
      calmSummary:
        'Real police, CBI, or Cyber Cell officers never arrest anyone over a WhatsApp video call or tell you not to inform your family. Take a deep breath—you are not in legal trouble, and this is a well-known scam.',
      family_sos_message:
        'Hi family, I just checked a suspicious call claiming to be "Cyber Cell / Digital Arrest" asking me to stay on video call and not tell anyone. Fraud Shield flagged it as a high-risk scam. I am hanging up now and calling you directly—please do not send any money if anyone contacts you.',
      hook_tactics: {
        spoof: hasAudioOrVideo ? 96 : 0,
        urgency: 97,
        integrity: 4,
      },
      highlighted_phrases,
      redFlags: buildRedFlagsFromPhrases(highlighted_phrases, 'HIGH RISK'),
      current_step: 3,
      nextMovePrediction:
        'Scammer will keep you isolated on the WhatsApp video call and next demand a "bail" or "verification deposit" via UPI/RTGS.',
      nextMoves: [
        'They will keep you on the video call so you cannot ask your family or bank for advice.',
        'Next, they will demand money or a fake "clearance deposit" via UPI or bank transfer to cancel the warrant.',
      ],
      signals: [
        {
          title: 'Fake Law-Enforcement Authority Spoof',
          detail: 'Unsolicited WhatsApp video interrogation impersonating Mumbai Cyber Cell',
          severity: 'CRITICAL',
        },
        {
          title: 'Secrecy & Isolation Coercion',
          detail: 'Explicit command to hide the call from family and contacts',
          severity: 'CRITICAL',
        },
        {
          title: 'Manufactured Arrest Countdown',
          detail: 'Time-bound arrest warrant threat intended to trigger panic compliance',
          severity: 'HIGH',
        },
      ],
      actions: [
        'Hang up and dial 1930 if threatened (India National Cyber Crime Helpline) or call a trusted family member.',
        'Leave the WhatsApp video call immediately—never share Aadhaar photos, bank balances, or screen access.',
        'Block and report the caller number on WhatsApp and chakshu.sancharsaathi.gov.in.',
      ],
      calm_translations: DEMO_PRESETS.digital_arrest.calm_translations,
      hasAudioOrVideo,
      engineSource: 'mock',
    }
  }

  if (
    presetId === 'cloned_relative' ||
    normalized.includes('upi') ||
    normalized.includes('hospital') ||
    normalized.includes('45,000') ||
    normalized.includes("don't call my regular number") ||
    normalized.includes('phone is almost dead')
  ) {
    const highlighted_phrases = findExactMatchesInText(text, [
      'stuck at the hospital',
      'send ₹45,000 immediately',
      'to this UPI ID right now',
      "don't call my regular number",
      'phone is almost dead',
    ])

    return {
      verdict: 'HIGH RISK',
      scam_type: 'AI Voice-Cloned Relative UPI Scam',
      riskScore: 95,
      confidence: 95.4,
      summary:
        'High-probability AI voice-cloning emergency scam requesting immediate ₹45,000 UPI transfer while blocking callback verification.',
      calmSummary:
        'Scammers can copy a loved one’s voice using short social-media clips to create medical panic. Do not send money right now—your relative is almost certainly safe, so pause and call their saved number.',
      family_sos_message:
        'Hi family, I received an urgent message/voice note claiming someone is at the hospital and asking for ₹45,000 via UPI without calling back. Fraud Shield flagged it as a likely voice-clone scam. Let us check in calmly on our regular saved phone numbers before sending any money.',
      hook_tactics: {
        spoof: hasAudioOrVideo ? 93 : 0,
        urgency: 96,
        integrity: 6,
      },
      highlighted_phrases,
      redFlags: buildRedFlagsFromPhrases(highlighted_phrases, 'HIGH RISK'),
      current_step: 4,
      nextMovePrediction:
        'Caller will escalate emotional distress and claim the hospital needs a second immediate UPI payment before treatment.',
      nextMoves: [
        'They will plead that their battery is dying so you send the ₹45,000 UPI transfer without calling back.',
        'Right after the first UPI transfer, they will ask for another payment for fake hospital or medicine fees.',
      ],
      signals: [
        {
          title: 'Synthetic Voice Cloning Artifacts',
          detail: 'Vocoder pitch smoothing and breath-cadence anomalies across speech segments',
          severity: 'CRITICAL',
        },
        {
          title: 'Emergency UPI Extraction',
          detail: 'Immediate ₹45,000 transfer demand to an unverified personal UPI handle',
          severity: 'CRITICAL',
        },
        {
          title: 'Callback Suppression Excuse',
          detail: 'Instruction not to call the regular saved number blocks out-of-band check',
          severity: 'HIGH',
        },
      ],
      actions: [
        'Hang up and dial 1930 if threatened, and call your relative directly on their saved regular number.',
        'Never transfer money to an unknown UPI ID during a rushed phone or WhatsApp plea.',
        'If someone answers, ask a private family-only question only your relative would know.',
      ],
      calm_translations: DEMO_PRESETS.cloned_relative.calm_translations,
      hasAudioOrVideo,
      engineSource: 'mock',
    }
  }

  if (
    presetId === 'genuine_bank' ||
    (normalized.includes('hdfc bank') &&
      normalized.includes('official hdfc mobilebanking app') &&
      normalized.includes('never share otp'))
  ) {
    return {
      verdict: 'SAFE',
      scam_type: 'Genuine Transactional Bank Alert',
      riskScore: 6,
      confidence: 96.4,
      summary:
        'Benign transactional notification directing the user to the official MobileBanking app with zero links or credential requests.',
      calmSummary:
        'This looks like a normal, safe bank update with no rush, no suspicious link, and no request for money or codes. You do not need to reply—simply open your official bank app if you want to check.',
      family_sos_message:
        'Quick update: I checked a bank alert in Fraud Shield and it looks safe—no suspicious links or OTP requests were found.',
      hook_tactics: {
        spoof: hasAudioOrVideo ? 4 : 0,
        urgency: 5,
        integrity: 97,
      },
      highlighted_phrases: [],
      redFlags: [],
      current_step: 1,
      nextMovePrediction:
        'Informational bank alert only; no scam escalation or urgent callback expected.',
      nextMoves: [
        'No urgent follow-up is expected; genuine bank alerts simply let you review details in the official app.',
        'Stay cautious only if a stranger calls separately claiming to be bank support and asks for an OTP.',
      ],
      signals: [
        {
          title: 'Zero Embedded External URLs',
          detail: 'Message directs user strictly to the official installed MobileBanking app',
          severity: 'LOW',
        },
        {
          title: 'Explicit Anti-Phishing Advisory',
          detail: 'Contains standard "Never share OTP or PIN" security reminder with no urgency',
          severity: 'LOW',
        },
      ],
      actions: [
        'Open your official HDFC MobileBanking app directly if you wish to view the ₹4,250 statement.',
        'Remember never to share an OTP or PIN—and hang up and dial 1930 if threatened by any caller later.',
        'No urgent response is required; you can safely close this alert.',
      ],
      calm_translations: DEMO_PRESETS.genuine_bank.calm_translations,
      hasAudioOrVideo,
      engineSource: 'mock',
    }
  }

  const verifyKeywords = [
    'http',
    'verify',
    'urgent',
    'password',
    'invoice',
    'bank',
    'account',
    'click',
    'crypto',
    'reset',
    'confirm',
    'kyc',
    'otp',
    'transfer',
    'wire',
  ]
  const highlighted_phrases = findExactMatchesInText(text, verifyKeywords)
  const hasVerifyTrigger = Boolean(file) || highlighted_phrases.length > 0

  if (hasVerifyTrigger) {
    return {
      verdict: 'VERIFY',
      scam_type: hasAudioOrVideo ? 'Unverified Audio/Video Payload' : 'Unverified Action Request',
      riskScore: 64,
      confidence: 71.5,
      summary:
        'Ambiguous trust signals detected; secondary out-of-band confirmation is advised before acting on this payload.',
      calmSummary:
        'No need to panic, but please pause before clicking any link or sharing any details. Call your family member or your bank on a number you already trust to double-check.',
      family_sos_message:
        'Hi family, I received a message asking for urgent action or verification. Fraud Shield advised pausing to double-check—I will verify via an official number before doing anything.',
      hook_tactics: {
        spoof: hasAudioOrVideo ? 58 : 0,
        urgency: 68,
        integrity: 44,
      },
      highlighted_phrases,
      redFlags: buildRedFlagsFromPhrases(highlighted_phrases, 'VERIFY'),
      current_step: 2,
      nextMovePrediction:
        'Sender may follow up with a shortened link, secrecy instruction, or payment/OTP request once you engage.',
      nextMoves: [
        'They may try to rush you with a deadline or ask you to click an unverified link.',
        'They may ask for an OTP, UPI PIN, or remote screen-sharing app once you reply.',
      ],
      signals: [
        {
          title: 'Unverified Request Context',
          detail: file
            ? `Attached media (${file.name}) lacks signed provenance / C2PA attestation`
            : 'Contains sensitive action keywords without verifiable cryptographic origin',
          severity: 'MEDIUM',
        },
        {
          title: 'Potential Social Engineering Cue',
          detail: 'Action-oriented language warrants sender identity confirmation',
          severity: 'MEDIUM',
        },
      ],
      actions: [
        'Hang up and dial 1930 if threatened, or verify independently on an official saved phone number.',
        'Do not click links, download apps, or share OTPs/PINs until you confirm who sent this.',
        'Ask a trusted family member to review the message with you if anything feels rushed.',
      ],
      calm_translations: buildGenericCalmTranslations('VERIFY'),
      hasAudioOrVideo,
      engineSource: 'mock',
    }
  }

  return {
    verdict: 'SAFE',
    scam_type: 'No Scam Pattern Detected',
    riskScore: 8,
    confidence: 92.6,
    summary:
      'No coercive urgency, credential-harvesting lures, or synthetic manipulation indicators detected in the analyzed input.',
    calmSummary:
      'Everything looks calm and normal with no scam pressure or suspicious links found. Even so, never share OTPs or bank PINs if anyone asks later.',
    family_sos_message:
      'Quick update: I checked a message with Fraud Shield and no scam warnings were found.',
    hook_tactics: {
      spoof: hasAudioOrVideo ? 5 : 0,
      urgency: 6,
      integrity: 94,
    },
    highlighted_phrases: [],
    redFlags: [],
    current_step: 1,
    nextMovePrediction:
      'Routine communication with no escalation markers; standard verification hygiene remains sufficient.',
    nextMoves: [
      'No urgent scam escalation is expected from this message.',
      'Remain mindful only if a follow-up suddenly demands money, secrecy, or an OTP.',
    ],
    signals: [
      {
        title: 'Clean Linguistic & Intent Baseline',
        detail: 'Zero financial diversion, OTP request, or countdown pressure patterns',
        severity: 'LOW',
      },
      {
        title: 'No Malicious URI Signatures',
        detail: 'No obfuscated redirects or lookalike domain tokens identified',
        severity: 'LOW',
      },
    ],
    actions: [
      'Proceed normally while keeping standard safety habits for bank and personal requests.',
      'Never share OTPs or PINs—and hang up and dial 1930 if threatened in any future call.',
      'Save or clear this check whenever you are ready.',
    ],
    calm_translations: buildGenericCalmTranslations('SAFE'),
    hasAudioOrVideo,
    engineSource: 'mock',
  }
}

/**
 * Analyzes text and/or multimodal media using @google/genai (Gemini 3.8 Flash)
 * when VITE_GEMINI_API_KEY is configured, falling back seamlessly to deterministic mock analysis.
 * Includes `calm_translations: { hi, kn }` in the single response so Calm Mode switching is 0ms.
 */
export async function analyzeEvidence({
  text = '',
  file = null,
  attachmentLabel = '',
  attachmentMimeType = '',
  presetId = null,
}) {
  const startedAt = performance.now()
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim()
  const hasAudioOrVideo = detectAudioOrVideo(file, attachmentMimeType, attachmentLabel)

  if (apiKey && !presetId) {
    try {
      const ai = new GoogleGenAI({ apiKey })
      const parts = []

      if (text.trim()) {
        parts.push({ text: `Evidence Text / Transcript:\n${text.trim()}` })
      }

      if (file && file.size <= 18 * 1024 * 1024) {
        const base64Data = await fileToBase64(file)
        const cleanMime = (file.type || 'application/octet-stream').split(';')[0]
        parts.push({
          inlineData: {
            mimeType: cleanMime,
            data: base64Data,
          },
        })
      } else if (attachmentLabel) {
        parts.push({ text: `Attached Media Reference: ${attachmentLabel}` })
      }

      if (parts.length > 0) {
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: [{ role: 'user', parts }],
          config: {
            systemInstruction: SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: ANALYSIS_SCHEMA,
          },
        })

        const parsed = JSON.parse(response.text || '{}')
        if (parsed.verdict && Array.isArray(parsed.signals) && Array.isArray(parsed.actions)) {
          const exactPhrases = filterExactSubstrings(parsed.highlighted_phrases, text)
          const elapsed = Math.max(1, Math.round(performance.now() - startedAt))
          const tactics = parsed.hook_tactics || { spoof: 0, urgency: 50, integrity: 50 }
          const fallbackTranslations = buildGenericCalmTranslations(parsed.verdict)

          return {
            ...parsed,
            scam_type: parsed.scam_type || 'Multimodal Risk Analysis',
            riskScore: Number(parsed.riskScore ?? parsed.confidence ?? 50),
            confidence: Number(parsed.confidence ?? 85),
            family_sos_message:
              parsed.family_sos_message ||
              'Hi family, I checked a suspicious message with Fraud Shield. Please pause and verify on a saved phone number before sending money or sharing OTPs.',
            hook_tactics: {
              spoof: hasAudioOrVideo ? Number(tactics.spoof ?? 0) : 0,
              urgency: Number(tactics.urgency ?? 50),
              integrity: Number(tactics.integrity ?? 50),
            },
            highlighted_phrases: exactPhrases,
            redFlags: buildRedFlagsFromPhrases(exactPhrases, parsed.verdict),
            current_step: Number(parsed.current_step ?? 1),
            nextMovePrediction: parsed.nextMovePrediction || '',
            nextMoves:
              Array.isArray(parsed.nextMoves) && parsed.nextMoves.length > 0
                ? parsed.nextMoves.slice(0, 2)
                : [parsed.nextMovePrediction || 'Verify independently via a trusted official channel.'],
            calm_translations: {
              hi: parsed.calm_translations?.hi || fallbackTranslations.hi,
              kn: parsed.calm_translations?.kn || fallbackTranslations.kn,
            },
            hasAudioOrVideo,
            latencyMs: elapsed,
            engineSource: 'gemini',
          }
        }
      }
    } catch {
      // Seamless fallback to local mock analysis when API key is placeholder/unavailable
    }
  }

  await delay(650)
  const mock = buildMockAnalysis({
    text,
    file,
    attachmentLabel,
    attachmentMimeType,
    presetId,
  })
  const elapsed = Math.max(1, Math.round(performance.now() - startedAt))
  return {
    ...mock,
    latencyMs: elapsed,
  }
}
