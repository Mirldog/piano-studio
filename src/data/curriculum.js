export const lessons = [
  {
    id: 'keys',
    unit: 'Your instrument',
    title: 'Meet the 25-key layout',
    minutes: 8,
    level: 'Start here',
    targetNotes: ['C3', 'C4', 'C5'],
    body: 'A piano repeats a 12-note pattern: seven white keys and five black keys. Your Arturia MiniLab 3 shows two full octaves plus one top C (25 keys total) — plenty of room for melodies, chords, and game motifs.',
    steps: [
      'Find either group of two black keys on your MiniLab 3. The white key immediately to their left is C.',
      'Your default 25-key window spans C3 (leftmost key), C4 (Middle C in the center), and C5 (top key).',
      'Use the Oct- and Oct+ buttons on the MiniLab 3 whenever you want deep synth bass or sparkling high leads.'
    ],
    task: 'Play all three C keys on your 25-key keyboard from low to high (C3 → C4 → C5).',
    quiz: {
      q: 'Which white key sits immediately to the left of a group of two black keys?',
      a: ['C', 'F', 'A'],
      correct: 0,
      why: 'C is always the anchor note immediately left of every two-black-key group.'
    }
  },
  {
    id: 'middle-c',
    unit: 'Your instrument',
    title: 'Landmarks: C and F',
    minutes: 8,
    level: 'Beginner',
    targetNotes: ['C3', 'F3', 'C4', 'F4'],
    body: 'Instead of counting from the bottom key every time, players navigate instantly using two visual landmarks: C (left of 2 black keys) and F (left of 3 black keys).',
    steps: [
      'Locate the group of TWO black keys and play C.',
      'Locate the group of THREE black keys and play the white key immediately to its left: that is F.',
      'Jump back and forth between C and F across both octaves without looking down for too long.'
    ],
    task: 'Play C3, F3, C4, and F4 in steady rhythm.',
    quiz: {
      q: 'Which white key sits immediately to the left of a group of THREE black keys?',
      a: ['D', 'F', 'G'],
      correct: 1,
      why: 'F anchors every three-black-key group.'
    }
  },
  {
    id: 'staff',
    unit: 'Reading music',
    title: 'The musical staff',
    minutes: 10,
    level: 'Beginner',
    targetNotes: ['E4', 'G4', 'B4'],
    body: 'Written music uses five horizontal lines and four spaces. Higher on the staff means higher pitch on your keyboard (moving right).',
    steps: [
      'Count five lines from bottom to top.',
      'Treble clef represents middle-to-high melodies and leads.',
      'Bass clef represents lower basslines and left-hand accompaniment.'
    ],
    task: 'Play E4, G4, and B4 — the first three lines of the treble staff.',
    quiz: {
      q: 'How many lines make up a standard musical staff?',
      a: ['Four', 'Five', 'Six'],
      correct: 1,
      why: 'A standard staff always has five lines and four spaces.'
    }
  },
  {
    id: 'treble',
    unit: 'Reading music',
    title: 'Treble clef notes',
    minutes: 12,
    level: 'Beginner',
    targetNotes: ['E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
    body: 'In treble clef, the five lines from bottom to top are E–G–B–D–F, and the four spaces spell F–A–C–E.',
    steps: [
      'Play E4 (bottom line), then step up to F4 (first space).',
      'Continue stepping up white keys: G4, A4, B4, C5.',
      'Test yourself in the live MIDI Note-Reading Drill below — press the key on your MiniLab 3 to answer!'
    ],
    task: 'Play E4 → F4 → G4 → A4 → B4 → C5 smoothly.',
    quiz: {
      q: 'What word do the four spaces of the treble staff spell from bottom to top?',
      a: ['FACE', 'CAGE', 'BEAD'],
      correct: 0,
      why: 'The four treble spaces spell F–A–C–E.'
    }
  },
  {
    id: 'rhythm',
    unit: 'Reading music',
    title: 'Beats, grid & timing',
    minutes: 10,
    level: 'Beginner',
    targetNotes: ['C4', 'G4'],
    body: 'Both piano scores and DAW piano rolls divide time into steady beats. In 4/4 time, a quarter note lasts 1 beat, a half note 2 beats, eighth notes 1/2 beat, and 16th notes 1/4 beat.',
    steps: [
      'Turn on the Metronome (or tap Pad 3 on your MiniLab 3).',
      'Play C4 on every click for quarter notes (1, 2, 3, 4).',
      'Play two even notes per click (1-and, 2-and) for eighth-note game ostinatos.'
    ],
    task: 'Play steady quarter notes on C4, then eighth notes on G4.',
    quiz: {
      q: 'In 4/4 time, how many 16th-note steps fit inside one full bar?',
      a: ['8 steps', '12 steps', '16 steps'],
      correct: 2,
      why: '4 quarter-note beats × 4 sixteenth notes per beat = 16 steps (just like the Game Music Lab sequencer).'
    }
  },
  {
    id: 'bass',
    unit: 'Reading music',
    title: 'Bass clef & root anchors',
    minutes: 10,
    level: 'Beginner',
    targetNotes: ['C3', 'G3', 'A3', 'F3'],
    body: 'Bass clef handles the lower octave of your MiniLab 3 (C3–B3). Its lines from bottom to top are G–B–D–F–A, and spaces are A–C–E–G.',
    steps: [
      'Use your left hand on the lower half of your MiniLab 3 (C3 to B3).',
      'Play C3 → G3 → A3 → F3 as whole-note bass anchors.',
      'Notice how single bass notes immediately define the emotional gravity of a track.'
    ],
    task: 'Play the classic adventure bass root motion: C3 → G3 → A3 → F3.',
    quiz: {
      q: 'Which two dots on the bass clef symbol surround a specific reference line?',
      a: ['The F line', 'The C line', 'The G line'],
      correct: 0,
      why: 'Bass clef is also called the F-clef because its two dots surround the F3 line.'
    }
  },
  {
    id: 'accidentals',
    unit: 'Reading music',
    title: 'Sharps, flats & tension',
    minutes: 10,
    level: 'Beginner',
    targetNotes: ['E4', 'F4', 'F#4', 'G4'],
    body: 'A sharp (♯) raises a note one semitone; a flat (♭) lowers it one semitone. Half-step motion creates immediate suspense in game soundtracks.',
    steps: [
      'Play E4 to F4 — a natural half step with no black key in between.',
      'Now play F4 → F♯4 → G4 to hear smooth chromatic climbing.',
      'Try alternating E4 and F4 rapidly: instant boss-fight danger!'
    ],
    task: 'Play E4 → F4 → F♯4 → G4.',
    quiz: {
      q: 'How far apart is one semitone on the keyboard?',
      a: ['Two white keys apart', 'Immediately adjacent key (white or black)', 'One full octave'],
      correct: 1,
      why: 'A semitone is the shortest step to the very next neighboring key, white or black.'
    }
  },
  {
    id: 'scales',
    unit: 'Music theory',
    title: 'Major & Minor Pentatonic',
    minutes: 12,
    level: 'Beginner',
    targetNotes: ['A3', 'C4', 'D4', 'E4', 'G4', 'A4'],
    body: 'The C Major scale gives you all 7 white notes. Remove F and B (the tense half-steps) and start on A, and you unlock the A Minor Pentatonic scale — a 5-note weapon where almost every note sounds great over a beat.',
    steps: [
      'Play C4–D4–E4–F4–G4–A4–B4–C5 to feel the full Major scale.',
      'Now play A3–C4–D4–E4–G4–A4 (A Minor Pentatonic).',
      'Improvise freely using only those five notes in any order!'
    ],
    task: 'Play the A Minor Pentatonic scale: A3 → C4 → D4 → E4 → G4 → A4.',
    quiz: {
      q: 'Why is the Minor Pentatonic scale so popular for improvisation and action game themes?',
      a: ['It removes clashing half-step intervals so melodies lock in effortlessly', 'It only uses black keys in every key', 'It has nine notes per octave'],
      correct: 0,
      why: 'With 5 consonant intervals and no semitone clashes, nearly any melodic shape works.'
    }
  },
  {
    id: 'triads',
    unit: 'Music theory',
    title: 'Triads & 25-key voice leading',
    minutes: 15,
    level: 'Intermediate',
    targetNotes: ['C4', 'E4', 'G4'],
    body: 'Jumping full root-position chords up and down sounds clunky and eats up keys on a 25-key controller. Inversions keep chords right under your hand without shifting octaves.',
    steps: [
      'Play C Major in root position: C4–E4–G4.',
      'Instead of jumping up to F–A–C, keep C4 where it is and move E4→F4 and G4→A4 (C4–F4–A4 = F Major 2nd inversion!).',
      'Now move C4→B3, F4→D4, keep G4 (B3–D4–G4 = G Major 1st inversion). Three chords inside just 7 keys!'
    ],
    task: 'Play C Major (C4–E4–G4) and watch the top bar detect your live chord name.',
    quiz: {
      q: 'What is the biggest advantage of chord inversions on a 25-key MiniLab 3?',
      a: ['They change minor chords into major chords', 'They create smooth voice leading while keeping entire progressions inside one octave', 'They make notes play twice as loud'],
      correct: 1,
      why: 'Inversions minimize hand jumps, sound smoother, and fit compact keyboards effortlessly.'
    }
  },
  {
    id: 'vgm-modes',
    unit: 'Game audio',
    title: 'Game moods with Modes (Dorian, Lydian, Phrygian)',
    minutes: 15,
    level: 'Creative',
    targetNotes: ['D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5'],
    body: 'Video game composers create unforgettable worlds by tweaking a single note of a familiar scale. You can test three legendary modes right now using ONLY white keys!',
    steps: [
      'Dorian (White keys D to D): Minor feel, raised natural 6th (B natural). Sounds mysterious yet hopeful — RPG forests & towns.',
      'Phrygian (White keys E to E): Immediate flat-2nd half-step (E to F). Sounds dark, ancient, or menacing — boss arenas.',
      'Lydian (White keys F to F): Major feel, raised #4 (B natural). Sounds weightless, magical, and cosmic — save rooms & sky worlds.'
    ],
    task: 'Play D Dorian from D4 up to D5 on the white keys and hear that signature B4 color note.',
    quiz: {
      q: 'Which white-key mode starts on D and gives an adventurous, bittersweet RPG atmosphere?',
      a: ['D Dorian', 'E Phrygian', 'F Lydian'],
      correct: 0,
      why: 'D to D on the white keys forms D Dorian (minor triad + bright major 6th B natural).'
    }
  },
  {
    id: 'vgm-motifs',
    unit: 'Game audio',
    title: 'Writing memorable 4-note game motifs',
    minutes: 15,
    level: 'Creative',
    targetNotes: ['A3', 'E4', 'F4', 'C4'],
    body: 'Iconic game themes (Zelda, Halo, Undertale, Hollow Knight) rarely start with complex solos. They start with a 3-to-5 note rhythmic cell ("motif") and repeat it with small answers.',
    steps: [
      'Pick 3 or 4 notes from a mode and give them a distinctive rhythm (e.g., short-short-LONG).',
      'Bar 1 (Call): Play your 4-note cell ending on an unresolved note (like the 2nd or 5th).',
      'Bar 2 (Response): Repeat the exact same start, but land on the root note to resolve — then click "Capture Last Idea (.mid)" to save it!'
    ],
    task: 'Play A3 → E4 → F4 → E4, then answer with A3 → E4 → D4 → C4.',
    quiz: {
      q: 'What makes a short melodic motif stick in a player’s memory?',
      a: ['Playing 16 random notes as fast as possible', 'Repeating a clear rhythmic/melodic "Call" and varying the ending as a "Response"', 'Never repeating any interval twice'],
      correct: 1,
      why: 'Repetition establishes identity; slight variation at the end creates forward story motion.'
    }
  },
  {
    id: 'game-audio',
    unit: 'Game audio',
    title: 'Ostinatos & seamless game loops',
    minutes: 15,
    level: 'Creative',
    targetNotes: ['C3', 'G3', 'C4', 'D4', 'E4'],
    body: 'Gameplay length is unpredictable, so game tracks rely on ostinatos (repeating rhythmic patterns) and 4- or 8-bar harmonic loops whose last chord pulls naturally back into Bar 1.',
    steps: [
      'Open the Game Music Lab and load a Mood Preset (like Cozy RPG Village or Mystic Forest).',
      'Let the 4-bar chord & bass ostinato loop — either in the browser synth or routed straight into Analog Lab.',
      'Improvise over the glowing scale guide keys, then export your loop as a multi-track .MID file for REAPER, Ableton, or Godot/Unity!'
    ],
    task: 'Play an alternating 8th-note ostinato between C3, G3, and C4.',
    quiz: {
      q: 'Why should the final bar of a game loop avoid resolving too heavily?',
      a: ['So it pulls smoothly back into Bar 1 without feeling like the song stopped', 'Because game engines mute the last bar', 'Because minor chords cannot end a measure'],
      correct: 0,
      why: 'Unresolved tension (like V, IV, or sus4) at the end of Bar 4 makes Bar 1 feel fresh on every repeat.'
    }
  }
];
