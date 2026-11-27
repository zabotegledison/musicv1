// Beta guided session: curriculum and settings.
//
// Everything a teacher may want to change lives here: the units, the order
// in which they are proposed, the starting state and the limits used by the
// generators. No other file needs to change when these values change.

const BSL_CURRICULUM = {
  // Attacks on the four sixteenths of the beat (1 = attack).
  units: {
    A1: '1101', A2: '0101', A3: '1001', A4: '1100', A5: '0100', A6: '0001',
    B1: '1010', B2: '1111', B3: '1011', B4: '1110', B5: '0111', B6: '0110',
    B7: '1000', B8: '0010', B9: '0011',
    Rest: '0000'
  },

  // Order in which the app proposes new units (provisional).
  entryOrder: ['A1', 'B2', 'B4', 'B3', 'A4', 'A3', 'B8', 'A2', 'B6', 'B9', 'B5', 'A5', 'A6'],

  // Starting state for a new student.
  initialAcquired: ['Rest', 'B7', 'B1'],
  initialFocus: ['A1'],

  // At most this many units in focus at the same time.
  maxFocus: 2,

  // The next unit is proposed only when every unit in focus has reached this
  // phase (3 = the first unit is already on Phase 3). Set to 1 to propose the
  // second unit straight away.
  openSecondAtPhase: 3,

  // Figures that sit on the beat. In any window of `window` consecutive beats
  // there can be at most `max` of them (window 2, max 1 = never two in a row,
  // at most one every two beats). The study loops, so the last beat and the
  // first beat count as consecutive.
  onBeat: { ids: ['B7', 'B1'], window: 2, max: 1 },

  // Phase 1: positions worked per unit per day.
  phase1MaxPositionsPerDay: 2,

  // "Acquired" criterion shown to the student (the student decides).
  acquiredCriteria: { positions: 3, bases: 2, phase2: true },

  // A study is two bars of 2/4: four positions, one unit per beat.
  positions: 4,

  // Default tempo for the guided session.
  defaultBpm: 80
};
