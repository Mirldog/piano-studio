# Piano Studio — Arturia MiniLab 3 & Video Game Music Edition

A local-first piano trainer, music theory explorer, and video game music (VGM) sketchpad built specifically around the **25-key Arturia MiniLab 3** and **Analog Lab** on **Windows and macOS** (Chrome / Edge).

---

## Quick Start

1. Install **Node.js LTS** (`https://nodejs.org/`).
2. Open this folder in a terminal (or VS Code) and install dependencies:
   ```bash
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173` in **Google Chrome** (or Microsoft Edge).
4. Click **🔇 Enable Browser Audio** once in the top bar to unlock Chrome's Web Audio engine, and click **🔌 Connect MIDI** to link your Arturia MiniLab 3.

---

## What's New in v2

### 1. Fixed Live MIDI Audio & Zero-Lag Polyphony
- **1-Click Chrome Audio Unlock & Auto-Wake:** Fixes Chrome's silent-MIDI autoplay block (`AudioContext` suspended when pressing hardware MIDI keys before clicking the page).
- **True Note-On / Note-Off & Sustain (`CC 64`):** Notes sustain for exactly as long as you hold the physical keys or MiniLab 3 `Hold` / sustain pedal, with 24-voice polyphony and velocity sensitivity.
- **4 Game-Ready Built-In Synth Voices:** *Warm Keys (Piano)*, *FM Electric Piano*, *8-Bit Pulse (Chiptune)*, and *RPG Ambient Pad*, plus real-time low-pass filter control mapped to MiniLab 3 **Knob 1 (`CC 74`)**.
- **Smart MiniLab 3 Port Filtering:** Automatically selects `Minilab3 MIDI` and ignores `Minilab3 MCU / DAW` control-surface noise.

### 2. Analog Lab Integration (Windows & macOS)
- **macOS (Direct Dual-App Mode):** Open Analog Lab standalone + Chrome simultaneously, then toggle **🎛 Analog Lab Mode (Muted)** in the top bar. Analog Lab produces zero-latency audio while Chrome tracks your notes, chords, and drills.
- **Windows (Solving Exclusive USB MIDI Lock via `loopMIDI`):**
  1. Install free **loopMIDI** and create one virtual port named `AnalogLab Bridge`.
  2. Open Chrome *first*, connect `Minilab3 MIDI` as **MIDI Input**, and select `AnalogLab Bridge` as **MIDI Output / Thru** in **Settings**.
  3. Open Analog Lab → MIDI Settings → listen to `AnalogLab Bridge` (uncheck physical MiniLab 3).
  4. Toggle **🎛 Analog Lab Mode (Muted)** on. Chrome forwards your live keys/knobs *and* even plays 4-bar Game Lab backing progressions straight through Analog Lab's synths!

### 3. Tailored for Arturia MiniLab 3 (25 Keys, 8 RGB Pads, Knobs)
- **25-Key `C3–C5` Viewport:** Matches your physical controller out of the box, with `Oct −` / `Oct +` buttons (or `[` / `]` keys, or **Pads 7 & 8**) and automatic range hints / 25-key octave folding.
- **Hands-Free RGB Pad Controls (Channel 10, Pads 1–8):**
  - **Pad 1:** Play / Stop Loop or Song Demo
  - **Pad 2:** Toggle Wait-Mode Coach / Generate New VGM Motif
  - **Pad 3:** Toggle Metronome
  - **Pad 4:** Reset Song / Task Cursor
  - **Pads 5 & 6:** Previous / Next Lesson or Song
  - **Pads 7 & 8:** Shift 25-Key Window Down / Up (`Oct −` / `Oct +`)
- **Knob & Pedal Support:** `CC 64` (Sustain/Hold), `CC 74` (Filter Cutoff), `CC 71 / 76` (Tempo BPM), `CC 7` (Master Volume).

### 4. Video Game Music (VGM) Curriculum, Etudes & Loop Lab
- **12 Focused Lessons:** Covers 25-key landmarks, treble/bass sight-reading (with live MIDI flashcard answering!), Minor Pentatonic, 25-key chord inversions/voice leading, VGM Modes (*Dorian, Phrygian, Lydian*), 4-note motifs, and seamless game loops.
- **4-Bar Game Music Lab:** Load *Cozy RPG Village*, *Mystic Forest / Ruins*, *Cyber / Boss Encounter*, or *Heroic Overworld* templates, jam over mint-highlighted safe scale keys, practice Motif Call-and-Response, and export multi-track `.MID` files.
- **Rolling 45-Second "Capture Idea (`.mid`)" Buffer:** Never lose an accidental melody — click **💾 Capture Idea** anytime in the top bar to save your last 45 seconds of live playing straight to a `.mid` file for REAPER, Ableton, FL Studio, Logic, Unity, or Godot.
