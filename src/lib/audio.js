import * as Tone from 'tone';

export const SYNTH_PRESETS = {
  piano: {
    label: 'Warm Keys (Piano)',
    type: 'poly',
    options: {
      oscillator: { type: 'triangle8' },
      envelope: { attack: 0.008, decay: 0.45, sustain: 0.22, release: 1.1 }
    }
  },
  epiano: {
    label: 'FM Electric Piano',
    type: 'fm',
    options: {
      harmonicity: 3.01,
      modulationIndex: 8,
      oscillator: { type: 'sine' },
      envelope: { attack: 0.006, decay: 0.6, sustain: 0.18, release: 0.9 },
      modulation: { type: 'triangle' },
      modulationEnvelope: { attack: 0.004, decay: 0.25, sustain: 0.05, release: 0.4 }
    }
  },
  chiptune: {
    label: '8-Bit Pulse (Chiptune)',
    type: 'poly',
    options: {
      oscillator: { type: 'square4' },
      envelope: { attack: 0.003, decay: 0.14, sustain: 0.35, release: 0.18 }
    }
  },
  rpgpad: {
    label: 'RPG Ambient Pad',
    type: 'poly',
    options: {
      oscillator: { type: 'fatsawtooth', count: 3, spread: 20 },
      envelope: { attack: 0.18, decay: 0.5, sustain: 0.65, release: 1.6 }
    }
  }
};

let currentPreset = 'piano';
let synth = null;
let filterNode = null;
let volumeNode = null;
let clickSynth = null;
let drumKick = null;
let drumHat = null;
let externalSynthMode = false;
let sustainPedalDown = false;
let masterCutoffHz = 9500;

const heldNotes = new Set();
const sustainedNotes = new Set();
const stateListeners = new Set();

function notifyAudioState() {
  const running = isAudioUnlocked();
  stateListeners.forEach((fn) => fn(running));
}

export function onAudioStateChange(listener) {
  stateListeners.add(listener);
  return () => stateListeners.delete(listener);
}

export function isAudioUnlocked() {
  try {
    return Tone.getContext().rawContext.state === 'running';
  } catch {
    return false;
  }
}

function ensureGraph() {
  if (!volumeNode) {
    volumeNode = new Tone.Volume(-4).toDestination();
  }
  if (!filterNode) {
    filterNode = new Tone.Filter({
      type: 'lowpass',
      frequency: masterCutoffHz,
      rolloff: -12,
      Q: 1.1
    }).connect(volumeNode);
  }
  if (!synth) {
    buildSynth(currentPreset);
  }
  if (!clickSynth) {
    clickSynth = new Tone.MembraneSynth({
      pitchDecay: 0.008,
      octaves: 2,
      envelope: { attack: 0.001, decay: 0.06, sustain: 0, release: 0.03 }
    }).connect(volumeNode);
  }
  if (!drumKick) {
    drumKick = new Tone.MembraneSynth({
      pitchDecay: 0.04,
      octaves: 5,
      envelope: { attack: 0.001, decay: 0.22, sustain: 0, release: 0.08 }
    }).connect(volumeNode);
  }
  if (!drumHat) {
    drumHat = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.001, decay: 0.055, sustain: 0, release: 0.02 }
    }).connect(volumeNode);
  }
}

function buildSynth(presetKey) {
  const cfg = SYNTH_PRESETS[presetKey] || SYNTH_PRESETS.piano;
  if (synth) {
    try {
      synth.releaseAll();
      synth.dispose();
    } catch {
      // ignore disposal races
    }
  }
  const VoiceClass = cfg.type === 'fm' ? Tone.FMSynth : Tone.Synth;
  synth = new Tone.PolySynth(VoiceClass, {
    maxPolyphony: 24,
    ...cfg.options
  }).connect(filterNode);
}

