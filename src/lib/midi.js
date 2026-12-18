import { Midi } from '@tonejs/midi';

// Rolling 45-second retrospective buffer for 1-click idea capture
const BUFFER_WINDOW_MS = 45000;
const rollingEvents = []; // { type: 'on'|'off', midi, velocity, timeMs }

let midiAccess = null;
let selectedInputId = 'all';
let selectedOutputId = 'none';
let midiThruEnabled = false;
let appMidiOutEnabled = true; // Send backing tracks/chords to Analog Lab when an output is chosen

function pruneBuffer(now = performance.now()) {
  const cutoff = now - BUFFER_WINDOW_MS;
  while (rollingEvents.length > 0 && rollingEvents[0].timeMs < cutoff) {
    rollingEvents.shift();
  }
}

export function recordNoteEvent(type, midi, velocity = 0.8) {
  const now = performance.now();
  pruneBuffer(now);
  rollingEvents.push({ type, midi, velocity, timeMs: now });
}

export function getRecordedEventCount() {
  pruneBuffer();
  return rollingEvents.filter((e) => e.type === 'on').length;
}

export function clearRecordedBuffer() {
  rollingEvents.length = 0;
}

export function exportRetrospectiveMidi(bpm = 100, filename = 'piano-studio-idea.mid') {
  pruneBuffer();
  const onEvents = rollingEvents.filter((e) => e.type === 'on');
  if (onEvents.length === 0) return false;

  const midi = new Midi();
  midi.header.setTempo(bpm);
  const track = midi.addTrack();
  track.name = 'Piano Studio Capture';

  const startMs = rollingEvents[0].timeMs;
  const openNotes = new Map();

  rollingEvents.forEach((evt) => {
    const tSec = Math.max(0, (evt.timeMs - startMs) / 1000);
    if (evt.type === 'on') {
      // Close duplicate re-triggers cleanly
      if (openNotes.has(evt.midi)) {
        const prev = openNotes.get(evt.midi);
        track.addNote({
          midi: evt.midi,
          time: prev.time,
          duration: Math.max(0.08, tSec - prev.time),
          velocity: prev.velocity
        });
      }
      openNotes.set(evt.midi, { time: tSec, velocity: evt.velocity });
    } else if (evt.type === 'off' && openNotes.has(evt.midi)) {
      const prev = openNotes.get(evt.midi);
      openNotes.delete(evt.midi);
      track.addNote({
        midi: evt.midi,
        time: prev.time,
        duration: Math.max(0.08, tSec - prev.time),
        velocity: prev.velocity
      });
    }
  });

  const endSec = Math.max(0.5, (performance.now() - startMs) / 1000);
  openNotes.forEach((prev, noteNum) => {
    track.addNote({
      midi: noteNum,
      time: prev.time,
      duration: Math.max(0.15, endSec - prev.time),
      velocity: prev.velocity
    });
  });

  downloadMidiFile(midi, filename);
  return true;
}

