// Browser speech: German text-to-speech (speechSynthesis) and
// speech recognition (Web Speech API, best in Chrome and Edge).

/* ---------------- Text to speech ---------------- */

let cachedVoices: SpeechSynthesisVoice[] = [];

export const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

/** German voices, best-sounding first (natural/online voices rank higher). */
export function germanVoices(): SpeechSynthesisVoice[] {
  if (!ttsSupported) return [];
  const all = window.speechSynthesis.getVoices();
  if (all.length) cachedVoices = all;
  const rank = (v: SpeechSynthesisVoice) =>
    (/natural|online|neural/i.test(v.name) ? 0 : /google/i.test(v.name) ? 1 : 2) + (v.lang === 'de-DE' ? 0 : 0.5);
  return cachedVoices.filter((v) => v.lang.toLowerCase().startsWith('de')).sort((a, b) => rank(a) - rank(b));
}

/** Resolves once the browser has loaded its voice list (it loads async in Chrome). */
export function whenVoicesReady(): Promise<SpeechSynthesisVoice[]> {
  if (!ttsSupported) return Promise.resolve([]);
  if (window.speechSynthesis.getVoices().length) return Promise.resolve(germanVoices());
  return new Promise((resolve) => {
    const done = () => resolve(germanVoices());
    window.speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 1500);
  });
}

export interface SpeakOptions {
  rate?: number;
  voiceURI?: string | null;
  /** 0.5–2; used to make a second speaker sound different in dialogues */
  pitch?: number;
  onEnd?: () => void;
}

export function speak(text: string, { rate = 0.9, voiceURI, pitch = 1, onEnd }: SpeakOptions = {}): void {
  if (!ttsSupported) return;
  const synth = window.speechSynthesis;
  synth.cancel(); // stop anything already playing
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'de-DE';
  u.rate = rate;
  u.pitch = pitch;
  const voices = germanVoices();
  const voice = voices.find((v) => v.voiceURI === voiceURI) ?? voices[0];
  if (voice) u.voice = voice;
  if (onEnd) {
    u.onend = onEnd;
    u.onerror = onEnd;
  }
  synth.speak(u);
}

export function stopSpeaking(): void {
  if (ttsSupported) window.speechSynthesis.cancel();
}

/* ---------------- Speech recognition ---------------- */

// Minimal typings: the Web Speech recognition API is not in TypeScript's DOM lib.
interface RecognitionAlternative { transcript: string; confidence: number }
interface RecognitionResultEvent { results: ArrayLike<ArrayLike<RecognitionAlternative>> }
interface RecognitionErrorEvent { error: string }
interface Recognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onerror: ((e: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionCtor = new () => Recognition;

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const recognitionSupported = getRecognitionCtor() !== null;

export type ListenError = 'not-supported' | 'not-allowed' | 'no-speech' | 'network' | 'aborted' | 'other';

export interface ListenHandle {
  /** Resolves with transcripts (best first) */
  result: Promise<string[]>;
  /** Stop listening early and use what was heard so far */
  stop: () => void;
  abort: () => void;
}

/** Listen once in German. Rejects with a ListenError. */
export function listenOnce(): ListenHandle {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    return { result: Promise.reject<string[]>('not-supported'), stop() {}, abort() {} };
  }
  const rec = new Ctor();
  rec.lang = 'de-DE';
  rec.interimResults = false;
  rec.maxAlternatives = 5;
  rec.continuous = false;

  const result = new Promise<string[]>((resolve, reject) => {
    let settled = false;
    rec.onresult = (e) => {
      const first = e.results[0];
      const alts: string[] = [];
      for (let i = 0; i < first.length; i++) alts.push(first[i].transcript);
      settled = true;
      resolve(alts);
    };
    rec.onerror = (e) => {
      if (settled) return;
      settled = true;
      const map: Record<string, ListenError> = {
        'not-allowed': 'not-allowed',
        'service-not-allowed': 'not-allowed',
        'no-speech': 'no-speech',
        network: 'network',
        aborted: 'aborted',
      };
      reject(map[e.error] ?? 'other');
    };
    rec.onend = () => {
      if (!settled) {
        settled = true;
        reject('no-speech');
      }
    };
  });

  stopSpeaking(); // don't let the app's own voice be recorded
  rec.start();
  return { result, stop: () => rec.stop(), abort: () => rec.abort() };
}

export function listenErrorMessage(err: ListenError): string {
  switch (err) {
    case 'not-supported':
      return 'Speech check needs Chrome or Edge (desktop or Android).';
    case 'not-allowed':
      return 'Microphone access is blocked. Allow the mic in your browser settings and try again.';
    case 'no-speech':
      return "I didn't hear anything. Tap the mic and speak clearly.";
    case 'network':
      return 'Speech check needs an internet connection.';
    case 'aborted':
      return 'Stopped.';
    default:
      return 'Something went wrong with the microphone. Try again.';
  }
}

/**
 * Listen for longer speech (e.g. introducing yourself) until stop() is called
 * or the speaker pauses for a while. Resolves with everything that was said.
 */
export function listenLong(): ListenHandle {
  const Ctor = getRecognitionCtor();
  if (!Ctor) return { result: Promise.reject<string[]>('not-supported'), stop() {}, abort() {} };
  const rec = new Ctor();
  rec.lang = 'de-DE';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.continuous = true;
  const parts: string[] = [];

  const result = new Promise<string[]>((resolve, reject) => {
    let failed = false;
    rec.onresult = (e) => {
      // Continuous mode returns every final phrase so far; keep the latest list
      parts.length = 0;
      for (let i = 0; i < e.results.length; i++) parts.push(e.results[i][0].transcript.trim());
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech' && parts.length) return;
      failed = true;
      reject((({ 'not-allowed': 'not-allowed', 'service-not-allowed': 'not-allowed', 'no-speech': 'no-speech', network: 'network', aborted: 'aborted' } as Record<string, ListenError>)[e.error]) ?? 'other');
    };
    rec.onend = () => {
      if (failed) return;
      if (parts.length) resolve([parts.join(' ')]);
      else reject('no-speech');
    };
  });

  stopSpeaking();
  rec.start();
  return { result, stop: () => rec.stop(), abort: () => rec.abort() };
}

/** Play several lines one after another, each with its own pitch (two-person dialogues). */
export function speakScript(lines: { text: string; pitch?: number }[], { rate = 0.9, voiceURI, onEnd }: SpeakOptions = {}): void {
  const go = (i: number) => {
    if (i >= lines.length) { onEnd?.(); return; }
    const l = lines[i];
    speak(l.text, { rate, voiceURI, pitch: l.pitch, onEnd: () => setTimeout(() => go(i + 1), 350) });
  };
  go(0);
}
