import React, { useEffect, useMemo, useRef, useState } from 'react';
import Keyboard from './components/Keyboard.jsx';
import Staff from './components/Staff.jsx';
import { lessons } from './data/curriculum.js';
import { songs } from './data/songs.js';
import {
  CHORD_QUALITIES,
  GAME_MOOD_PRESETS,
  INTERVAL_DRILLS,
  NOTE_NAMES,
  SCALES,
  buildChord,
  detectChord,
  getOctaveShiftHint,
  midiToNote,
  noteToMidi,
  pitchClassName,
  scaleNotes,
  scaleNotesAcrossRange
} from './lib/music.js';
import {
  SYNTH_PRESETS,
  isAudioUnlocked,
  noteOff,
  noteOn,
  onAudioStateChange,
  panicAllNotesOff,
  playChord,
  playDrumStep,
  playMetronomeClick,
  playMidi,
  setExternalSynthMode,
  setFilterCutoff,
  setMasterVolumeDb,
  setPreset,
  setSustainPedal,
  unlockAudio
} from './lib/audio.js';
import {
  clearRecordedBuffer,
  configureMidiRouting,
  exportLoopToMidi,
  exportRetrospectiveMidi,
  getRecordedEventCount,
  initWebMidi,
  panicExternalMidi,
  recordNoteEvent,
  sendExternalChord,
  sendExternalNoteOff,
  sendExternalNoteOn
} from './lib/midi.js';

const NAV = [
  ['home', '⌂', 'Overview'],
  ['learn', '▤', 'Learn piano'],
  ['theory', '♬', 'Music theory'],
  ['production', '▥', 'Game music lab'],
  ['songs', '♫', 'Song library'],
  ['practice', '◷', 'Practice studio'],
  ['settings', '⚙', 'Settings']
];

const INITIAL_STATE = {
  completed: [],
  practiceDays: [],
  minutes: 0,
  keyboard: { count: 25, start: 48 }, // Arturia MiniLab 3: 25 keys (C3 to C5)
  bpm: 88,
  synthPreset: 'piano',
  externalSynth: false,
  midiInputId: 'all',
  midiOutputId: 'none',
  midiThru: true,
  appMidiOut: true,
  padTransport: true
};

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem('piano-studio-state') || '{}');
    const kb = { ...INITIAL_STATE.keyboard, ...(raw.keyboard || {}) };
    // Upgrade legacy 24-key default to 25-key MiniLab 3 layout so top C5 is playable
    if (!raw.minilabMigrated && kb.count === 24) {
      kb.count = 25;
    }
    return { ...INITIAL_STATE, ...raw, keyboard: kb, minilabMigrated: true };
  } catch {
    return INITIAL_STATE;
  }
}