export function exportLoopToMidi({ bpm = 100, bassSteps = [], chordProgression = [], melodyNotes = [], filename = 'game-loop.mid' }) {
  const midi = new Midi();
  midi.header.setTempo(bpm);
  const stepSec = 60 / bpm / 4; // 16th note

  if (chordProgression.length > 0) {
    const chordTrack = midi.addTrack();
    chordTrack.name = 'Game Harmony (Analog Lab / Synth)';
    chordProgression.forEach((chordMidis, barIdx) => {
      const barStart = barIdx * 16 * stepSec;
      chordMidis.forEach((m) => {
        chordTrack.addNote({
          midi: m,
          time: barStart,
          duration: 15.5 * stepSec,
          velocity: 0.72
        });
      });
    });
  }

  if (bassSteps.length > 0) {
    const bassTrack = midi.addTrack();
    bassTrack.name = 'Ostinato Pulse';
    const totalBars = Math.max(1, chordProgression.length || 1);
    for (let bar = 0; bar < totalBars; bar++) {
      const rootMidi = chordProgression[bar]?.[0] ? chordProgression[bar][0] - 12 : 48;
      bassSteps.forEach((active, stepIdx) => {
        if (!active) return;
        const noteNum = stepIdx % 4 === 0 ? rootMidi : rootMidi + 7;
        bassTrack.addNote({
          midi: noteNum,
          time: (bar * 16 + stepIdx) * stepSec,
          duration: stepSec * 0.85,
          velocity: stepIdx % 4 === 0 ? 0.9 : 0.7
        });
      });
    }
  }

  if (melodyNotes.length > 0) {
    const melTrack = midi.addTrack();
    melTrack.name = 'Motif Melody';
    let cursor = 0;
    const beatSec = 60 / bpm;
    melodyNotes.forEach(([midiNum, beats]) => {
      if (midiNum !== null) {
        melTrack.addNote({
          midi: midiNum,
          time: cursor,
          duration: Math.max(0.08, beats * beatSec * 0.92),
          velocity: 0.82
        });
      }
      cursor += beats * beatSec;
    });
  }

  downloadMidiFile(midi, filename);
}

