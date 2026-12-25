import type { GameMusicProfile } from './gameSelection';
import type { ThemeItem } from './types';

interface ActivePourHandle {
  noiseSource: AudioBufferSourceNode;
  gainNode: GainNode;
  filterNode: BiquadFilterNode;
  bubbleTimer: number;
  stopTimeout: number;
}

interface MusicPattern {
  tempoMs: number;
  padWave: OscillatorType;
  arpWave: OscillatorType;
  padVol: number;
  arpVol: number;
  filterHz: number;
  bars: Array<{ pad: number[]; arp: number[] }>;
}

const MUSIC_PATTERNS: Record<GameMusicProfile, MusicPattern> = {
  home: {
    tempoMs: 2250,
    padWave: 'triangle',
    arpWave: 'sine',
    padVol: 0.036,
    arpVol: 0.052,
    filterHz: 950,
    bars: [
      { pad: [130.81, 196.0, 261.63], arp: [523.25, 659.25, 783.99, 659.25] },
      { pad: [110.0, 164.81, 220.0], arp: [440.0, 523.25, 659.25, 523.25] },
      { pad: [174.61, 220.0, 261.63], arp: [523.25, 698.46, 880.0, 698.46] },
      { pad: [196.0, 246.94, 293.66], arp: [587.33, 783.99, 987.77, 783.99] },
    ],
  },
  'water-sort': {
    tempoMs: 2800,
    padWave: 'sine',
    arpWave: 'sine',
    padVol: 0.042,
    arpVol: 0.048,
    filterHz: 720,
    bars: [
      { pad: [174.61, 220.0, 261.63, 329.63], arp: [523.25, 659.25, 783.99, 659.25] },
      { pad: [164.81, 196.0, 246.94, 293.66], arp: [493.88, 587.33, 783.99, 587.33] },
      { pad: [146.83, 174.61, 220.0, 261.63], arp: [440.0, 523.25, 659.25, 523.25] },
      { pad: [130.81, 196.0, 246.94, 261.63], arp: [392.0, 493.88, 523.25, 659.25] },
    ],
  },
  'color-sort': {
    tempoMs: 2600,
    padWave: 'sine',
    arpWave: 'triangle',
    padVol: 0.036,
    arpVol: 0.044,
    filterHz: 1100,
    bars: [
      { pad: [196.0, 246.94, 293.66], arp: [587.33, 739.99, 880.0, 739.99] },
      { pad: [164.81, 196.0, 246.94], arp: [493.88, 659.25, 783.99, 659.25] },
      { pad: [130.81, 164.81, 196.0], arp: [523.25, 659.25, 783.99, 659.25] },
      { pad: [146.83, 185.0, 220.0], arp: [587.33, 739.99, 880.0, 987.77] },
    ],
  },
  block: {
    tempoMs: 1850,
    padWave: 'triangle',
    arpWave: 'triangle',
    padVol: 0.03,
    arpVol: 0.056,
    filterHz: 1200,
    bars: [
      { pad: [146.83, 220.0, 261.63], arp: [293.66, 349.23, 440.0, 349.23] },
      { pad: [116.54, 174.61, 220.0], arp: [233.08, 293.66, 349.23, 293.66] },
      { pad: [174.61, 220.0, 261.63], arp: [349.23, 440.0, 523.25, 440.0] },
      { pad: [130.81, 196.0, 261.63], arp: [261.63, 329.63, 392.0, 329.63] },
    ],
  },
  sudoku: {
    tempoMs: 3200,
    padWave: 'sine',
    arpWave: 'sine',
    padVol: 0.026,
    arpVol: 0.038,
    filterHz: 680,
    bars: [
      { pad: [110.0, 164.81, 220.0], arp: [440.0, 523.25, 659.25] },
      { pad: [174.61, 220.0, 261.63], arp: [523.25, 659.25, 523.25] },
      { pad: [130.81, 196.0, 261.63], arp: [392.0, 523.25, 659.25] },
      { pad: [98.0, 146.83, 196.0], arp: [392.0, 493.88, 587.33] },
    ],
  },
  '2048': {
    tempoMs: 1750,
    padWave: 'triangle',
    arpWave: 'triangle',
    padVol: 0.028,
    arpVol: 0.05,
    filterHz: 1350,
    bars: [
      { pad: [155.56, 233.08, 311.13], arp: [466.16, 622.25, 783.99, 622.25] },
      { pad: [130.81, 196.0, 233.08], arp: [392.0, 466.16, 622.25, 466.16] },
      { pad: [103.83, 155.56, 207.65], arp: [415.3, 523.25, 622.25, 523.25] },
      { pad: [116.54, 174.61, 233.08], arp: [466.16, 587.33, 698.46, 587.33] },
    ],
  },
  arcade: {
    tempoMs: 1550,
    padWave: 'triangle',
    arpWave: 'sine',
    padVol: 0.026,
    arpVol: 0.054,
    filterHz: 1600,
    bars: [
      { pad: [130.81, 164.81, 196.0], arp: [523.25, 659.25, 783.99, 1046.5] },
      { pad: [146.83, 174.61, 220.0], arp: [587.33, 698.46, 880.0, 698.46] },
      { pad: [164.81, 196.0, 246.94], arp: [659.25, 783.99, 987.77, 783.99] },
      { pad: [196.0, 246.94, 293.66], arp: [783.99, 659.25, 587.33, 523.25] },
    ],
  },
  zen: {
    tempoMs: 3100,
    padWave: 'sine',
    arpWave: 'sine',
    padVol: 0.032,
    arpVol: 0.044,
    filterHz: 850,
    bars: [
      { pad: [146.83, 220.0, 293.66], arp: [587.33, 659.25, 880.0] },
      { pad: [130.81, 196.0, 261.63], arp: [523.25, 587.33, 783.99] },
      { pad: [110.0, 164.81, 220.0], arp: [440.0, 523.25, 659.25] },
      { pad: [130.81, 196.0, 293.66], arp: [587.33, 440.0, 523.25] },
    ],
  },
  logic: {
    tempoMs: 2450,
    padWave: 'sine',
    arpWave: 'triangle',
    padVol: 0.028,
    arpVol: 0.044,
    filterHz: 980,
    bars: [
      { pad: [123.47, 185.0, 246.94], arp: [493.88, 587.33, 739.99, 587.33] },
      { pad: [110.0, 164.81, 220.0], arp: [440.0, 554.37, 659.25, 554.37] },
      { pad: [98.0, 146.83, 196.0], arp: [392.0, 493.88, 587.33, 493.88] },
      { pad: [110.0, 164.81, 246.94], arp: [440.0, 493.88, 659.25, 587.33] },
    ],
  },
};

