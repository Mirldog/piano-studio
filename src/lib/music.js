export const NOTE_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
export const ASCII_NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const SCALES = {
  major: { name: 'Major (Ionian)', steps: [0, 2, 4, 5, 7, 9, 11, 12], vibe: 'Bright, heroic, safe town or overworld theme' },
  minor: { name: 'Natural Minor (Aeolian)', steps: [0, 2, 3, 5, 7, 8, 10, 12], vibe: 'Melancholic, dramatic story moments, ruins' },
  dorian: { name: 'Dorian Mode', steps: [0, 2, 3, 5, 7, 9, 10, 12], vibe: 'Adventure RPG exploration, cozy forest, Hollow Knight / Zelda vibe' },
  phrygian: { name: 'Phrygian Mode', steps: [0, 1, 3, 5, 7, 8, 10, 12], vibe: 'Boss battle tension, desert temple, dark sci-fi threat' },
  lydian: { name: 'Lydian Mode', steps: [0, 2, 4, 6, 7, 9, 11, 12], vibe: 'Floating islands, wonder, starfields, dream menus' },
  mixolydian: { name: 'Mixolydian Mode', steps: [0, 2, 4, 5, 7, 9, 10, 12], vibe: 'Upbeat kart racer, airship travel, retro adventure' },
  minorPentatonic: { name: 'Minor Pentatonic', steps: [0, 3, 5, 7, 10, 12], vibe: 'No wrong notes! Action stages, instant improvisation' }
};

export const CHORD_QUALITIES = {
  major: { label: 'Major Triad', intervals: [0, 4, 7], symbol: '' },
  minor: { label: 'Minor Triad', intervals: [0, 3, 7], symbol: 'm' },
  sus2: { label: 'Suspended 2nd', intervals: [0, 2, 7], symbol: 'sus2' },
  sus4: { label: 'Suspended 4th', intervals: [0, 5, 7], symbol: 'sus4' },
  maj7: { label: 'Major 7th', intervals: [0, 4, 7, 11], symbol: 'maj7' },
  min7: { label: 'Minor 7th', intervals: [0, 3, 7, 10], symbol: 'm7' },
  dom7: { label: 'Dominant 7th', intervals: [0, 4, 7, 10], symbol: '7' },
  dim: { label: 'Diminished', intervals: [0, 3, 6], symbol: 'dim' }
};

export const INTERVAL_DRILLS = [
  { name: 'Minor 2nd', semitones: 1, hint: 'Jaws / boss danger motif (1 semitone)' },
  { name: 'Major 2nd', semitones: 2, hint: 'One whole step — walking melody' },
  { name: 'Minor 3rd', semitones: 3, hint: 'Sad or mysterious minor chord color' },
  { name: 'Major 3rd', semitones: 4, hint: 'Warm, bright major chord color' },
  { name: 'Perfect 4th', semitones: 5, hint: 'Hero fanfare leap (5 semitones)' },
  { name: 'Perfect 5th', semitones: 7, hint: 'Star Wars / RPG open power interval (7 semitones)' },
  { name: 'Octave', semitones: 12, hint: 'Same note name, 12 semitones higher' }
];

export const GAME_MOOD_PRESETS = [
  {
    id: 'cozy-town',
    name: 'Cozy RPG Village',
    scale: 'lydian',
    root: 60, // C4
    bpm: 88,
    desc: 'Warm Lydian colors with smooth 25-key voice-led inversions.',
    chords: [
      { label: 'Cmaj7', notes: [60, 64, 67, 71] },
      { label: 'D/C', notes: [60, 62, 66, 69] },
      { label: 'Bm7 (inv)', notes: [59, 62, 66, 69] },
      { label: 'Em7 (inv)', notes: [59, 64, 67, 71] }
    ],
    steps: [true, false, false, true, false, false, true, false, true, false, false, true, false, false, true, false]
  },
  {
    id: 'mystic-dungeon',
    name: 'Mystic Forest / Ruins',
    scale: 'dorian',
    root: 62, // D4
    bpm: 96,
    desc: 'D Dorian progression (i - IV) — iconic melancholic-yet-hopeful exploration.',
    chords: [
      { label: 'Dm7', notes: [50, 53, 57, 60] },
      { label: 'G/D', notes: [50, 55, 59, 62] },
      { label: 'Dm7', notes: [50, 53, 57, 60] },
      { label: 'Asus4 → A', notes: [52, 57, 62, 64] }
    ],
    steps: [true, false, true, false, false, false, true, false, true, false, true, false, false, true, false, false]
  },
  {
    id: 'boss-arena',
    name: 'Cyber / Boss Encounter',
    scale: 'phrygian',
    root: 52, // E3
    bpm: 128,
    desc: 'Driving E Phrygian bII tension loop built for fast action.',
    chords: [
      { label: 'Em', notes: [52, 55, 59] },
      { label: 'Fmaj7/E', notes: [52, 53, 57, 60] },
      { label: 'Em', notes: [52, 55, 59] },
      { label: 'Dm (inv)', notes: [50, 53, 57] }
    ],
    steps: [true, false, true, true, true, false, true, false, true, false, true, true, true, false, true, true]
  },
  {
    id: 'sky-overworld',
    name: 'Heroic Overworld',
    scale: 'major',
    root: 60,
    bpm: 112,
    desc: 'Classic I - V - vi - IV adventure loop using compact inversions for 25 keys.',
    chords: [
      { label: 'C', notes: [60, 64, 67] },
      { label: 'G/B', notes: [59, 62, 67] },
      { label: 'Am', notes: [57, 60, 64] },
      { label: 'F (1st inv)', notes: [57, 60, 65] }
    ],
    steps: [true, false, false, false, true, false, true, false, true, false, false, false, true, false, true, false]
  }
];