export default function App() {
  const [page, setPage] = useState('home');
  const [state, setState] = useState(loadState);
  const [audioReady, setAudioReady] = useState(() => isAudioUnlocked());
  const [lesson, setLesson] = useState(lessons[0]);
  const [lessonHits, setLessonHits] = useState([]);
  const [notice, setNotice] = useState('');

  // MIDI & Live Performance State
  const [midiConnected, setMidiConnected] = useState(false);
  const [midiStatus, setMidiStatus] = useState('Not connected');
  const [midiInputs, setMidiInputs] = useState([]);
  const [midiOutputs, setMidiOutputs] = useState([]);
  const [lastMidiMsg, setLastMidiMsg] = useState('No MIDI activity yet');
  const [cutoffHz, setCutoffHz] = useState(9500);
  const [sustainActive, setSustainActive] = useState(false);
  const [active, setActive] = useState([]);
  const [ideaNoteCount, setIdeaNoteCount] = useState(0);

  // Sight-reading Drill State
  const [flash, setFlash] = useState(0);
  const [drillChoice, setDrillChoice] = useState(null);
  const [drillClef, setDrillClef] = useState('treble');
  const [drillStreak, setDrillStreak] = useState(0);
  const [answer, setAnswer] = useState(null);

  // Theory & Ear Training State
  const [theoryRoot, setTheoryRoot] = useState(60);
  const [theoryScale, setTheoryScale] = useState('dorian');
  const [chordRoot, setChordRoot] = useState(60);
  const [chordQuality, setChordQuality] = useState('major');
  const [chordInversion, setChordInversion] = useState(0);
  const [earTarget, setEarTarget] = useState(() => INTERVAL_DRILLS[5]); // Perfect 5th initial
  const [earRoot, setEarRoot] = useState(60);
  const [earScore, setEarScore] = useState({ right: 0, total: 0 });
  const [earFeedback, setEarFeedback] = useState('');

  // Song & Etude Coach State
  const [song, setSong] = useState(songs[0]);
  const [songIndex, setSongIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [waitMode, setWaitMode] = useState(true);
  const [autoFold25, setAutoFold25] = useState(false);
  const [loopSection, setLoopSection] = useState(false);
  const [songStats, setSongStats] = useState({ hits: 0, misses: 0 });
  const [tempo, setTempo] = useState(92);
  const [filter, setFilter] = useState('all');
  const [genre, setGenre] = useState('All');
  const [blackFilter, setBlackFilter] = useState('all');
  const [transpose, setTranspose] = useState(true);

  // Game Music Lab State
  const [moodId, setMoodId] = useState(GAME_MOOD_PRESETS[0].id);
  const [progChords, setProgChords] = useState(GAME_MOOD_PRESETS[0].chords);
  const [labScale, setLabScale] = useState(GAME_MOOD_PRESETS[0].scale);
  const [labRoot, setLabRoot] = useState(GAME_MOOD_PRESETS[0].root);
  const [steps, setSteps] = useState(GAME_MOOD_PRESETS[0].steps);
  const [drumsOn, setDrumsOn] = useState(true);
  const [chordsOn, setChordsOn] = useState(true);
  const [seqPlaying, setSeqPlaying] = useState(false);
  const [seqBpm, setSeqBpm] = useState(GAME_MOOD_PRESETS[0].bpm);
  const [seqIndex, setSeqIndex] = useState(-1);
  const [seqBar, setSeqBar] = useState(0);
  const [motifCall, setMotifCall] = useState([60, 67, 66, 67]);
  const [motifEchoIndex, setMotifEchoIndex] = useState(0);

  // Practice Studio State
  const [metronome, setMetronome] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(600);
  const [timerRunning, setTimerRunning] = useState(false);

  // Mutable refs to keep real-time MIDI / playback callbacks zero-latency & closure-safe
  const activeSetRef = useRef(new Set());
  const songCancelRef = useRef(false);
  const tapTimesRef = useRef([]);
  const handlersRef = useRef({});

  // Persist settings & progress
  useEffect(() => {
    localStorage.setItem('piano-studio-state', JSON.stringify(state));
  }, [state]);

  // Sync audio engine settings
  useEffect(() => {
    const unsub = onAudioStateChange((ready) => setAudioReady(ready));
    return unsub;
  }, []);

  useEffect(() => {
    setPreset(state.synthPreset);
  }, [state.synthPreset]);

  useEffect(() => {
    setExternalSynthMode(state.externalSynth);
  }, [state.externalSynth]);

  useEffect(() => {
    configureMidiRouting({
      inputId: state.midiInputId,
      outputId: state.midiOutputId,
      thruEnabled: state.midiThru,
      appOutEnabled: state.appMidiOut
    });
  }, [state.midiInputId, state.midiOutputId, state.midiThru, state.appMidiOut]);

  // Auto-attempt Web MIDI connection on mount if already granted in Chrome
  useEffect(() => {
    if (navigator.permissions && navigator.requestMIDIAccess) {
      navigator.permissions
        .query({ name: 'midi' })
        .then((res) => {
          if (res.state === 'granted') {
            connectMidi(true);
          }
        })
        .catch(() => {});
    }
  }, []);

  // Practice countdown timer
  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          logPracticeMinutes(10);
          return 600;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  // Metronome pulse with beat-1 accent
  useEffect(() => {
    if (!metronome) return;
    let beat = 0;
    const tick = () => {
      playMetronomeClick(beat % 4 === 0);
      beat = (beat + 1) % 4;
    };
    tick();
    const id = setInterval(tick, 60000 / Math.max(30, state.bpm));
    return () => clearInterval(id);
  }, [metronome, state.bpm]);

  // Game Music Lab 4-bar Multi-Track Loop Engine (Ostinato + Chords + Drums + Analog Lab MIDI Out)
  useEffect(() => {
    if (!seqPlaying) {
      setSeqIndex(-1);
      setSeqBar(0);
      panicExternalMidi();
      return;
    }
    let globalStep = 0;
    const stepMs = 60000 / Math.max(40, seqBpm) / 4;

    const tick = () => {
      const stepInBar = globalStep % 16;
      const barIdx = Math.floor(globalStep / 16) % Math.max(1, progChords.length);
      setSeqIndex(stepInBar);
      setSeqBar(barIdx);

      const currentChord = progChords[barIdx]?.notes || [60, 64, 67];

      // Trigger bar-start backing chord
      if (stepInBar === 0 && chordsOn) {
        const barDurSec = (stepMs * 15) / 1000;
        playChord(currentChord, barDurSec, 0.52);
        if (state.midiOutputId !== 'none') {
          sendExternalChord(currentChord, stepMs * 15, 0.62);
        }
      }

      // Trigger 16-step bass/ostinato pulse
      if (steps[stepInBar]) {
        const rootBass = currentChord[0] - 12;
        const bassNote = stepInBar % 4 === 0 ? rootBass : rootBass + 7;
        playMidi(bassNote, '16n', stepInBar % 4 === 0 ? 0.84 : 0.64);
        if (state.midiOutputId !== 'none') {
          sendExternalChord([bassNote], stepMs * 0.8, 0.78);
        }
      }

      // Trigger light game percussion pulse
      if (drumsOn) {
        if (stepInBar % 4 === 0) playDrumStep('kick');
        else if (stepInBar % 2 === 0) playDrumStep('hat');
      }

      globalStep = (globalStep + 1) % (16 * Math.max(1, progChords.length));
    };

    tick();
    const id = setInterval(tick, stepMs);
    return () => clearInterval(id);
  }, [seqPlaying, seqBpm, steps, progChords, drumsOn, chordsOn, state.midiOutputId]);

  // Derived song transposition & 25-key smart folding
  const songNeedsTranspose =
    noteToMidi(song.lowest) < state.keyboard.start ||
    noteToMidi(song.highest) > state.keyboard.start + state.keyboard.count - 1;

  const songTransposeOffset = useMemo(() => {
    if (!songNeedsTranspose) return 0;
    const high = noteToMidi(song.highest);
    const low = noteToMidi(song.lowest);
    const min = state.keyboard.start;
    const max = min + state.keyboard.count - 1;
    if (high - 12 <= max && low - 12 >= min) return -12;
    if (low + 12 >= min && high + 12 <= max) return 12;
    return high > max ? -12 : 12;
  }, [song, songNeedsTranspose, state.keyboard.start, state.keyboard.count]);

  const adaptedSongNotes = useMemo(() => {
    const min = state.keyboard.start;
    const max = min + state.keyboard.count - 1;
    return song.notes.map(([n, dur]) => {
      let m = noteToMidi(n) + songTransposeOffset;
      if (autoFold25) {
        while (m < min) m += 12;
        while (m > max) m -= 12;
      }
      return [midiToNote(m, true), dur, m];
    });
  }, [song, songTransposeOffset, autoFold25, state.keyboard.start, state.keyboard.count]);

  const drillNotes =
    drillClef === 'treble'
      ? ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5']
      : ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4'];
  const drillNote = drillNotes[flash % drillNotes.length];
  const drillMidi = noteToMidi(drillNote);

  const lessonTargetMidis = useMemo(
    () => (lesson.targetNotes || []).map((n) => noteToMidi(n)),
    [lesson]
  );

  // Unified Note On / Off handlers for Hardware MIDI, Computer Keys, and On-Screen Touch
  function handleLiveNoteOn(midi, velocity = 0.82, source = 'ui') {
    activeSetRef.current.add(midi);
    setActive([...activeSetRef.current]);
    noteOn(midi, velocity);

    if (source !== 'midi') {
      recordNoteEvent('on', midi, velocity);
      if (state.midiOutputId !== 'none' && state.appMidiOut) {
        sendExternalNoteOn(midi, velocity);
      }
    }
    setIdeaNoteCount(getRecordedEventCount());

    // Context-sensitive interactive coaching
    if (page === 'learn') {
      // Check lesson keyboard task
      if (lessonTargetMidis.includes(midi)) {
        setLessonHits((prev) => (prev.includes(midi) ? prev : [...prev, midi]));
      }
      // Check live MIDI note-reading flashcard drill (match exact pitch or pitch class if octave shifted)
      if (midi === drillMidi) {
        setDrillChoice(drillNote[0]);
        setDrillStreak((s) => s + 1);
        setTimeout(() => {
          setFlash((f) => f + 1);
          setDrillChoice(null);
        }, 420);
      }
    } else if (page === 'songs' && waitMode && !playing) {
      const expectedMidi = adaptedSongNotes[songIndex]?.[2];
      if (expectedMidi !== undefined) {
        if (midi === expectedMidi) {
          setSongStats((st) => ({ ...st, hits: st.hits + 1 }));
          setSongIndex((idx) => {
            const next = idx + 1;
            if (next >= adaptedSongNotes.length) {
              setNotice(`Finished "${song.title}"! Great playing.`);
              return loopSection ? 0 : 0;
            }
            return next;
          });
        } else {
          setSongStats((st) => ({ ...st, misses: st.misses + 1 }));
        }
      }
    } else if (page === 'production') {
      // Motif Call & Response interactive echo check
      if (motifCall[motifEchoIndex] === midi) {
        const nextIdx = motifEchoIndex + 1;
        if (nextIdx >= motifCall.length) {
          setMotifEchoIndex(0);
          setNotice('Motif Call nailed! Now improvise your 1-bar Response & click Capture Idea (.mid).');
        } else {
          setMotifEchoIndex(nextIdx);
        }
      }
    }
  }

  function handleLiveNoteOff(midi, source = 'ui') {
    activeSetRef.current.delete(midi);
    setActive([...activeSetRef.current]);
    noteOff(midi);
    if (source !== 'midi') {
      recordNoteEvent('off', midi, 0);
      if (state.midiOutputId !== 'none' && state.appMidiOut) {
        sendExternalNoteOff(midi);
      }
    }
  }

  function shiftKeyboardOctave(deltaOctaves) {
    setState((s) => {
      const nextStart = Math.max(24, Math.min(84, s.keyboard.start + deltaOctaves * 12));
      return { ...s, keyboard: { ...s.keyboard, start: nextStart } };
    });
  }

  // Keep latest handlers in ref so Web MIDI listener never suffers from stale React state
  handlersRef.current = {
    onMidiNoteOn: (midi, vel) => {
      setLastMidiMsg(`Note ${midiToNote(midi)} (vel ${Math.round(vel * 127)})`);
      handleLiveNoteOn(midi, vel, 'midi');
    },
    onMidiNoteOff: (midi) => {
      handleLiveNoteOff(midi, 'midi');
    },
    onMidiPad: (padIndex) => {
      const padNum = padIndex + 1;
      setLastMidiMsg(`MiniLab Pad ${padNum}`);
      if (!state.padTransport) {
        // Finger-drum mode when transport control is toggled off
        playDrumStep(padIndex % 2 === 0 ? 'kick' : 'hat');
        return;
      }
      if (padNum === 1) {
        if (page === 'production') setSeqPlaying((p) => !p);
        else if (page === 'songs') toggleSongDemo();
        else if (page === 'practice') setTimerRunning((r) => !r);
        else playEarInterval(earRoot, earTarget);
      } else if (padNum === 2) {
        if (page === 'songs') {
          setWaitMode((w) => !w);
          setNotice(`Wait-Mode Coach ${!waitMode ? 'enabled' : 'disabled'}`);
        } else {
          generateNewMotif();
        }
      } else if (padNum === 3) {
        setMetronome((m) => !m);
      } else if (padNum === 4) {
        setSongIndex(0);
        setLessonHits([]);
        setSongStats({ hits: 0, misses: 0 });
        setNotice('Reset phrase & task cursor');
      } else if (padNum === 5) {
        if (page === 'songs') {
          const idx = songs.findIndex((s) => s.id === song.id);
          const prev = songs[(idx - 1 + songs.length) % songs.length];
          setSong(prev);
          setSongIndex(0);
        } else {
          const idx = lessons.findIndex((l) => l.id === lesson.id);
          chooseLesson(lessons[(idx - 1 + lessons.length) % lessons.length]);
        }
      } else if (padNum === 6) {
        if (page === 'songs') {
          const idx = songs.findIndex((s) => s.id === song.id);
          const next = songs[(idx + 1) % songs.length];
          setSong(next);
          setSongIndex(0);
        } else {
          const idx = lessons.findIndex((l) => l.id === lesson.id);
          chooseLesson(lessons[(idx + 1) % lessons.length]);
        }
      } else if (padNum === 7) {
        shiftKeyboardOctave(-1);
      } else if (padNum === 8) {
        shiftKeyboardOctave(1);
      }
    },
    onMidiCC: (cc, val) => {
      setLastMidiMsg(`CC ${cc} → ${val}`);
      if (cc === 64) {
        const down = val >= 64;
        setSustainActive(down);
        setSustainPedal(down);
      } else if (cc === 74) {
        const hz = setFilterCutoff(val / 127);
        setCutoffHz(hz);
      } else if (cc === 71 || cc === 76) {
        const newBpm = Math.round(45 + (val / 127) * 135);
        if (page === 'production') setSeqBpm(newBpm);
        else if (page === 'songs') setTempo(newBpm);
        else setState((s) => ({ ...s, bpm: newBpm }));
      } else if (cc === 7) {
        const db = -32 + (val / 127) * 34;
        setMasterVolumeDb(db);
      }
    }
  };

  // Computer keyboard polyphonic playing (A W S E D F T G Y H U J K + [ / ] octave shift)
  useEffect(() => {
    const keyMap = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12 };
    const downKeys = new Map();

    const onKeyDown = (e) => {
      if (e.repeat || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === '[') {
        shiftKeyboardOctave(-1);
        return;
      }
      if (e.key === ']') {
        shiftKeyboardOctave(1);
        return;
      }
      const k = e.key.toLowerCase();
      const offset = keyMap[k];
      if (offset !== undefined && !downKeys.has(k)) {
        const midi = state.keyboard.start + offset;
        downKeys.set(k, midi);
        handleLiveNoteOn(midi, 0.8, 'kbd');
      }
    };

    const onKeyUp = (e) => {
      const k = e.key.toLowerCase();
      if (downKeys.has(k)) {
        const midi = downKeys.get(k);
        downKeys.delete(k);
        handleLiveNoteOff(midi, 'kbd');
      }
    };

    const onWindowBlur = () => {
      downKeys.forEach((midi) => handleLiveNoteOff(midi, 'kbd'));
      downKeys.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [state.keyboard.start, page, lesson, song, songIndex, waitMode, playing, drillMidi, motifCall, motifEchoIndex]);

  async function connectMidi(silent = false) {
    if (!silent) {
      await unlockAudio().catch(() => {});
    }
    const res = await initWebMidi({
      onNoteOn: (m, v) => handlersRef.current.onMidiNoteOn?.(m, v),
      onNoteOff: (m) => handlersRef.current.onMidiNoteOff?.(m),
      onPadTrigger: (idx) => handlersRef.current.onMidiPad?.(idx),
      onControlChange: (cc, val) => handlersRef.current.onMidiCC?.(cc, val),
      onPortsChanged: ({ inputs, outputs, selectedInputId }) => {
        setMidiInputs(inputs);
        setMidiOutputs(outputs);
        if (inputs.length > 0) {
          setMidiConnected(true);
          const chosen = inputs.find((i) => i.id === selectedInputId);
          setMidiStatus(
            chosen
              ? `Connected: ${chosen.name}`
              : `Connected (${inputs.filter((i) => !i.isMcu).map((i) => i.name).join(', ')})`
          );
          if (state.midiInputId === 'all' && selectedInputId !== 'all') {
            setState((s) => ({ ...s, midiInputId: selectedInputId }));
          }
        } else {
          setMidiConnected(false);
          setMidiStatus('No MIDI controller detected — check MiniLab 3 USB cable.');
        }
      }
    });

    if (!res.ok) {
      setMidiConnected(false);
      setMidiStatus(res.reason);
      if (!silent) setNotice(res.reason);
    } else if (res.inputCount === 0 && !silent) {
      setNotice('Web MIDI ready, but no USB keyboard detected yet.');
    } else if (!silent) {
      setNotice('MIDI connected! Play your MiniLab 3 keys, pads, or knobs.');
    }
  }

  async function handleEnableAudio() {
    const ok = await unlockAudio();
    setAudioReady(ok);
    if (ok) {
      playChord([60, 64, 67, 72], '4n', 0.65);
      setNotice('Browser audio engine unlocked and ready!');
    }
  }

  function triggerPreviewNotes(midis, durationSec = 0.6) {
    playChord(midis, durationSec, 0.75);
    if (state.midiOutputId !== 'none' && state.appMidiOut) {
      sendExternalChord(midis, durationSec * 1000, 0.78);
    }
  }

  function handleCaptureIdea() {
    const bpmToUse = page === 'production' ? seqBpm : page === 'songs' ? tempo : state.bpm;
    const ok = exportRetrospectiveMidi(bpmToUse, `piano-studio-idea-${bpmToUse}bpm.mid`);
    if (ok) {
      setNotice('Downloaded last 45s performance as a .MID file for your DAW!');
    } else {
      setNotice('Play a few notes on your MiniLab 3 or keyboard first, then click Capture Idea!');
    }
  }

  function loadMoodPreset(preset) {
    setMoodId(preset.id);
    setProgChords(preset.chords);
    setLabScale(preset.scale);
    setLabRoot(preset.root);
    setSteps([...preset.steps]);
    setSeqBpm(preset.bpm);
    const pool = scaleNotes(preset.root, SCALES[preset.scale].steps).slice(0, 6);
    setMotifCall([pool[0], pool[4] || pool[2], pool[3] || pool[1], pool[2]]);
    setMotifEchoIndex(0);
    setNotice(`Loaded "${preset.name}" 4-bar VGM template.`);
  }

  function generateNewMotif() {
    const scaleObj = SCALES[labScale] || SCALES.dorian;
    const pool = scaleNotes(labRoot, scaleObj.steps).filter(
      (m) => m >= state.keyboard.start && m <= state.keyboard.start + state.keyboard.count - 1
    );
    const usable = pool.length >= 4 ? pool : [60, 62, 63, 65, 67];
    const pick = () => usable[Math.floor(Math.random() * Math.min(6, usable.length))];
    const nextMotif = [usable[0], pick(), pick(), pick()];
    setMotifCall(nextMotif);
    setMotifEchoIndex(0);
    playMotifCall(nextMotif);
  }

  async function playMotifCall(notesArr = motifCall) {
    await unlockAudio().catch(() => {});
    const beatMs = 60000 / Math.max(50, seqBpm);
    for (let i = 0; i < notesArr.length; i++) {
      const m = notesArr[i];
      triggerPreviewNotes([m], (beatMs * 0.8) / 1000);
      await new Promise((r) => setTimeout(r, beatMs));
    }
  }

  function playEarInterval(root = earRoot, target = earTarget) {
    const pair = [root, root + target.semitones];
    playMidi(pair[0], '4n', 0.78);
    if (state.midiOutputId !== 'none' && state.appMidiOut) {
      sendExternalChord([pair[0]], 380, 0.78);
    }
    setTimeout(() => {
      playMidi(pair[1], '2n', 0.82);
      if (state.midiOutputId !== 'none' && state.appMidiOut) {
        sendExternalChord([pair[1]], 650, 0.82);
      }
    }, 440);
  }

  function rollNextEarQuestion() {
    const nextTarget = INTERVAL_DRILLS[Math.floor(Math.random() * INTERVAL_DRILLS.length)];
    const nextRoot = 55 + Math.floor(Math.random() * 10); // G3..E4 fits 25-key window
    setEarTarget(nextTarget);
    setEarRoot(nextRoot);
    setEarFeedback('');
    playEarInterval(nextRoot, nextTarget);
  }

  async function toggleSongDemo() {
    if (playing) {
      songCancelRef.current = true;
      setPlaying(false);
      return;
    }
    await unlockAudio().catch(() => {});
    songCancelRef.current = false;
    setPlaying(true);

    const startAt = songIndex >= adaptedSongNotes.length - 1 ? 0 : songIndex;
    for (let i = startAt; i < adaptedSongNotes.length; i++) {
      if (songCancelRef.current) break;
      setSongIndex(i);
      const [, dur, midiNum] = adaptedSongNotes[i];
      const durSec = Math.max(0.14, (dur * 60) / tempo);
      triggerPreviewNotes([midiNum], durSec * 0.9);
      await new Promise((r) => setTimeout(r, (dur * 60000) / tempo));
    }
    setPlaying(false);
  }

  function handleTapTempo() {
    const now = performance.now();
    const recent = tapTimesRef.current.filter((t) => now - t < 3000);
    recent.push(now);
    tapTimesRef.current = recent.slice(-5);
    playMetronomeClick(true);
    if (tapTimesRef.current.length >= 2) {
      const diffs = [];
      for (let i = 1; i < tapTimesRef.current.length; i++) {
        diffs.push(tapTimesRef.current[i] - tapTimesRef.current[i - 1]);
      }
      const avgMs = diffs.reduce((a, b) => a + b, 0) / diffs.length;
      const tappedBpm = Math.max(40, Math.min(200, Math.round(60000 / avgMs)));
      setState((s) => ({ ...s, bpm: tappedBpm }));
    }
  }

  function completeLesson(id) {
    setState((s) => ({ ...s, completed: [...new Set([...s.completed, id])] }));
    setNotice('Lesson completed — nice work!');
  }

  function logPracticeMinutes(mins = 10) {
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    setState((s) => ({
      ...s,
      practiceDays: [...new Set([...(s.practiceDays || []), today])],
      minutes: s.minutes + mins
    }));
    setNotice(`+${mins} practice minutes logged! Keep the streak alive.`);
  }

  function chooseLesson(l) {
    setLesson(l);
    setLessonHits([]);
    setAnswer(null);
    setPage('learn');
  }

  const streak = useMemo(() => {
    let n = 0;
    const d = new Date();
    const days = new Set(state.practiceDays || []);
    const fmt = (dt) =>
      `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    while (days.has(fmt(d)) || days.has(d.toISOString().slice(0, 10))) {
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  }, [state.practiceDays]);

  const liveChord = useMemo(() => detectChord(active), [active]);

  const filteredSongs = useMemo(() => {
    return songs.filter((s) => {
      const low = noteToMidi(s.lowest);
      const high = noteToMidi(s.highest);
      const min = state.keyboard.start;
      const max = min + state.keyboard.count - 1;
      const fits = low >= min && high <= max;
      const octaveFits =
        autoFold25 ||
        (low - 12 >= min && high - 12 <= max) ||
        (low + 12 >= min && high + 12 <= max);
      return (
        (genre === 'All' || s.genre === genre) &&
        (blackFilter === 'all' || (blackFilter === 'yes' ? s.black : !s.black)) &&
        (filter === 'all' || (filter === 'easy' ? s.difficulty <= 1 : s.difficulty >= 2)) &&
        (fits || (transpose && octaveFits))
      );
    });
  }, [genre, blackFilter, filter, transpose, autoFold25, state.keyboard.start, state.keyboard.count]);

  const songOctaveHint = useMemo(
    () =>
      getOctaveShiftHint(
        adaptedSongNotes.map((n) => n[2]),
        state.keyboard.start,
        state.keyboard.count
      ),
    [adaptedSongNotes, state.keyboard.start, state.keyboard.count]
  );

  const builtChordMidis = useMemo(
    () => buildChord(chordRoot, chordQuality, chordInversion),
    [chordRoot, chordQuality, chordInversion]
  );

  const theoryScaleMidis = useMemo(
    () => scaleNotesAcrossRange(theoryRoot, theoryScale, state.keyboard.start, state.keyboard.count),
    [theoryRoot, theoryScale, state.keyboard.start, state.keyboard.count]
  );

  const labGuideMidis = useMemo(
    () => scaleNotesAcrossRange(labRoot, labScale, state.keyboard.start, state.keyboard.count),
    [labRoot, labScale, state.keyboard.start, state.keyboard.count]
  );

  const done = state.completed.length;
  const progress = Math.round((done / lessons.length) * 100);
  const highestKeyMidi = state.keyboard.start + state.keyboard.count - 1;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">♬</div>
          <div>
            <b>Piano Studio</b>
            <small>MINILAB 3 · VGM EDITION</small>
          </div>
        </div>
        <nav>
          {NAV.map(([id, icon, label]) => (
            <button
              key={id}
              className={page === id ? 'nav-item selected' : 'nav-item'}
              onClick={() => setPage(id)}
            >
              <span>{icon}</span>
              {label}
            </button>
          ))}
        </nav>

        <div className="sidebar-widget">
          <span className="eyebrow">25-KEY WINDOW</span>
          <div className="octave-bar">
            <button
              type="button"
              className="mini-btn"
              title="Shift Octave Down ([ or Pad 7)"
              onClick={() => shiftKeyboardOctave(-1)}
            >
              Oct −
            </button>
            <strong>
              {midiToNote(state.keyboard.start)}–{midiToNote(highestKeyMidi)}
            </strong>
            <button
              type="button"
              className="mini-btn"
              title="Shift Octave Up (] or Pad 8)"
              onClick={() => shiftKeyboardOctave(1)}
            >
              Oct +
            </button>
          </div>
          <small className="sidebar-hint">
            {sustainActive ? '● Hold / Sustain ON' : `Filter: ${cutoffHz} Hz`}
          </small>
        </div>

        <div className="sidebar-bottom">
          <div className={`midi-dot ${midiConnected ? 'connected' : ''}`} />
          <span title={midiStatus}>
            {midiConnected ? midiStatus : 'Click MIDI in top bar to connect'}
          </span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="mobile-brand">♬ Piano Studio</div>

          <div className="studio-toolbar">
            {!audioReady && !state.externalSynth ? (
              <button type="button" className="status-pill warn" onClick={handleEnableAudio}>
                🔇 Enable Browser Audio
              </button>
            ) : (
              <button
                type="button"
                className={`status-pill ${state.externalSynth ? 'analog' : 'ready'}`}
                onClick={() =>
                  setState((s) => ({ ...s, externalSynth: !s.externalSynth }))
                }
                title="Toggle between built-in browser synth and silent Analog Lab monitoring mode"
              >
                {state.externalSynth ? '🎛 Analog Lab Mode (Muted)' : '🔊 Synth Active'}
              </button>
            )}

            {!state.externalSynth && (
              <select
                className="toolbar-select"
                aria-label="Synth sound preset"
                value={state.synthPreset}
                onChange={(e) =>
                  setState((s) => ({ ...s, synthPreset: e.target.value }))
                }
              >
                {Object.entries(SYNTH_PRESETS).map(([key, cfg]) => (
                  <option key={key} value={key}>
                    {cfg.label}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              className={`status-pill ${midiConnected ? 'ready' : ''}`}
              onClick={() => (midiConnected ? setPage('settings') : connectMidi(false))}
            >
              {midiConnected ? '🎹 MiniLab Ready' : '🔌 Connect MIDI'}
            </button>

            <div className="chord-readout" title="Live chord & incoming MIDI monitor">
              {liveChord
                ? `Chord: ${liveChord}`
                : active.length === 1
                ? `Note: ${midiToNote(active[0])}`
                : lastMidiMsg}
            </div>

            <button
              type="button"
              className="status-pill capture"
              onClick={handleCaptureIdea}
              title="Download the last 45 seconds of anything you played as a .MID file"
            >
              💾 Capture Idea {ideaNoteCount > 0 ? `(${ideaNoteCount})` : '(.mid)'}
            </button>
          </div>
        </header>

        {page === 'home' && (
          <section className="content">
            <div className="hero">
              <div>
                <span className="eyebrow accent">ARTURIA MINILAB 3 · GAME COMPOSER WORKSPACE</span>
                <h1>
                  Master the basics.
                  <br />
                  <em>Score your worlds.</em>
                </h1>
                <p>
                  Tailored for your 25-key MiniLab 3 and Analog Lab workflow — build real keyboard
                  fundamentals, explore RPG modes &amp; voice-led chords, and export loops straight to your DAW.
                </p>
                <div className="hero-actions">
                  <button
                    className="primary"
                    onClick={() =>
                      chooseLesson(lessons.find((l) => !state.completed.includes(l.id)) || lessons[0])
                    }
                  >
                    Continue learning <span>→</span>
                  </button>
                  {!midiConnected && (
                    <button className="secondary" onClick={() => connectMidi(false)}>
                      🔌 Connect MiniLab 3
                    </button>
                  )}
                </div>
              </div>
              <div className="hero-art">
                <div className="orbit orbit-a" />
                <div className="orbit orbit-b" />
                <div className="music-glyph">♫</div>
                <div className="hero-note note-a">♪</div>
                <div className="hero-note note-b">♩</div>
              </div>
            </div>

            <div className="panel live-jam-strip">
              <div className="panel-head">
                <div>
                  <span className="eyebrow accent">INSTANT 25-KEY SANDBOX ({midiToNote(state.keyboard.start)}–{midiToNote(highestKeyMidi)})</span>
                  <h3>Live Play &amp; Chord Detector</h3>
                </div>
                <div className="inline-actions">
                  <button className="mini-btn" onClick={() => shiftKeyboardOctave(-1)}>
                    Oct −
                  </button>
                  <button className="mini-btn" onClick={() => shiftKeyboardOctave(1)}>
                    Oct +
                  </button>
                  <button
                    className="mini-btn"
                    onClick={() => {
                      activeSetRef.current.clear();
                      setActive([]);
                      setSustainActive(false);
                      panicAllNotesOff();
                      panicExternalMidi();
                    }}
                  >
                    Panic (All Off)
                  </button>
                </div>
              </div>
              <Keyboard
                start={state.keyboard.start}
                count={state.keyboard.count}
                active={active}
                onPlay={(m, v) => handleLiveNoteOn(m, v, 'ui')}
                onStop={(m) => handleLiveNoteOff(m, 'ui')}
              />
              <p className="muted small">
                Play your Arturia MiniLab 3, click keys, or use computer keys <b>A W S E D F T G Y H U J K</b> (and <b>[</b> / <b>]</b> to shift octaves). Hold multiple keys to identify chords in real time.
              </p>
            </div>

            <div className="stats-grid">
              <Stat
                label="COURSE PROGRESS"
                value={`${progress}%`}
                sub={`${done} of ${lessons.length} lessons`}
                icon="◷"
              />
              <Stat
                label="PRACTICE STREAK"
                value={`${streak} days`}
                sub="Consistency builds muscle memory"
                icon="✦"
              />
              <Stat
                label="TOTAL PRACTICE"
                value={`${state.minutes} min`}
                sub="Logged studio time"
                icon="♫"
              />
            </div>

            <div className="section-heading">
              <div>
                <span className="eyebrow">YOUR NEXT STEP</span>
                <h2>Piano to VGM learning path</h2>
              </div>
              <button className="text-button" onClick={() => setPage('learn')}>
                All {lessons.length} lessons →
              </button>
            </div>

            <div className="lesson-grid">
              {lessons.slice(0, 4).map((l, i) => (
                <button className="lesson-card" key={l.id} onClick={() => chooseLesson(l)}>
                  <div className="card-top">
                    <span className="lesson-number">0{i + 1}</span>
                    <span className={state.completed.includes(l.id) ? 'complete-mark' : 'duration'}>
                      {state.completed.includes(l.id) ? '✓ Complete' : `${l.minutes} min`}
                    </span>
                  </div>
                  <h3>{l.title}</h3>
                  <p>{l.body.slice(0, 95)}…</p>
                  <span className="card-link">
                    {state.completed.includes(l.id) ? 'Review lesson' : 'Start lesson'} →
                  </span>
                </button>
              ))}
            </div>

            <div className="feature-banner">
              <div>
                <span className="eyebrow accent">FOR GAME COMPOSERS</span>
                <h2>4-Bar Game Loops, Modes &amp; Analog Lab Routing.</h2>
                <p>
                  Load RPG village, dungeon, or boss progressions, jam melodies over glowing scale guides,
                  pipe MIDI directly into Analog Lab, and export multi-track <code>.mid</code> files.
                </p>
                <button className="secondary" onClick={() => setPage('production')}>
                  Open Game Music Lab →
                </button>
              </div>
              <div className="banner-symbol">◉</div>
            </div>
          </section>
        )}

        {page === 'learn' && (
          <section className="content">
            <PageTitle
              eyebrow="PIANO & COMPOSER FOUNDATIONS"
              title="Learn piano"
              desc="From 25-key landmarks and sight-reading to RPG modes, motifs, and voice leading."
            />
            <div className="learn-layout">
              <div className="lesson-list">
                {lessons.map((l, i) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      setLesson(l);
                      setLessonHits([]);
                      setAnswer(null);
                    }}
                    className={`lesson-row ${lesson.id === l.id ? 'active' : ''}`}
                  >
                    <span className="lesson-index">
                      {state.completed.includes(l.id) ? '✓' : String(i + 1).padStart(2, '0')}
                    </span>
                    <span>
                      <b>{l.title}</b>
                      <small>
                        {l.unit} · {l.minutes} min
                      </small>
                    </span>
                  </button>
                ))}
              </div>

              <article className="lesson-panel">
                <span className="eyebrow accent">
                  {lesson.unit.toUpperCase()} · {lesson.level.toUpperCase()}
                </span>
                <h2>{lesson.title}</h2>
                <p className="lead">{lesson.body}</p>

                <div className="lesson-steps">
                  {lesson.steps.map((s, i) => (
                    <div className="step" key={i}>
                      <span>{i + 1}</span>
                      <p>{s}</p>
                    </div>
                  ))}
                </div>

                <div className="task-box">
                  <div className="panel-head">
                    <div>
                      <b>Interactive 25-Key Task</b>
                      <p>{lesson.task}</p>
                    </div>
                    {lessonTargetMidis.length > 0 && (
                      <span className="badge-pill">
                        {lessonHits.length} / {lessonTargetMidis.length} target notes played
                      </span>
                    )}
                  </div>

                  {lessonTargetMidis.length > 0 && (
                    <div className="target-chips">
                      {lessonTargetMidis.map((m) => (
                        <button
                          type="button"
                          key={m}
                          className={`chip ${lessonHits.includes(m) ? 'done' : ''}`}
                          onClick={() => {
                            handleLiveNoteOn(m, 0.8, 'ui');
                            setTimeout(() => handleLiveNoteOff(m, 'ui'), 320);
                          }}
                        >
                          {lessonHits.includes(m) ? '✓ ' : ''}
                          {midiToNote(m)}
                        </button>
                      ))}
                      {lessonHits.length > 0 && (
                        <button
                          type="button"
                          className="mini-btn"
                          onClick={() => setLessonHits([])}
                        >
                          Reset check
                        </button>
                      )}
                    </div>
                  )}

                  <Keyboard
                    start={state.keyboard.start}
                    count={state.keyboard.count}
                    active={active}
                    target={lessonTargetMidis.filter((m) => !lessonHits.includes(m))}
                    highlight={lessonHits}
                    onPlay={(m, v) => handleLiveNoteOn(m, v, 'ui')}
                    onStop={(m) => handleLiveNoteOff(m, 'ui')}
                  />
                </div>

                <div className="quiz-box">
                  <span className="eyebrow">QUICK CHECK</span>
                  <h3>{lesson.quiz.q}</h3>
                  <div className="answer-list">
                    {lesson.quiz.a.map((a, i) => (
                      <button
                        key={a}
                        onClick={() => setAnswer(i)}
                        className={`answer ${answer === i ? 'chosen' : ''} ${
                          answer !== null && i === lesson.quiz.correct ? 'correct' : ''
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                  {answer !== null && (
                    <p className={answer === lesson.quiz.correct ? 'feedback good' : 'feedback'}>
                      {answer === lesson.quiz.correct ? 'Correct! ' : 'Not quite. '}
                      {lesson.quiz.why}
                    </p>
                  )}
                  <button
                    className="primary"
                    onClick={() => {
                      completeLesson(lesson.id);
                      setAnswer(null);
                    }}
                  >
                    Mark lesson complete ✓
                  </button>
                </div>

                <div className="panel drill-panel">
                  <div className="panel-head">
                    <div>
                      <span className="eyebrow">LIVE MIDI SIGHT-READING DRILL</span>
                      <h3>Play or name this staff note ({drillClef} clef)</h3>
                    </div>
                    <span className="badge-pill">Streak: {drillStreak}</span>
                  </div>
                  <div className="control-row">
                    <label>Clef</label>
                    <select
                      value={drillClef}
                      onChange={(e) => {
                        setDrillClef(e.target.value);
                        setFlash(0);
                        setDrillChoice(null);
                      }}
                    >
                      <option value="treble">Treble clef (C4–C5)</option>
                      <option value="bass">Bass clef (C3–C4)</option>
                    </select>
                  </div>
                  <Staff note={drillNote} clef={drillClef} />
                  <p className="muted small">
                    Tip: Press the matching key directly on your <b>MiniLab 3</b> to auto-advance, or click a note name below!
                  </p>
                  <Keyboard
                    start={state.keyboard.start}
                    count={state.keyboard.count}
                    active={active}
                    highlight={drillChoice ? [drillMidi] : []}
                    onPlay={(m, v) => handleLiveNoteOn(m, v, 'ui')}
                    onStop={(m) => handleLiveNoteOff(m, 'ui')}
                  />
                  <div className="answer-list horizontal-7">
                    {['C', 'D', 'E', 'F', 'G', 'A', 'B'].map((n) => (
                      <button
                        key={n}
                        className={`answer center ${
                          drillChoice === n ? (n === drillNote[0] ? 'correct' : 'chosen') : ''
                        }`}
                        onClick={() => {
                          setDrillChoice(n);
                          if (n === drillNote[0]) {
                            setDrillStreak((s) => s + 1);
                            triggerPreviewNotes([drillMidi], 0.4);
                          } else {
                            setDrillStreak(0);
                          }
                        }}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  {drillChoice && (
                    <p className={drillChoice === drillNote[0] ? 'feedback good' : 'feedback'}>
                      {drillChoice === drillNote[0]
                        ? `Spot on — ${drillNote}!`
                        : `Not quite — look closely at the ${drillClef} lines & spaces.`}
                    </p>
                  )}
                  <button
                    className="secondary"
                    onClick={() => {
                      setFlash((f) => f + 1);
                      setDrillChoice(null);
                    }}
                  >
                    Next note →
                  </button>
                </div>
              </article>
            </div>
          </section>
        )}

        {page === 'theory' && (
          <section className="content">
            <PageTitle
              eyebrow=" COMPOSER TOOLKIT"
              title="Music theory & VGM modes"
              desc="Explore game modes, 25-key chord inversions, and interval ear training."
            />
            <div className="theory-grid">
              <div className="panel">
                <span className="eyebrow">MODES & SCALES</span>
                <h3>Game Atmosphere Scale Explorer</h3>
                <div className="control-row">
                  <label>Root Key</label>
                  <select
                    value={theoryRoot}
                    onChange={(e) => setTheoryRoot(Number(e.target.value))}
                  >
                    {Array.from({ length: 12 }, (_, i) => 60 + i).map((m) => (
                      <option key={m} value={m}>
                        {pitchClassName(m)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="control-row">
                  <label>Mode / Scale</label>
                  <select
                    value={theoryScale}
                    onChange={(e) => setTheoryScale(e.target.value)}
                  >
                    {Object.entries(SCALES).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="muted">
                  <b>Game Vibe:</b> {SCALES[theoryScale].vibe}
                </p>
                <div className="note-pills">
                  {SCALES[theoryScale].steps.map((st, i) => {
                    const m = theoryRoot + st;
                    return (
                      <button
                        key={i}
                        onClick={() => triggerPreviewNotes([m], 0.45)}
                        title={midiToNote(m)}
                      >
                        {pitchClassName(m)}
                      </button>
                    );
                  })}
                </div>
                <button
                  className="secondary"
                  onClick={async () => {
                    const notes = scaleNotes(theoryRoot, SCALES[theoryScale].steps);
                    for (const m of notes) {
                      triggerPreviewNotes([m], 0.25);
                      await new Promise((r) => setTimeout(r, 220));
                    }
                  }}
                >
                  ▶ Play scale ascending
                </button>
                <Keyboard
                  start={state.keyboard.start}
                  count={state.keyboard.count}
                  active={active}
                  highlight={theoryScaleMidis}
                  onPlay={(m, v) => handleLiveNoteOn(m, v, 'ui')}
                  onStop={(m) => handleLiveNoteOff(m, 'ui')}
                />
              </div>

              <div className="panel">
                <span className="eyebrow">25-KEY VOICE LEADING</span>
                <h3>Chord &amp; Inversion Builder</h3>
                <p className="muted">
                  Use inversions to keep lush 3- and 4-note chords right in the sweet spot of your MiniLab 3.
                </p>
                <div className="control-row">
                  <label>Root Note</label>
                  <select
                    value={chordRoot}
                    onChange={(e) => setChordRoot(Number(e.target.value))}
                  >
                    {Array.from({ length: 12 }, (_, i) => 48 + i).map((m) => (
                      <option key={m} value={m}>
                        {pitchClassName(m)} ({midiToNote(m)})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="control-row">
                  <label>Chord Quality</label>
                  <select
                    value={chordQuality}
                    onChange={(e) => setChordQuality(e.target.value)}
                  >
                    {Object.entries(CHORD_QUALITIES).map(([k, q]) => (
                      <option key={k} value={k}>
                        {q.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="control-row">
                  <label>Inversion</label>
                  <select
                    value={chordInversion}
                    onChange={(e) => setChordInversion(Number(e.target.value))}
                  >
                    <option value={0}>Root Position</option>
                    <option value={1}>1st Inversion (smooth bass)</option>
                    <option value={2}>2nd Inversion (compact)</option>
                  </select>
                </div>

                <div className="inline-actions">
                  <button
                    className="primary"
                    onClick={() => triggerPreviewNotes(builtChordMidis, 1.1)}
                  >
                    ▶ Play {pitchClassName(chordRoot)}
                    {CHORD_QUALITIES[chordQuality].symbol} ({builtChordMidis.map((m) => midiToNote(m)).join('–')})
                  </button>
                </div>

                <Keyboard
                  start={state.keyboard.start}
                  count={state.keyboard.count}
                  active={active}
                  target={builtChordMidis}
                  onPlay={(m, v) => handleLiveNoteOn(m, v, 'ui')}
                  onStop={(m) => handleLiveNoteOff(m, 'ui')}
                />
              </div>

              <div className="panel wide">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">DYNAMIC EAR TRAINING</span>
                    <h3>Interval Recognition Quiz</h3>
                  </div>
                  <span className="badge-pill">
                    Score: {earScore.right} / {earScore.total}
                  </span>
                </div>
                <p className="muted">
                  Game melodies live and breathe through intervals (like the Perfect 5th hero leap or Minor 2nd boss threat). Listen and identify the interval!
                </p>
                <div className="inline-actions">
                  <button
                    className="primary"
                    onClick={() => playEarInterval(earRoot, earTarget)}
                  >
                    ▶ Hear current interval
                  </button>
                  <button className="secondary" onClick={rollNextEarQuestion}>
                    ↻ New random interval
                  </button>
                </div>
                <div className="answer-list horizontal">
                  {INTERVAL_DRILLS.map((item) => (
                    <button
                      className="answer"
                      key={item.name}
                      onClick={() => {
                        const isRight = item.name === earTarget.name;
                        setEarScore((s) => ({
                          right: s.right + (isRight ? 1 : 0),
                          total: s.total + 1
                        }));
                        setEarFeedback(
                          isRight
                            ? `Correct! ${item.name} — ${item.hint}.`
                            : `That was ${item.name}. Listen again — hint: ${earTarget.hint}.`
                        );
                      }}
                    >
                      <b>{item.name}</b>
                      <small className="block-hint">{item.semitones} semitones</small>
                    </button>
                  ))}
                </div>
                {earFeedback && <p className="feedback good">{earFeedback}</p>}
              </div>
            </div>
          </section>
        )}

        {page === 'production' && (
          <section className="content">
            <PageTitle
              eyebrow="COMPOSE FOR INTERACTIVE WORLDS"
              title="Game Music Lab"
              desc="Pick a VGM mood loop, route chords into Analog Lab or the built-in synth, improvise over glowing scale keys, and export .MID files."
            />

            <div className="mood-grid">
              {GAME_MOOD_PRESETS.map((preset) => (
                <button
                  type="button"
                  key={preset.id}
                  className={`mood-card ${moodId === preset.id ? 'active' : ''}`}
                  onClick={() => loadMoodPreset(preset)}
                >
                  <span className="eyebrow accent">
                    {SCALES[preset.scale].name.toUpperCase()} · {preset.bpm} BPM
                  </span>
                  <h3>{preset.name}</h3>
                  <p>{preset.desc}</p>
                </button>
              ))}
            </div>

            <div className="panel sequencer-panel">
              <div className="panel-head wrap-gap">
                <div>
                  <span className="eyebrow">4-BAR HARMONY &amp; 16-STEP OSTINATO</span>
                  <h3>
                    Loop Arranger {seqPlaying ? `· Bar ${seqBar + 1} of ${progChords.length}` : ''}
                  </h3>
                </div>
                <div className="inline-actions">
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={chordsOn}
                      onChange={(e) => setChordsOn(e.target.checked)}
                    />
                    Chords
                  </label>
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={drumsOn}
                      onChange={(e) => setDrumsOn(e.target.checked)}
                    />
                    Drums
                  </label>
                  <div className="control-row compact-row">
                    <label>BPM</label>
                    <input
                      type="number"
                      min="45"
                      max="190"
                      value={seqBpm}
                      onChange={(e) => setSeqBpm(Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>

              <div className="chord-bars">
                {progChords.map((ch, idx) => (
                  <button
                    type="button"
                    key={idx}
                    className={`chord-bar-card ${seqPlaying && seqBar === idx ? 'playing' : ''}`}
                    onClick={() => triggerPreviewNotes(ch.notes, 0.9)}
                  >
                    <small>BAR {idx + 1}</small>
                    <strong>{ch.label}</strong>
                    <span>{ch.notes.map((m) => midiToNote(m)).join(' ')}</span>
                  </button>
                ))}
              </div>

              <div className="step-grid">
                {steps.map((on, i) => (
                  <button
                    key={i}
                    className={`seq-step ${on ? 'on' : ''} ${i % 4 === 0 ? 'beat' : ''} ${
                      seqIndex === i ? 'playing' : ''
                    }`}
                    onClick={() => setSteps((s) => s.map((v, j) => (i === j ? !v : v)))}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>

              <div className="inline-actions">
                <button className="primary" onClick={() => setSeqPlaying(!seqPlaying)}>
                  {seqPlaying ? '■ Stop 4-Bar Loop' : '▶ Start 4-Bar Backing Loop'}
                </button>
                <button
                  className="secondary"
                  onClick={() => {
                    exportLoopToMidi({
                      bpm: seqBpm,
                      bassSteps: steps,
                      chordProgression: progChords.map((c) => c.notes),
                      melodyNotes: motifCall.map((m) => [m, 1]),
                      filename: `vgm-loop-${moodId}-${seqBpm}bpm.mid`
                    });
                    setNotice('Exported multi-track .MID (Harmony + Ostinato + Motif)!');
                  }}
                >
                  ⬇ Export Loop (.MID)
                </button>
                <button className="secondary" onClick={handleCaptureIdea}>
                  💾 Capture Live Improv (.MID)
                </button>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head wrap-gap">
                <div>
                  <span className="eyebrow accent">
                    IMPROVISATION &amp; MOTIF CALL-AND-RESPONSE ({pitchClassName(labRoot)} {SCALES[labScale]?.name})
                  </span>
                  <h3>Lead Jam Keyboard (Safe Scale Notes Highlighted)</h3>
                </div>
                <div className="inline-actions">
                  <button className="secondary" onClick={() => playMotifCall()}>
                    ▶ Hear 4-Note Motif Call
                  </button>
                  <button className="secondary" onClick={generateNewMotif}>
                    ✦ Generate New Motif
                  </button>
                </div>
              </div>
              <p className="muted">
                Motif Call: <b>{motifCall.map((m) => midiToNote(m)).join(' → ')}</b> (Echo step{' '}
                {motifEchoIndex + 1}/{motifCall.length}). Play it back on your MiniLab 3, then improvise an answer using any of the mint-highlighted scale keys!
              </p>
              <Keyboard
                start={state.keyboard.start}
                count={state.keyboard.count}
                active={active}
                target={[motifCall[motifEchoIndex]]}
                highlight={labGuideMidis}
                onPlay={(m, v) => handleLiveNoteOn(m, v, 'ui')}
                onStop={(m) => handleLiveNoteOff(m, 'ui')}
              />
            </div>

            <div className="theory-grid">
              <InfoCard
                title="Analog Lab + Loop Lab"
                tag="WORKFLOW 01"
                text="Select a virtual MIDI output (loopMIDI on Windows or IAC on Mac) in Settings to send these 4-bar chords straight into Analog Lab while you solo live on top!"
              />
              <InfoCard
                title="Adaptive Game Layers"
                tag="WORKFLOW 02"
                text="Export your .MID into REAPER or Ableton and split it into 3 vertical stems: Exploration (Pad + Motif), Tension (add Ostinato Bass), and Combat (add Drums + Lead)."
              />
            </div>
          </section>
        )}

        {page === 'songs' && (
          <section className="content">
            <PageTitle
              eyebrow="25-KEY REPERTOIRE & VGM ETUDES"
              title="Song & Motif Library"
              desc="Practice classic melodies and original Video Game Music studies with interactive Wait-Mode coaching."
            />
            <div className="filter-bar">
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All difficulties</option>
                <option value="easy">Beginner (★)</option>
                <option value="harder">Intermediate (★★)</option>
              </select>
              <select value={genre} onChange={(e) => setGenre(e.target.value)}>
                <option>All</option>
                <option>Game Etude</option>
                <option>Folk</option>
                <option>Classical</option>
                <option>Hymn</option>
              </select>
              <select value={blackFilter} onChange={(e) => setBlackFilter(e.target.value)}>
                <option value="all">Black keys: any</option>
                <option value="yes">Uses black keys</option>
                <option value="no">White keys only</option>
              </select>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={autoFold25}
                  onChange={(e) => setAutoFold25(e.target.checked)}
                />
                Auto-fold out-of-range notes into 25 keys
              </label>
            </div>

            <div className="song-layout">
              <div className="song-list">
                {filteredSongs.length === 0 && (
                  <div className="panel">
                    <p className="muted">No songs match these exact filters/range.</p>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => {
                        setFilter('all');
                        setGenre('All');
                        setBlackFilter('all');
                        setAutoFold25(true);
                      }}
                    >
                      Show all songs
                    </button>
                  </div>
                )}
                {filteredSongs.map((s) => (
                  <button
                    key={s.id}
                    className={`song-row ${song.id === s.id ? 'active' : ''}`}
                    onClick={() => {
                      songCancelRef.current = true;
                      setPlaying(false);
                      setSong(s);
                      setSongIndex(0);
                      setSongStats({ hits: 0, misses: 0 });
                    }}
                  >
                    <span className="song-icon">{s.genre === 'Game Etude' ? '◈' : '♫'}</span>
                    <span>
                      <b>{s.title}</b>
                      <small>
                        {s.genre} · {'★'.repeat(s.difficulty)}
                      </small>
                    </span>
                    <span className="arrow">→</span>
                  </button>
                ))}
              </div>

              <div className="panel song-detail">
                <div className="panel-head wrap-gap">
                  <div>
                    <span className="eyebrow">{song.genre.toUpperCase()} · 25-KEY ARRANGEMENT</span>
                    <h2>{song.title}</h2>
                  </div>
                  <div className="inline-actions">
                    <label className="toggle pill-toggle">
                      <input
                        type="checkbox"
                        checked={waitMode}
                        onChange={(e) => setWaitMode(e.target.checked)}
                      />
                      Wait-Mode Coach (MIDI)
                    </label>
                    <label className="toggle pill-toggle">
                      <input
                        type="checkbox"
                        checked={loopSection}
                        onChange={(e) => setLoopSection(e.target.checked)}
                      />
                      Loop
                    </label>
                  </div>
                </div>

                <div className="song-meta">
                  <span>Key: {song.key}</span>
                  <span>
                    Range: {song.lowest}–{song.highest}
                  </span>
                  <span>{song.hands}</span>
                  {!songOctaveHint.fits && (
                    <span className="warn-badge">{songOctaveHint.message}</span>
                  )}
                  {waitMode && (
                    <span className="mint-badge">
                      Play {adaptedSongNotes[songIndex]?.[0]} on MiniLab 3 · Hits: {songStats.hits}
                    </span>
                  )}
                </div>

                <Staff
                  notes={adaptedSongNotes}
                  activeIndex={songIndex}
                  clef={adaptedSongNotes[songIndex]?.[2] < 57 ? 'bass' : 'treble'}
                />

                <Keyboard
                  start={state.keyboard.start}
                  count={state.keyboard.count}
                  active={active}
                  target={adaptedSongNotes[songIndex] ? [adaptedSongNotes[songIndex][2]] : []}
                  onPlay={(m, v) => handleLiveNoteOn(m, v, 'ui')}
                  onStop={(m) => handleLiveNoteOff(m, 'ui')}
                />

                <div className="song-controls">
                  <button
                    className="secondary"
                    onClick={() => {
                      const targetMidi = adaptedSongNotes[songIndex]?.[2];
                      if (targetMidi) triggerPreviewNotes([targetMidi], 0.55);
                    }}
                  >
                    ▶ Hear target note
                  </button>
                  <button className="primary" onClick={toggleSongDemo}>
                    {playing ? '■ Stop demo' : '▶ Play phrase demo'}
                  </button>
                  <button
                    className="secondary"
                    onClick={() => {
                      songCancelRef.current = true;
                      setPlaying(false);
                      setSongIndex(0);
                      setSongStats({ hits: 0, misses: 0 });
                    }}
                  >
                    ↺ Restart
                  </button>
                </div>

                <div className="control-row">
                  <label>Practice Tempo: {tempo} BPM</label>
                  <input
                    type="range"
                    min="45"
                    max="150"
                    value={tempo}
                    onChange={(e) => setTempo(Number(e.target.value))}
                  />
                </div>

                <div className="song-notes">
                  {adaptedSongNotes.map(([n, , m], i) => (
                    <button
                      key={i}
                      className={
                        songIndex === i ? 'current-note' : i < songIndex ? 'passed-note' : ''
                      }
                      onClick={() => {
                        setSongIndex(i);
                        triggerPreviewNotes([m], 0.45);
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {page === 'practice' && (
          <section className="content">
            <PageTitle
              eyebrow="DAILY COMPOSER HABIT"
              title="Practice studio"
              desc="10 focused minutes a day builds effortless hand coordination for composing."
            />
            <div className="practice-grid">
              <div className="panel">
                <span className="eyebrow">GUIDED SESSION TIMER</span>
                <h2>10-minute studio sprint</h2>
                <div className="practice-timer">
                  {String(Math.floor(timerSeconds / 60)).padStart(2, '0')}:
                  {String(timerSeconds % 60).padStart(2, '0')}
                </div>
                <p className="muted">
                  2 min scale warm-up · 4 min lesson or VGM etude · 4 min Loop Lab improv
                </p>
                <div className="inline-actions">
                  <button
                    className="primary"
                    onClick={() => setTimerRunning((r) => !r)}
                  >
                    {timerRunning ? '❚❚ Pause timer' : '▶ Start timer'}
                  </button>
                  <button
                    className="secondary"
                    onClick={() => {
                      setTimerRunning(false);
                      setTimerSeconds(600);
                    }}
                  >
                    ↺ Reset
                  </button>
                  <button className="secondary" onClick={() => logPracticeMinutes(10)}>
                    Log +10 min now ✓
                  </button>
                </div>
              </div>

              <div className="panel">
                <span className="eyebrow">METRONOME &amp; TAP TEMPO</span>
                <h2>{state.bpm} BPM</h2>
                <input
                  type="range"
                  min="40"
                  max="200"
                  value={state.bpm}
                  onChange={(e) => setState((s) => ({ ...s, bpm: Number(e.target.value) }))}
                />
                <div className="metronome-actions">
                  <button
                    className={metronome ? 'primary' : 'secondary'}
                    onClick={() => setMetronome(!metronome)}
                  >
                    {metronome ? '■ Stop metronome' : '▶ Start metronome'}
                  </button>
                  <button className="secondary" onClick={handleTapTempo}>
                    Tap Tempo
                  </button>
                </div>
                <p className="muted small">
                  Tip: Pad 3 on your MiniLab 3 toggles the metronome hands-free from any screen!
                </p>
              </div>
            </div>

            <div className="panel">
              <span className="eyebrow">28-DAY CONSISTENCY HEATMAP</span>
              <h3>Practice history</h3>
              <div className="history-grid">
                {Array.from({ length: 28 }, (_, i) => {
                  const d = new Date();
                  d.setDate(d.getDate() - (27 - i));
                  const localIso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
                    2,
                    '0'
                  )}-${String(d.getDate()).padStart(2, '0')}`;
                  const yes =
                    (state.practiceDays || []).includes(localIso) ||
                    (state.practiceDays || []).includes(d.toISOString().slice(0, 10));
                  return (
                    <div
                      title={d.toDateString()}
                      className={yes ? 'history-day active' : 'history-day'}
                      key={i}
                    />
                  );
                })}
              </div>
              <p className="muted small">
                {(state.practiceDays || []).length} practice days recorded · {state.minutes} total minutes logged
              </p>
            </div>
          </section>
        )}

        {page === 'settings' && (
          <section className="content">
            <PageTitle
              eyebrow="HARDWARE & ANALOG LAB ROUTING"
              title="Settings"
              desc="Configure your Arturia MiniLab 3, Analog Lab MIDI bridge, and backup data."
            />
            <div className="settings-grid">
              <div className="panel">
                <span className="eyebrow">MIDI &amp; ANALOG LAB ROUTER</span>
                <h3>Connect Arturia MiniLab 3</h3>
                <p className="muted">
                  Select your MiniLab 3 MIDI port (the app automatically filters out MCU/DAW surface noise) and optional MIDI Out port for Analog Lab.
                </p>
                <div className="inline-actions">
                  <button className="primary" onClick={() => connectMidi(false)}>
                    🔌 Scan &amp; Connect MIDI Ports
                  </button>
                  <button className="secondary" onClick={handleEnableAudio}>
                    🔊 Test Browser Audio
                  </button>
                </div>
                <div className="midi-status">● {midiStatus}</div>
                <div className="midi-monitor">Last MIDI event: {lastMidiMsg}</div>

                <label className="field-label">MIDI Input Port (MiniLab 3 Keys/Pads/Knobs)</label>
                <select
                  value={state.midiInputId}
                  onChange={(e) =>
                    setState((s) => ({ ...s, midiInputId: e.target.value }))
                  }
                >
                  <option value="all">Auto (All non-MCU musical ports)</option>
                  {midiInputs.map((inp) => (
                    <option key={inp.id} value={inp.id}>
                      {inp.name} {inp.isMcu ? '(MCU Surface — skip for keys)' : ''}
                    </option>
                  ))}
                </select>

                <label className="field-label">
                  MIDI Output / Thru Port (Send to Analog Lab via loopMIDI / IAC)
                </label>
                <select
                  value={state.midiOutputId}
                  onChange={(e) =>
                    setState((s) => ({ ...s, midiOutputId: e.target.value }))
                  }
                >
                  <option value="none">None (Browser Synth or Direct OS Monitoring)</option>
                  {midiOutputs.map((out) => (
                    <option key={out.id} value={out.id}>
                      {out.name}
                    </option>
                  ))}
                </select>

                <div className="settings-toggles">
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={state.externalSynth}
                      onChange={(e) =>
                        setState((s) => ({ ...s, externalSynth: e.target.checked }))
                      }
                    />
                    Mute browser synth (Analog Lab Standalone produces the sound)
                  </label>
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={state.midiThru}
                      onChange={(e) =>
                        setState((s) => ({ ...s, midiThru: e.target.checked }))
                      }
                    />
                    Enable Live MIDI Thru (forward MiniLab 3 keys &amp; CCs to selected Output port)
                  </label>
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={state.appMidiOut}
                      onChange={(e) =>
                        setState((s) => ({ ...s, appMidiOut: e.target.checked }))
                      }
                    />
                    Send Game Lab 4-bar backing loops &amp; chords to MIDI Output port
                  </label>
                </div>
              </div>

              <div className="panel">
                <span className="eyebrow">ARTURIA MINILAB 3 HARDWARE</span>
                <h3>25-Key Layout, Pads &amp; Knobs</h3>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    setState((s) => ({
                      ...s,
                      keyboard: { count: 25, start: 48 },
                      padTransport: true
                    }));
                    setNotice('Snapped to Arturia MiniLab 3 preset (25 keys, C3–C5)!');
                  }}
                >
                  ✦ Snap to MiniLab 3 Default (25 Keys, C3–C5)
                </button>

                <label className="field-label">Number of on-screen keys</label>
                <select
                  value={state.keyboard.count}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      keyboard: { ...s.keyboard, count: Number(e.target.value) }
                    }))
                  }
                >
                  {[25, 24, 37, 49, 61, 76, 88].map((n) => (
                    <option key={n} value={n}>
                      {n} keys {n === 25 ? '(Arturia MiniLab 3)' : ''}
                    </option>
                  ))}
                </select>

                <label className="field-label">Lowest MIDI note on keyboard</label>
                <select
                  value={state.keyboard.start}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      keyboard: { ...s.keyboard, start: Number(e.target.value) }
                    }))
                  }
                >
                  {[24, 36, 48, 60].map((n) => (
                    <option key={n} value={n}>
                      {midiToNote(n)} (MIDI {n}) {n === 48 ? '— Default Center Window' : ''}
                    </option>
                  ))}
                </select>

                <div className="settings-toggles">
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={state.padTransport}
                      onChange={(e) =>
                        setState((s) => ({ ...s, padTransport: e.target.checked }))
                      }
                    />
                    Map MiniLab 3 RGB Pads (Ch 10) to Hands-Free Studio Controls
                  </label>
                </div>

                <div className="pad-map-box">
                  <b>MiniLab 3 Hardware Shortcuts</b>
                  <ul>
                    <li><b>Pad 1:</b> Play/Stop Loop or Demo · <b>Pad 2:</b> Wait-Mode / New Motif</li>
                    <li><b>Pad 3:</b> Metronome · <b>Pad 4:</b> Reset Phrase · <b>Pads 5/6:</b> Prev/Next</li>
                    <li><b>Pads 7/8:</b> Shift Window Oct− / Oct+ · <b>CC 64:</b> Sustain · <b>CC 74:</b> Filter</li>
                  </ul>
                </div>
              </div>

              <div className="panel wide">
                <span className="eyebrow accent">WINDOWS &amp; MACOS ANALOG LAB GUIDE</span>
                <h3>How to play Analog Lab V / Pro sounds alongside Chrome</h3>
                <div className="theory-grid">
                  <div className="guide-col">
                    <b>macOS (CoreMIDI — Instant Sharing)</b>
                    <p className="muted">
                      1. Open <b>Analog Lab</b> standalone and select your MiniLab 3.<br />
                      2. Open Piano Studio in Chrome and click <b>Connect MIDI</b>.<br />
                      3. Click <b>🔊 Synth Active</b> in the top bar to switch to <b>🎛 Analog Lab Mode (Muted)</b>. Both apps share the MiniLab 3 simultaneously with zero latency! (Optional: enable macOS <i>IAC Driver</i> in Audio MIDI Setup and select it as MIDI Output above so Game Lab backing loops also play inside Analog Lab.)
                    </p>
                  </div>
                  <div className="guide-col">
                    <b>Windows (Solving Exclusive USB Port Lock)</b>
                    <p className="muted">
                      Windows WinMM lets only one app open a physical USB MIDI port at a time. To run both together:<br />
                      1. Install free <b>loopMIDI</b> (by Tobias Erichsen) and add one virtual port named <code>AnalogLab Bridge</code>.<br />
                      2. Open <b>Chrome FIRST</b> and connect your physical <code>Minilab3 MIDI</code> as Input, and choose <code>AnalogLab Bridge</code> as <b>MIDI Output / Thru</b> above.<br />
                      3. Open <b>Analog Lab</b> → Audio MIDI Settings → uncheck physical MiniLab 3 and check <code>AnalogLab Bridge</code>. Toggle <b>🎛 Analog Lab Mode</b> on — now your live playing AND 4-bar Game Lab loops trigger Analog Lab!
                    </p>
                  </div>
                </div>
              </div>

              <div className="panel wide">
                <span className="eyebrow">YOUR DATA</span>
                <h3>Progress backup &amp; reset</h3>
                <div className="inline-actions">
                  <button
                    className="secondary"
                    onClick={() => {
                      const blob = new Blob([JSON.stringify(state, null, 2)], {
                        type: 'application/json'
                      });
                      const a = document.createElement('a');
                      a.href = URL.createObjectURL(blob);
                      a.download = 'piano-studio-progress.json';
                      a.click();
                      URL.revokeObjectURL(a.href);
                    }}
                  >
                    Export progress JSON
                  </button>
                  <button
                    className="secondary"
                    onClick={() => {
                      clearRecordedBuffer();
                      setIdeaNoteCount(0);
                      setNotice('Cleared rolling 45-second MIDI capture buffer.');
                    }}
                  >
                    Clear MIDI capture buffer
                  </button>
                  <button
                    className="danger-button"
                    onClick={() => {
                      if (confirm('Reset all saved progress and settings?')) {
                        localStorage.removeItem('piano-studio-state');
                        setState(INITIAL_STATE);
                      }
                    }}
                  >
                    Reset all progress
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {notice && (
          <div className="toast" onClick={() => setNotice('')}>
            {notice} <span>×</span>
          </div>
        )}
        <footer className="footer">
          Piano Studio · MiniLab 3 &amp; VGM Edition{' '}
          <span>Built for curious musicians and video game composers.</span>
        </footer>
      </main>

      <nav className="mobile-nav">
        {NAV.slice(0, 6).map(([id, icon, label]) => (
          <button
            key={id}
            className={page === id ? 'active' : ''}
            onClick={() => setPage(id)}
          >
            <span>{icon}</span>
            <small>
              {label === 'Learn piano'
                ? 'Learn'
                : label === 'Game music lab'
                ? 'Game lab'
                : label === 'Overview'
                ? 'Home'
                : label === 'Song library'
                ? 'Songs'
                : label === 'Music theory'
                ? 'Theory'
                : 'Practice'}
            </small>
          </button>
        ))}
      </nav>
    </div>
  );
}

function Stat({ label, value, sub, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <span className="eyebrow">{label}</span>
      <strong>{value}</strong>
      <small>{sub}</small>
    </div>
  );
}

function PageTitle({ eyebrow, title, desc }) {
  return (
    <div className="page-title">
      <span className="eyebrow accent">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{desc}</p>
    </div>
  );
}

function InfoCard({ title, tag, text }) {
  return (
    <div className="panel info-card">
      <span className="eyebrow">{tag}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