let audioCtx: AudioContext | null = null;
let masterGainNode: GainNode | null = null;
let musicGainNode: GainNode | null = null;
let sfxGainNode: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

let soundEnabledGlobal = true;
let musicEnabledGlobal = true;
let hapticsEnabledGlobal = true;
let masterVolumeGlobal = 0.9;
let sfxVolumeGlobal = 0.85;
let musicVolumeGlobal = 0.55;

let musicTimer: number | null = null;
let musicStep = 0;
let activeProfile: GameMusicProfile = 'home';
let activePour: ActivePourHandle | null = null;
let visibilityBound = false;
let userGestureUnlocked = false;
let gestureBound = false;
let lastClickMs = 0;

function bindGestureUnlock(): void {
  if (gestureBound || typeof window === 'undefined') return;
  gestureBound = true;
  const unlock = () => {
    userGestureUnlocked = true;
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('keydown', unlock, true);
    if (musicEnabledGlobal) {
      startAmbientMusic(activeProfile);
    }
  };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
}

function syncBusGains(ctx: AudioContext): void {
  const now = ctx.currentTime;
  if (masterGainNode) {
    masterGainNode.gain.setTargetAtTime(Math.max(0.0001, masterVolumeGlobal), now, 0.03);
  }
  if (musicGainNode) {
    musicGainNode.gain.setTargetAtTime(
      musicEnabledGlobal ? Math.max(0.0001, musicVolumeGlobal) : 0.0001,
      now,
      0.06
    );
  }
  if (sfxGainNode) {
    sfxGainNode.gain.setTargetAtTime(
      soundEnabledGlobal ? Math.max(0.0001, sfxVolumeGlobal) : 0.0001,
      now,
      0.02
    );
  }
}

function getCtx(allowWhenSfxMuted = false): AudioContext | null {
  if ((!soundEnabledGlobal && !allowWhenSfxMuted) || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();

    masterGainNode = audioCtx.createGain();
    musicGainNode = audioCtx.createGain();
    sfxGainNode = audioCtx.createGain();

    musicGainNode.connect(masterGainNode);
    sfxGainNode.connect(masterGainNode);
    masterGainNode.connect(audioCtx.destination);
    syncBusGains(audioCtx);
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }

  if (!visibilityBound && typeof document !== 'undefined') {
    visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopWaterPour();
        stopAmbientMusic();
      } else if (musicEnabledGlobal) {
        startAmbientMusic(activeProfile);
      }
    });
  }

  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const length = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buf.getChannelData(0);
  // Soft pink-filtered water noise for natural liquid flow texture
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
  }
  noiseBuffer = buf;
  return buf;
}