function downloadMidiFile(midiInstance, filename) {
  const bytes = midiInstance.toArray();
  const blob = new Blob([bytes], { type: 'audio/midi' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Web MIDI Port Management & Arturia MiniLab 3 Smart Detection
export function isMcuPortName(name = '') {
  return /\b(mcu|daw|mackie|hui|ext)\b/i.test(name);
}

export function pickPreferredInput(inputs) {
  if (!inputs.length) return 'all';
  // Prefer "Minilab3 MIDI" over "Minilab3 MCU"
  const minilabMain = inputs.find((i) => /minilab/i.test(i.name) && !isMcuPortName(i.name));
  if (minilabMain) return minilabMain.id;
  const nonMcu = inputs.find((i) => !isMcuPortName(i.name));
  return nonMcu ? nonMcu.id : inputs[0].id;
}

export function configureMidiRouting({ inputId, outputId, thruEnabled, appOutEnabled }) {
  if (inputId !== undefined) selectedInputId = inputId;
  if (outputId !== undefined) selectedOutputId = outputId;
  if (thruEnabled !== undefined) midiThruEnabled = Boolean(thruEnabled);
  if (appOutEnabled !== undefined) appMidiOutEnabled = Boolean(appOutEnabled);
}

export function sendMidiMessage(bytes) {
  if (!midiAccess || selectedOutputId === 'none') return;
  const out = midiAccess.outputs.get(selectedOutputId);
  if (out) {
    try {
      out.send(bytes);
    } catch {
      // ignore closed port errors
    }
  }
}

export function sendExternalNoteOn(midi, velocity01 = 0.8, channel = 0) {
  if (!appMidiOutEnabled) return;
  const vel = Math.max(1, Math.min(127, Math.round(velocity01 * 127)));
  sendMidiMessage([0x90 | (channel & 0x0f), midi & 0x7f, vel]);
}

export function sendExternalNoteOff(midi, channel = 0) {
  if (!appMidiOutEnabled) return;
  sendMidiMessage([0x80 | (channel & 0x0f), midi & 0x7f, 0]);
}

export function sendExternalChord(midis, durationMs = 600, velocity01 = 0.75) {
  if (!appMidiOutEnabled || !midiAccess || selectedOutputId === 'none') return;
  midis.forEach((m) => sendExternalNoteOn(m, velocity01));
  setTimeout(() => {
    midis.forEach((m) => sendExternalNoteOff(m));
  }, Math.max(80, durationMs));
}

// Arturia MiniLab 3 Default Hardware Map:
// Pads 1-8 send Notes 36..43 on Channel 10 (0-indexed channel 9)
// Knobs 1-4 in Arturia/Generic mode often send CC 74 (Cutoff), CC 71 (Res), CC 76, CC 77
// Sustain / Hold button sends CC 64
export async function initWebMidi({ onNoteOn, onNoteOff, onPadTrigger, onControlChange, onPortsChanged }) {
  if (typeof navigator === 'undefined' || !navigator.requestMIDIAccess) {
    return { ok: false, reason: 'Web MIDI is unavailable in this browser. Open in desktop Chrome or Edge.' };
  }
  try {
    midiAccess = await navigator.requestMIDIAccess({ sysex: false });

    const bindPorts = () => {
      const inputs = [...midiAccess.inputs.values()].map((i) => ({
        id: i.id,
        name: i.name || 'MIDI Input',
        manufacturer: i.manufacturer || '',
        isMcu: isMcuPortName(i.name || '')
      }));
      const outputs = [...midiAccess.outputs.values()].map((o) => ({
        id: o.id,
        name: o.name || 'MIDI Output',
        manufacturer: o.manufacturer || ''
      }));

      // Auto-select smart port if current selection vanished
      if (selectedInputId !== 'all' && !inputs.some((i) => i.id === selectedInputId)) {
        selectedInputId = pickPreferredInput(inputs);
      } else if (selectedInputId === 'all' && inputs.some((i) => i.isMcu) && inputs.length > 1) {
        selectedInputId = pickPreferredInput(inputs);
      }

      midiAccess.inputs.forEach((input) => {
        input.onmidimessage = (event) => {
          if (!event.data || event.data.length < 2) return;
          if (selectedInputId !== 'all' && input.id !== selectedInputId) return;
          // Never parse Mackie Control surface noise as piano notes if 'all' is selected
          if (selectedInputId === 'all' && isMcuPortName(input.name || '')) return;

          const [status, data1, data2 = 0] = event.data;
          const cmd = status & 0xf0;
          const channel = status & 0x0f; // 0..15 (9 = Ch 10)

          // Forward raw MIDI Thru to Analog Lab virtual cable (e.g. loopMIDI / IAC)
          if (midiThruEnabled && selectedOutputId !== 'none' && selectedOutputId !== input.id) {
            // Avoid echoing Pad transport triggers if mapped, forward key & CC performance
            if (channel !== 9) {
              sendMidiMessage(event.data);
            }
          }

          if (cmd === 0x90 && data2 > 0) {
            const vel = data2 / 127;
            // MiniLab 3 RGB Pads default to Channel 10 (index 9), notes 36-51
            if (channel === 9 && data1 >= 36 && data1 <= 51) {
              onPadTrigger?.(data1 - 36, vel, data1);
              return;
            }
            recordNoteEvent('on', data1, vel);
            onNoteOn?.(data1, vel, channel);
          } else if (cmd === 0x80 || (cmd === 0x90 && data2 === 0)) {
            if (channel === 9 && data1 >= 36 && data1 <= 51) return;
            recordNoteEvent('off', data1, 0);
            onNoteOff?.(data1, channel);
          } else if (cmd === 0xb0) {
            onControlChange?.(data1, data2, channel);
          }
        };
      });

      onPortsChanged?.({ inputs, outputs, selectedInputId, selectedOutputId });
    };

    bindPorts();
    midiAccess.onstatechange = () => bindPorts();

    const inputs = [...midiAccess.inputs.values()];
    return {
      ok: true,
      inputCount: inputs.length,
      selectedInputId
    };
  } catch (err) {
    return {
      ok: false,
      reason: 'MIDI permission denied or port locked by another Windows app (close Analog Lab first, connect Chrome, then use MIDI Thru / loopMIDI).'
    };
  }
}

export function panicExternalMidi() {
  if (!midiAccess || selectedOutputId === 'none') return;
  for (let ch = 0; ch < 16; ch++) {
    sendMidiMessage([0xb0 | ch, 64, 0]);  // Sustain off
    sendMidiMessage([0xb0 | ch, 123, 0]); // All notes off
  }
}
