/**
 * Web Speech API wrapper for SpeechRecognition (STT) and speechSynthesis (TTS).
 * - TTS rate: 0.85 (slow, warm, clear)
 * - Voice selection: gu-IN -> hi-IN -> en-IN fallback
 * - Supports immediate interruption via stopSpeaking()
 */

import { LANG_CODES } from '../i18n/messages';

export function isSpeechRecognitionSupported() {
  return Boolean(
    typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition)
  );
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function pickVoice(langCode) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  // Exact match (e.g. gu-IN)
  let match = voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase());
  if (match) return match;

  // Language prefix match (e.g. gu)
  const prefix = langCode.split('-')[0].toLowerCase();
  match = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  if (match) return match;

  // Fallback for Gujarati -> Hindi -> English (India)
  if (prefix === 'gu') {
    match = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    if (match) return match;
  }
  match = voices.find((v) => v.lang.toLowerCase() === 'en-in');
  return match || voices[0];
}

export function speakText(text, lang = 'gu', { onStart, onEnd } = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onStart?.();
    const timer = setTimeout(() => onEnd?.(), Math.min(2500, Math.max(900, text.length * 45)));
    return () => clearTimeout(timer);
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const langCode = LANG_CODES[lang] || 'gu-IN';
  utterance.lang = langCode;
  utterance.rate = 0.85;
  utterance.pitch = 1.0;

  const voice = pickVoice(langCode);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  }

  let finished = false;
  const finish = () => {
    if (!finished) {
      finished = true;
      onEnd?.();
    }
  };

  utterance.onstart = () => onStart?.();
  utterance.onend = finish;
  utterance.onerror = finish;

  // Safety timeout in case browser TTS hangs silently
  const fallbackMs = Math.max(2500, text.length * 110);
  const safety = setTimeout(finish, fallbackMs);

  const origEnd = utterance.onend;
  utterance.onend = () => {
    clearTimeout(safety);
    origEnd();
  };

  onStart?.();
  window.speechSynthesis.speak(utterance);

  return () => {
    clearTimeout(safety);
    window.speechSynthesis.cancel();
    finished = true;
  };
}

export function startListening({ lang = 'gu', onStart, onInterim, onResult, onError, onEnd }) {
  const SR =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  if (!SR) {
    onError?.('unsupported');
    return () => {};
  }

  const recognition = new SR();
  recognition.lang = LANG_CODES[lang] || 'gu-IN';
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  let gotFinal = false;

  recognition.onstart = () => {
    onStart?.();
  };

  recognition.onresult = (event) => {
    let interim = '';
    let finalText = '';
    let confidence = 1;

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      if (res.isFinal) {
        finalText += res[0].transcript;
        confidence = typeof res[0].confidence === 'number' && res[0].confidence > 0
          ? res[0].confidence
          : 0.9;
      } else {
        interim += res[0].transcript;
      }
    }

    if (interim) {
      onInterim?.(interim);
    }
    if (finalText) {
      gotFinal = true;
      onResult?.(finalText.trim(), confidence);
    }
  };

  recognition.onerror = (event) => {
    const err = event?.error || 'unknown';
    if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'audio-capture') {
      onError?.('mic_blocked');
    } else if (err === 'no-speech') {
      onError?.('no_speech');
    } else {
      onError?.(err);
    }
  };

  recognition.onend = () => {
    onEnd?.(gotFinal);
  };

  try {
    recognition.start();
  } catch {
    onError?.('start_failed');
  }

  return () => {
    try {
      recognition.abort();
    } catch {
      // ignore
    }
  };
}