export function setAudioPreferences(
  sound: boolean,
  haptics: boolean,
  music = true,
  sfxVol = 0.85,
  musicVol = 0.55,
  masterVol = 0.9
): void {
  soundEnabledGlobal = sound;
  hapticsEnabledGlobal = haptics;
  musicEnabledGlobal = music;
  masterVolumeGlobal = Math.max(0, Math.min(1, masterVol));
  sfxVolumeGlobal = Math.max(0, Math.min(1, sfxVol));
  musicVolumeGlobal = Math.max(0, Math.min(1, musicVol));
  if (audioCtx) {
    syncBusGains(audioCtx);
  }
  if (!musicEnabledGlobal) {
    stopAmbientMusic();
  }
  if (!soundEnabledGlobal) {
    stopWaterPour();
  }
}

export function isAudioUnlocked(): boolean {
  return userGestureUnlocked || (audioCtx !== null && audioCtx.state === 'running');
}

export function unlockAudioAndPlayIntro(): void {
  userGestureUnlocked = true;
  if (typeof window === 'undefined') return;
  const ctx = getCtx(true);
  if (!ctx) return;
  if (soundEnabledGlobal && sfxVolumeGlobal > 0.01 && masterVolumeGlobal > 0.01) {
    sfx.intro();
  }
  if (musicEnabledGlobal) {
    startAmbientMusic('home');
  }
}

export function getActiveMusicProfile(): GameMusicProfile {
  return activeProfile;
}

export function startAmbientMusic(profile?: GameMusicProfile): void {
  if (profile && profile !== activeProfile) {
    activeProfile = profile;
    musicStep = 0;
    if (musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }
  if (typeof window === 'undefined' || !musicEnabledGlobal) return;
  bindGestureUnlock();
  if (!userGestureUnlocked && !audioCtx) return;
  const ctx = getCtx(true);
  if (!ctx || !musicGainNode) return;
  if (musicTimer !== null) return;

  const pattern = MUSIC_PATTERNS[activeProfile] ?? MUSIC_PATTERNS.home;

  const playBar = () => {
    if (!musicEnabledGlobal || musicVolumeGlobal <= 0.01 || masterVolumeGlobal <= 0.01) return;
    const c = getCtx(true);
    if (!c || !musicGainNode || c.state !== 'running') return;
    const p = MUSIC_PATTERNS[activeProfile] ?? MUSIC_PATTERNS.home;
    const bar = p.bars[musicStep % p.bars.length];
    musicStep += 1;
    const now = c.currentTime;
    const barSec = p.tempoMs / 1000;

    // Warm harmonic pad bed
    bar.pad.forEach((freq) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(p.filterHz, now);
      osc.type = p.padWave;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(p.padVol, now + Math.min(0.45, barSec * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + barSec + 0.35);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(musicGainNode!);
      osc.start(now);
      osc.stop(now + barSec + 0.4);
    });

    // Distinct melody / arpeggio figure per game
    const stepDur = (barSec * 0.92) / bar.arp.length;
    bar.arp.forEach((freq, idx) => {
      const t = now + idx * stepDur;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = p.arpWave;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(p.arpVol, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.9, stepDur * 1.45));
      osc.connect(gain);
      gain.connect(musicGainNode!);
      osc.start(t);
      osc.stop(t + Math.min(0.95, stepDur * 1.55));
    });
  };

  playBar();
  musicTimer = window.setInterval(playBar, pattern.tempoMs);
}

export function stopAmbientMusic(): void {
  if (musicTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}

export function triggerHaptic(pattern: number | number[] = 12): void {
  if (!hapticsEnabledGlobal || typeof navigator === 'undefined') return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // Ignore unsupported vibration APIs
  }
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.09,
  slideTo?: number,
  delay = 0
): void {
  if (!soundEnabledGlobal || sfxVolumeGlobal <= 0.01 || masterVolumeGlobal <= 0.01) return;
  const ctx = getCtx();
  if (!ctx || !sfxGainNode) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
  }
  const scaled = Math.max(0.0002, volume);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(scaled, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(sfxGainNode);
  osc.start(now);
  osc.stop(now + duration + 0.025);
}

