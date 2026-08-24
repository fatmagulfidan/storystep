// Reading aloud and hearing a word are done with the browser's own speech
// engine: no audio files to host, and it works offline once the voice is there.
const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

export const speechAvailable = Boolean(synth);

function englishVoice() {
  const voices = synth?.getVoices() || [];
  return voices.find((v) => v.lang === 'en-GB') || voices.find((v) => v.lang.startsWith('en')) || null;
}

export function speak(text, { rate = 0.9, onEnd } = {}) {
  if (!synth) return;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-GB';
  utterance.rate = rate;
  const voice = englishVoice();
  if (voice) utterance.voice = voice;
  if (onEnd) utterance.onend = onEnd;
  synth.speak(utterance);
}

export function stopSpeaking() {
  synth?.cancel();
}
