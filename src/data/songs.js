// Public-domain melodies + original 25-key Video Game Music (VGM) study etudes.
// Every arrangement is verified or auto-adaptable for a 2-octave (25-key) Arturia MiniLab 3!
export const songs = [
  {
    id: 'vgm-town',
    title: 'Lanternlit Village (RPG Etude)',
    genre: 'Game Etude',
    difficulty: 1,
    key: 'C Lydian / Major',
    lowest: 'C4',
    highest: 'B4',
    hands: '25-Key Lead',
    black: true,
    notes: [
      ['C4', 1], ['G4', 1], ['F#4', 1], ['G4', 1],
      ['E4', 1.5], ['D4', 0.5], ['C4', 2],
      ['C4', 1], ['G4', 1], ['A4', 1], ['B4', 1],
      ['A4', 1.5], ['G4', 0.5], ['E4', 2]
    ]
  },
  {
    id: 'vgm-ruins',
    title: 'Forgotten Shrine (Dorian Motif)',
    genre: 'Game Etude',
    difficulty: 2,
    key: 'D Dorian',
    lowest: 'D4',
    highest: 'D5',
    hands: '25-Key Lead',
    black: false,
    notes: [
      ['D4', 1], ['A4', 1], ['G4', 0.5], ['F4', 0.5], ['E4', 1],
      ['D4', 1], ['A4', 1], ['B4', 1.5], ['A4', 0.5],
      ['D5', 1], ['C5', 1], ['B4', 1], ['A4', 1],
      ['G4', 1], ['F4', 1], ['E4', 2]
    ]
  },
  {
    id: 'vgm-boss',
    title: 'Iron Warden (Phrygian Boss Loop)',
    genre: 'Game Etude',
    difficulty: 2,
    key: 'E Phrygian',
    lowest: 'E3',
    highest: 'C4',
    hands: '25-Key Bass/Lead',
    black: false,
    notes: [
      ['E3', 0.5], ['E3', 0.5], ['F3', 1], ['E3', 0.5], ['G3', 0.5], ['F3', 1],
      ['E3', 0.5], ['E3', 0.5], ['B3', 1], ['C4', 1], ['B3', 1],
      ['A3', 0.5], ['G3', 0.5], ['F3', 1], ['E3', 2]
    ]
  },
  {
    id: 'vgm-cyber',
    title: 'Neon Sector Arp (Ostinato Study)',
    genre: 'Game Etude',
    difficulty: 2,
    key: 'A Minor',
    lowest: 'E3',
    highest: 'A4',
    hands: '25-Key Arp',
    black: false,
    notes: [
      ['A3', 0.5], ['C4', 0.5], ['E4', 0.5], ['A4', 0.5],
      ['G3', 0.5], ['B3', 0.5], ['D4', 0.5], ['G4', 0.5],
      ['F3', 0.5], ['A3', 0.5], ['C4', 0.5], ['F4', 0.5],
      ['E3', 0.5], ['G3', 0.5], ['B3', 0.5], ['E4', 0.5]
    ]
  },
  {
    id: 'mary',
    title: 'Mary Had a Little Lamb',
    genre: 'Folk',
    difficulty: 1,
    key: 'C major',
    lowest: 'C4',
    highest: 'G4',
    hands: 'Right hand',
    black: false,
    notes: [
      ['E4', 1], ['D4', 1], ['C4', 1], ['D4', 1],
      ['E4', 1], ['E4', 1], ['E4', 2],
      ['D4', 1], ['D4', 1], ['D4', 2],
      ['E4', 1], ['G4', 1], ['G4', 2]
    ]
  },
  {
    id: 'ode',
    title: 'Ode to Joy (theme)',
    genre: 'Classical',
    difficulty: 1,
    key: 'C major',
    lowest: 'C4',
    highest: 'G4',
    hands: 'Right hand',
    black: false,
    notes: [
      ['E4', 1], ['E4', 1], ['F4', 1], ['G4', 1],
      ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1],
      ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1],
      ['E4', 1.5], ['D4', 0.5], ['D4', 2]
    ]
  },
  {
    id: 'twinkle',
    title: 'Twinkle, Twinkle, Little Star',
    genre: 'Folk',
    difficulty: 1,
    key: 'C major',
    lowest: 'C4',
    highest: 'A4',
    hands: 'Right hand',
    black: false,
    notes: [
      ['C4', 1], ['C4', 1], ['G4', 1], ['G4', 1],
      ['A4', 1], ['A4', 1], ['G4', 2],
      ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1],
      ['D4', 1], ['D4', 1], ['C4', 2]
    ]
  },
  {
    id: 'greensleeves',
    title: 'Greensleeves (Medieval Tavern Theme)',
    genre: 'Folk',
    difficulty: 2,
    key: 'A minor / Dorian',
    lowest: 'E3',
    highest: 'F4',
    hands: '25-Key Adapted',
    black: true,
    notes: [
      ['A3', 1], ['C4', 2], ['D4', 1], ['E4', 1.5], ['F4', 0.5], ['E4', 1],
      ['D4', 2], ['B3', 1], ['G3', 1.5], ['A3', 0.5], ['B3', 1],
      ['C4', 2], ['A3', 1], ['A3', 1.5], ['G#3', 0.5], ['A3', 1], ['B3', 2], ['G#3', 1], ['E3', 2]
    ]
  },
  {
    id: 'fur-elise',
    title: 'Für Elise (opening)',
    genre: 'Classical',
    difficulty: 2,
    key: 'A minor',
    lowest: 'A4',
    highest: 'E5',
    hands: 'Right hand',
    black: true,
    notes: [
      ['E5', 0.5], ['D#5', 0.5], ['E5', 0.5], ['D#5', 0.5], ['E5', 0.5],
      ['B4', 0.5], ['D5', 0.5], ['C5', 0.5], ['A4', 2]
    ]
  },
  {
    id: 'amazing',
    title: 'Amazing Grace (opening)',
    genre: 'Hymn',
    difficulty: 2,
    key: 'C major',
    lowest: 'G3',
    highest: 'E4',
    hands: 'Right hand',
    black: false,
    notes: [
      ['G3', 1], ['C4', 2], ['E4', 0.5], ['C4', 0.5], ['E4', 2],
      ['D4', 1], ['C4', 2], ['A3', 1], ['G3', 2]
    ]
  }
];