// Install global first-gesture unlock so clicking anywhere wakes AudioContext
if (typeof window !== 'undefined') {
  const unlockOnGesture = async () => {
    if (!isAudioUnlocked()) {
      try {
        await Tone.start();
        ensureGraph();
        notifyAudioState();
      } catch {
        // Ignore if gesture isn't accepted yet
      }
    } else {
      notifyAudioState();
    }
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach((evt) => {
    window.addEventListener(evt, unlockOnGesture, { passive: true });
  });
}

export async function unlockAudio() {
  await Tone.start();
  if (Tone.getContext().rawContext.state !== 'running') {
    await Tone.getContext().rawContext.resume();
  }
  ensureGraph();
  notifyAudioState();
  return isAudioUnlocked();
}

export function setPreset(presetKey) {
  if (!SYNTH_PRESETS[presetKey]) return;
  currentPreset = presetKey;
  if (filterNode) {
    buildSynth(presetKey);
  }
  heldNotes.clear();
  sustainedNotes.clear();
}

export function getPreset() {
  return currentPreset;
}

export function setExternalSynthMode(enabled) {
  externalSynthMode = Boolean(enabled);
  if (externalSynthMode && synth) {
    synth.releaseAll();
    heldNotes.clear();
    sustainedNotes.clear();
  }
}

export function getExternalSynthMode() {
  return externalSynthMode;
}

export function setFilterCutoff(norm01) {
  const clamped = Math.max(0.05, Math.min(1, norm01));
  // Exponential mapping 250 Hz -> 12000 Hz (great for MiniLab 3 Knob 1 CC 74!)
  masterCutoffHz = Math.round(250 * Math.pow(48, clamped));
  if (filterNode) {
    filterNode.frequency.rampTo(masterCutoffHz, 0.04);
  }
  return masterCutoffHz;
}

export function setMasterVolumeDb(db) {
  if (!volumeNode) ensureGraph();
  volumeNode.volume.rampTo(Math.max(-36, Math.min(4, db)), 0.04);
}

export function setSustainPedal(isDown) {
  sustainPedalDown = Boolean(isDown);
  if (!sustainPedalDown && synth) {
    sustainedNotes.forEach((midi) => {
      if (!heldNotes.has(midi)) {
        const freq = Tone.Frequency(midi, 'midi').toNote();
        synth.triggerRelease(freq);
      }
    });
    sustainedNotes.clear();
  }
}

export function noteOn(midi, velocity = 0.8) {
  heldNotes.add(midi);
  sustainedNotes.delete(midi);
  if (externalSynthMode) return;
  if (!isAudioUnlocked()) return;
  ensureGraph();
  const vel = Math.max(0.08, Math.min(1, velocity));
  const freq = Tone.Frequency(midi, 'midi').toNote();
  synth.triggerAttack(freq, Tone.now(), vel);
}

export function noteOff(midi) {
  heldNotes.delete(midi);
  if (externalSynthMode || !synth || !isAudioUnlocked()) return;
  if (sustainPedalDown) {
    sustainedNotes.add(midi);
    return;
  }
  const freq = Tone.Frequency(midi, 'midi').toNote();
  synth.triggerRelease(freq, Tone.now());
}

export function panicAllNotesOff() {
  heldNotes.clear();
  sustainedNotes.clear();
  sustainPedalDown = false;
  if (synth) {
    try {
      synth.releaseAll();
    } catch {
      // ignore
    }
  }
}

export async function playMidi(midi, duration = '8n', velocity = 0.78) {
  if (externalSynthMode) return;
  if (!isAudioUnlocked()) {
    try {
      await unlockAudio();
    } catch {
      return;
    }
  }
  if (!isAudioUnlocked()) return;
  ensureGraph();
  const freq = Tone.Frequency(midi, 'midi').toNote();
  synth.triggerAttackRelease(freq, duration, Tone.now(), velocity);
}

export async function playChord(midis, duration = '2n', velocity = 0.72) {
  if (externalSynthMode || !midis?.length) return;
  if (!isAudioUnlocked()) {
    try {
      await unlockAudio();
    } catch {
      return;
    }
  }
  if (!isAudioUnlocked()) return;
  ensureGraph();
  const freqs = midis.map((n) => Tone.Frequency(n, 'midi').toNote());
  synth.triggerAttackRelease(freqs, duration, Tone.now(), velocity);
}

export function playMetronomeClick(accent = false) {
  if (!isAudioUnlocked()) return;
  ensureGraph();
  clickSynth.triggerAttackRelease(accent ? 'C6' : 'G5', '32n', Tone.now(), accent ? 0.8 : 0.45);
}

export function playDrumStep(type = 'kick') {
  if (!isAudioUnlocked()) return;
  ensureGraph();
  if (type === 'kick') {
    drumKick.triggerAttackRelease('C1', '16n', Tone.now(), 0.85);
  } else {
    drumHat.triggerAttackRelease('32n', Tone.now(), 0.32);
  }
}