function waveForProfile(profile: ThemeItem['soundProfile'] = 'crystal'): OscillatorType {
  switch (profile) {
    case 'warm':
      return 'triangle';
    case 'retro':
      return 'square';
    case 'zen':
      return 'sine';
    case 'punchy':
      return 'sawtooth';
    default:
      return 'triangle';
  }
}

/**
 * Starts a realistic continuous water pouring sound synchronized to the pouring animation.
 * Always call stopWaterPour() when the pour animation ends or component unmounts.
 */
export function startWaterPour(fillRatioStart = 0.25, durationMs = 580): void {
  stopWaterPour();
  if (!soundEnabledGlobal || sfxVolumeGlobal <= 0.01 || masterVolumeGlobal <= 0.01) return;
  const ctx = getCtx();
  if (!ctx || !sfxGainNode) return;

  const now = ctx.currentTime;
  const durSec = Math.max(0.18, durationMs / 1000);
  const startFreq = 460 + Math.min(1, Math.max(0, fillRatioStart)) * 340;
  const endFreq = startFreq + 420;

  // Filtered noise stream mimicking flowing liquid into glass
  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = getNoiseBuffer(ctx);
  noiseSource.loop = true;

  const filterNode = ctx.createBiquadFilter();
  filterNode.type = 'bandpass';
  filterNode.Q.setValueAtTime(3.2, now);
  filterNode.frequency.setValueAtTime(startFreq, now);
  filterNode.frequency.exponentialRampToValueAtTime(endFreq, now + durSec);

  const gainNode = ctx.createGain();
  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.linearRampToValueAtTime(0.24, now + 0.045);

  noiseSource.connect(filterNode);
  filterNode.connect(gainNode);
  gainNode.connect(sfxGainNode);
  noiseSource.start(now, Math.random() * 0.8);

  // Rhythmic rising bubble glugs synced to the stream
  let step = 0;
  const spawnGlug = () => {
    const progress = Math.min(1, (step * 78) / durationMs);
    const f = 250 + progress * 380 + (Math.random() * 48 - 24);
    playTone(f, 0.09, 'sine', 0.075, f * 1.48, 0);
    step += 1;
  };
  spawnGlug();
  const bubbleTimer = window.setInterval(spawnGlug, 78);

  triggerHaptic([10, 16, 12]);

  const stopTimeout = window.setTimeout(() => {
    stopWaterPour();
  }, durationMs + 40);

  activePour = { noiseSource, gainNode, filterNode, bubbleTimer, stopTimeout };
}

export function stopWaterPour(): void {
  if (!activePour) return;
  const handle = activePour;
  activePour = null;
  window.clearInterval(handle.bubbleTimer);
  window.clearTimeout(handle.stopTimeout);
  try {
    if (audioCtx) {
      const now = audioCtx.currentTime;
      handle.gainNode.gain.cancelScheduledValues(now);
      handle.gainNode.gain.setValueAtTime(Math.max(0.0001, handle.gainNode.gain.value), now);
      handle.gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      handle.noiseSource.stop(now + 0.11);
    } else {
      handle.noiseSource.stop();
    }
  } catch {
    // Already stopped cleanly
  }
}