export function noteToMidi(note) {
  const m = String(note).trim().replace('♯', '#').replace('♭', 'b').match(/^([A-Ga-g])([#b]?)(-?\d+)$/);
  if (!m) return 60;
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1].toUpperCase()];
  const acc = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  return (Number(m[3]) + 1) * 12 + base + acc;
}

export function midiToNote(midi, ascii = false) {
  const n = ((midi % 12) + 12) % 12;
  const oct = Math.floor(midi / 12) - 1;
  const table = ascii ? ASCII_NOTE_NAMES : NOTE_NAMES;
  return `${table[n]}${oct}`;
}

export function pitchClassName(midi) {
  return NOTE_NAMES[((midi % 12) + 12) % 12];
}

export function frequency(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function isBlack(midi) {
  return [1, 3, 6, 8, 10].includes(((midi % 12) + 12) % 12);
}

export function scaleNotes(root = 60, steps = [0, 2, 4, 5, 7, 9, 11, 12]) {
  return steps.map((s) => root + s);
}

export function scaleNotesAcrossRange(rootMidi, scaleKey, startMidi, count) {
  const scale = SCALES[scaleKey] || SCALES.major;
  const pcs = new Set(scale.steps.map((s) => (((rootMidi + s) % 12) + 12) % 12));
  const result = [];
  for (let m = startMidi; m < startMidi + count; m++) {
    if (pcs.has(((m % 12) + 12) % 12)) result.push(m);
  }
  return result;
}

export function buildChord(rootMidi, quality = 'major', inversion = 0) {
  const q = CHORD_QUALITIES[quality] || CHORD_QUALITIES.major;
  const notes = q.intervals.map((intv) => rootMidi + intv);
  for (let i = 0; i < inversion; i++) {
    notes[i % notes.length] += 12;
  }
  return notes.sort((a, b) => a - b);
}

// Real-time chord detector for live playing & MiniLab 3 Chord Mode
export function detectChord(activeMidis = []) {
  if (!activeMidis || activeMidis.length < 2) return null;
  const sorted = [...new Set(activeMidis)].sort((a, b) => a - b);
  const bassPc = ((sorted[0] % 12) + 12) % 12;
  const pcs = [...new Set(sorted.map((m) => ((m % 12) + 12) % 12))];

  if (pcs.length === 2) {
    const diff = (pcs[1] - pcs[0] + 12) % 12;
    if (diff === 7 || diff === 5) {
      const rootPc = diff === 7 ? pcs[0] : pcs[1];
      return `${NOTE_NAMES[rootPc]}5 (Power Chord)`;
    }
    return null;
  }

  const patterns = [
    { ints: [0, 4, 7, 11], suffix: 'maj7' },
    { ints: [0, 3, 7, 10], suffix: 'm7' },
    { ints: [0, 4, 7, 10], suffix: '7' },
    { ints: [0, 4, 7], suffix: '' },
    { ints: [0, 3, 7], suffix: 'm' },
    { ints: [0, 2, 7], suffix: 'sus2' },
    { ints: [0, 5, 7], suffix: 'sus4' },
    { ints: [0, 3, 6], suffix: 'dim' },
    { ints: [0, 4, 8], suffix: 'aug' }
  ];

  for (const root of pcs) {
    const rel = pcs.map((p) => (p - root + 12) % 12).sort((a, b) => a - b);
    for (const pat of patterns) {
      if (pat.ints.length === rel.length && pat.ints.every((v, idx) => v === rel[idx])) {
        const rootName = NOTE_NAMES[root];
        const slash = bassPc !== root ? `/${NOTE_NAMES[bassPc]}` : '';
        return `${rootName}${pat.suffix}${slash}`;
      }
    }
  }
  return null;
}

// Evaluate if a note or song range fits the current MiniLab 3 25-key window
export function getOctaveShiftHint(targetMidis, startMidi, keyCount) {
  if (!targetMidis?.length) return { fits: true, shiftOctaves: 0, message: '' };
  const minTarget = Math.min(...targetMidis);
  const maxTarget = Math.max(...targetMidis);
  const endMidi = startMidi + keyCount - 1;

  if (minTarget >= startMidi && maxTarget <= endMidi) {
    return { fits: true, shiftOctaves: 0, message: 'Fits current 25-key window' };
  }
  if (maxTarget - minTarget > keyCount - 1) {
    return { fits: false, shiftOctaves: 0, message: 'Wide range — use Auto-Fold 25-Key Mode' };
  }
  const shiftDown = Math.ceil((startMidi - minTarget) / 12);
  if (minTarget < startMidi) {
    return {
      fits: false,
      shiftOctaves: -shiftDown,
      message: `Press Oct- (${shiftDown}x) on MiniLab 3 or shift window down`
    };
  }
  const shiftUp = Math.ceil((maxTarget - endMidi) / 12);
  return {
    fits: false,
    shiftOctaves: shiftUp,
    message: `Press Oct+ (${shiftUp}x) on MiniLab 3 or shift window up`
  };
}
