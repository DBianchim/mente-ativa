import { load, save } from './storage';

// Sons sintetizados com a Web Audio API — não precisamos de arquivos de áudio.
// Usado principalmente pelo N-Back (que tem um fluxo auditivo), com um botão
// de mudo que fica salvo no navegador.

const SOUND_KEY = 'mente-ativa:sound';
let enabled = load<boolean>(SOUND_KEY, true);

export function isSoundOn(): boolean {
  return enabled;
}
export function setSoundOn(v: boolean): void {
  enabled = v;
  save(SOUND_KEY, v);
}

let ctx: AudioContext | null = null;
function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  return ctx;
}

// O áudio do navegador só "destrava" após um gesto do usuário (um clique).
// Chame isto no clique de "Começar".
export function resumeAudio(): void {
  const c = getCtx();
  if (c && c.state === 'suspended') void c.resume();
}

// Toca uma nota curta. Base de todos os sons.
function beep(freq: number, dur = 0.3, type: OscillatorType = 'sine', vol = 0.22): void {
  if (!enabled) return;
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.connect(gain);
  gain.connect(c.destination);
  const t = c.currentTime;
  // Envelope simples para o som não estalar.
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

// Oito notas (escala de Dó maior) usadas como o "som" do Dual N-Back.
const NOTAS = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
export function tocarNota(indice: number): void {
  beep(NOTAS[((indice % NOTAS.length) + NOTAS.length) % NOTAS.length], 0.35, 'sine', 0.25);
}

export function somAcerto(): void {
  beep(880, 0.12, 'triangle', 0.18);
}
export function somErro(): void {
  beep(150, 0.22, 'sawtooth', 0.16);
}