export const sfx = {
  click(profile: ThemeItem['soundProfile'] = 'crystal') {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - lastClickMs < 55) return;
    lastClickMs = now;
    playTone(540, 0.06, waveForProfile(profile), 0.058, 700);
    triggerHaptic(8);
  },
  screenTap() {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - lastClickMs < 48) return;
    lastClickMs = now;
    playTone(760, 0.048, 'sine', 0.036, 1080);
    triggerHaptic(5);
  },
  intro() {
    [329.63, 392.0, 523.25, 659.25, 783.99].forEach((f, i) => {
      playTone(f, 0.28, 'triangle', 0.08, undefined, i * 0.08);
    });
  },
  // Dedicated Water Sort & glass flask interactions
  bottleSelect() {
    playTone(980, 0.08, 'sine', 0.07, 1260, 0);
    playTone(1480, 0.06, 'triangle', 0.035, 1620, 0.01);
    triggerHaptic(10);
  },
  bottleMove() {
    playTone(340, 0.11, 'sine', 0.045, 520, 0);
    triggerHaptic(8);
  },
  waterFill() {
    playTone(460, 0.1, 'sine', 0.06, 720, 0);
    playTone(620, 0.08, 'sine', 0.045, 860, 0.06);
  },
  correctMove() {
    playTone(523.25, 0.11, 'sine', 0.065, 659.25, 0);
    playTone(659.25, 0.14, 'triangle', 0.055, 783.99, 0.05);
  },
  levelStart() {
    [392.0, 523.25, 659.25].forEach((f, i) => {
      playTone(f, 0.18, 'triangle', 0.07, undefined, i * 0.07);
    });
  },
  place(profile: ThemeItem['soundProfile'] = 'crystal') {
    const base = profile === 'warm' ? 195 : profile === 'zen' ? 310 : 265;
    playTone(base, 0.09, waveForProfile(profile), 0.085, base * 1.32);
    triggerHaptic(14);
  },
  // Distinct Sudoku soft celesta ink tap
  sudokuTap() {
    playTone(698.46, 0.075, 'sine', 0.06, 740);
    triggerHaptic(7);
  },
  // Distinct 2048 rising merge chime
  merge2048(value = 4) {
    const pitchBoost = Math.min(8, Math.log2(Math.max(2, value)));
    const freq = 260 + pitchBoost * 58;
    playTone(freq, 0.13, 'triangle', 0.09, freq * 1.25, 0);
    playTone(freq * 1.5, 0.16, 'sine', 0.06, freq * 1.75, 0.04);
    triggerHaptic(14);
  },
  clear(lines = 1, profile: ThemeItem['soundProfile'] = 'crystal') {
    const root = 440 + Math.min(lines, 4) * 55;
    playTone(root, 0.14, waveForProfile(profile), 0.095, root * 1.25, 0);
    playTone(root * 1.25, 0.18, 'sine', 0.085, root * 1.5, 0.05);
    if (lines >= 2) {
      playTone(root * 1.5, 0.24, 'triangle', 0.09, root * 2.0, 0.1);
    }
    triggerHaptic(lines >= 2 ? [18, 25, 28] : 22);
  },
  invalid() {
    playTone(175, 0.12, 'sawtooth', 0.058, 125);
    triggerHaptic([12, 20, 12]);
  },
  reward() {
    playTone(523, 0.11, 'triangle', 0.09, undefined, 0);
    playTone(659, 0.11, 'triangle', 0.09, undefined, 0.065);
    playTone(784, 0.14, 'triangle', 0.09, undefined, 0.13);
    playTone(1046.5, 0.22, 'sine', 0.1, undefined, 0.19);
    triggerHaptic([12, 18, 24]);
  },
  victory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((note, idx) => {
      playTone(note, idx === 3 ? 0.48 : 0.17, 'triangle', 0.1, undefined, idx * 0.09);
    });
    triggerHaptic([20, 30, 20, 40, 35]);
  },
  gameOver() {
    playTone(320, 0.22, 'triangle', 0.08, 220, 0);
    playTone(220, 0.34, 'sine', 0.08, 150, 0.14);
    triggerHaptic([35, 30, 45]);
  },
  levelUp() {
    [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
      playTone(f, 0.22, 'triangle', 0.1, undefined, i * 0.07);
    });
    triggerHaptic([20, 25, 20, 25, 40]);
  },
  flip() {
    playTone(390, 0.07, 'sine', 0.065, 580);
    triggerHaptic(8);
  },
  // Legacy one-shot fallback if called outside continuous pour animation
  pour() {
    startWaterPour(0.3, 460);
  },
  bottlePure() {
    [587.33, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      playTone(f, 0.22, 'triangle', 0.09, undefined, i * 0.055);
    });
    triggerHaptic([16, 20, 26]);
  },
  note(idx: number) {
    const scale = [392.0, 493.88, 587.33, 783.99];
    playTone(scale[idx % scale.length], 0.18, 'triangle', 0.095);
    triggerHaptic(12);
  },
  arrowExit(combo = 1) {
    const base = 480 + Math.min(combo, 8) * 45;
    playTone(base, 0.11, 'triangle', 0.09, base * 1.45, 0);
    playTone(base * 1.5, 0.09, 'sine', 0.055, base * 1.9, 0.03);
    triggerHaptic(12);
  },
  arrowBlocked() {
    playTone(210, 0.13, 'sawtooth', 0.065, 118, 0);
    playTone(145, 0.16, 'triangle', 0.06, 92, 0.05);
    triggerHaptic([16, 20, 18]);
  },
  lifeLost() {
    playTone(300, 0.16, 'sawtooth', 0.07, 175, 0);
    playTone(190, 0.24, 'sine', 0.07, 110, 0.09);
    triggerHaptic([30, 25, 40]);
  },
  respawn() {
    [392.0, 523.25, 659.25, 783.99].forEach((f, i) => {
      playTone(f, 0.18, 'triangle', 0.085, f * 1.08, i * 0.055);
    });
    triggerHaptic([14, 18, 26]);
  },
};
