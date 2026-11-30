/**
 * Web Speech API wrapper for English pronunciation (en-US & en-GB).
 */

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/**
 * Clean markdown, IPA slashes, and cloze syntax before speaking.
 */
export function cleanTextForSpeech(raw) {
  if (!raw) return '';
  return raw
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$]*?\$/g, ' ')
    .replace(/\/[^/\s]{2,}\//g, ' ') // strip IPA like /ˈstʌd.i/
    .replace(/\{\{([^|}]+)(?:\|[^}]+)?\}\}/g, '$1')
    .replace(/==([^=|]+)(?:\|[^=]+)?==/g, '$1')
    .replace(/\[scramble:\s*([^\]]+)\]/gi, (_, inner) => inner.split('/').map((s) => s.trim()).join(' '))
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function pickVoice(lang = 'en-US') {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const exact = voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
  if (exact) return exact;

  const prefix = lang.split('-')[0].toLowerCase();
  return voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) || null;
}

export function speakEnglish(text, lang = 'en-US', rate = 0.95) {
  if (!isSpeechSupported()) return false;
  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) return false;

  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(cleaned);
    utter.lang = lang;
    utter.rate = rate;
    const voice = pickVoice(lang);
    if (voice) {
      utter.voice = voice;
    }
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking() {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}
