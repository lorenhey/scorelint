/**
 * ScoreLint Curated Score Catalog v2.0.0
 * Reference excerpts and notation test fixtures for browser inspection.
 * Dedicated to the Public Domain under CC0 1.0 Universal:
 * https://creativecommons.org/publicdomain/zero/1.0/
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SLCatalog = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // 1. TWO-PART DEMO (mirrors repository demo.musicxml)
  function createTwoPartDemo() {
    return {
      id: 'demo-scorelint-two-part',
      name: 'Two-Part String Demo (demo.musicxml)',
      category: 'DEMO',
      composer: 'Synthetic test fixture',
      workTitle: 'Scorelint Demo — Violin I & II',
      description: 'Mirrors the repository CLI demo: Violin I contains a 3/4 duration deficit in M1, a tie pitch mismatch (F#4 to F4) across M2-M3, and an unclosed slur in M3. Violin II contains parallel fifths deliberately left unflagged.',
      parts: [
        {
          id: 'P1',
          name: 'Violin I',
          clef: { sign: 'G', line: 2 },
          measures: [
            {
              number: 1,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'C5', duration: 6, dots: 1, measureNum: 1 }
                  ]
                }
              }
            },
            {
              number: 2,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'F#4', duration: 8, measureNum: 2, tieStart: true }
                  ]
                }
              }
            },
            {
              number: 3,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'F4', duration: 8, measureNum: 3, tieStop: true, slurStart: true, slurNumber: '1' }
                  ]
                }
              }
            },
            {
              number: 4,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'C5', duration: 8, measureNum: 4 }
                  ]
                }
              }
            }
          ]
        },
        {
          id: 'P2',
          name: 'Violin II',
          clef: { sign: 'G', line: 2 },
          measures: [
            {
              number: 1,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'F4', duration: 8, measureNum: 1 }
                  ]
                }
              }
            },
            {
              number: 2,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'B3', duration: 8, measureNum: 2 }
                  ]
                }
              }
            },
            {
              number: 3,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'Bb3', duration: 8, measureNum: 3 }
                  ]
                }
              }
            },
            {
              number: 4,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'F4', duration: 8, measureNum: 4 }
                  ]
                }
              }
            }
          ]
        }
      ]
    };
  }

  // 2. BENCHMARK: BEETHOVEN ODE TO JOY (CLEAN)
  function createOdeToJoyClean() {
    return {
      id: 'benchmark-beethoven-ode-clean',
      name: 'Beethoven: Ode to Joy (Clean 4/4 Reference)',
      category: 'REFERENCE',
      composer: 'Ludwig van Beethoven (1824)',
      workTitle: 'Symphony No. 9 in D minor, Op. 125 (excerpt)',
      description: 'Four-measure reference excerpt in 4/4. Complete rational measure budgets across all four bars and a properly matched tie across M3-M4 (E4 to E4).',
      parts: [
        {
          id: 'P1',
          name: 'Violin I',
          clef: { sign: 'G', line: 2 },
          measures: [
            {
              number: 1,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'E4', duration: 2, measureNum: 1 },
                    { type: 'note', pitch: 'E4', duration: 2, measureNum: 1 },
                    { type: 'note', pitch: 'F4', duration: 2, measureNum: 1 },
                    { type: 'note', pitch: 'G4', duration: 2, measureNum: 1 }
                  ]
                }
              }
            },
            {
              number: 2,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'G4', duration: 2, measureNum: 2 },
                    { type: 'note', pitch: 'F4', duration: 2, measureNum: 2 },
                    { type: 'note', pitch: 'E4', duration: 2, measureNum: 2 },
                    { type: 'note', pitch: 'D4', duration: 2, measureNum: 2 }
                  ]
                }
              }
            },
            {
              number: 3,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'C4', duration: 2, measureNum: 3 },
                    { type: 'note', pitch: 'C4', duration: 2, measureNum: 3 },
                    { type: 'note', pitch: 'D4', duration: 2, measureNum: 3 },
                    { type: 'note', pitch: 'E4', duration: 2, measureNum: 3, tieStart: true }
                  ]
                }
              }
            },
            {
              number: 4,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'E4', duration: 3, dots: 1, measureNum: 4, tieStop: true },
                    { type: 'note', pitch: 'D4', duration: 1, measureNum: 4 },
                    { type: 'note', pitch: 'D4', duration: 4, measureNum: 4 }
                  ]
                }
              }
            }
          ]
        }
      ]
    };
  }

  // 3. REVISED VARIANT FOR SEMANTIC DIFF (uses divisions=4 to prove division-invariant diffing)
  function createOdeToJoyRevised() {
    return {
      id: 'benchmark-beethoven-ode-revised',
      name: 'Beethoven: Ode to Joy (Revised Draft, divisions=4)',
      category: 'REFERENCE',
      composer: 'Ludwig van Beethoven (editorial test variant)',
      workTitle: 'Symphony No. 9 in D minor, Op. 125 (revised excerpt)',
      description: 'Re-encoded with divisions=4 (instead of 2) plus two deliberate musical edits: M2 beat 4 altered to C4, and M4 ends on a quarter note plus quarter rest. Demonstrates division-invariant semantic diffing.',
      parts: [
        {
          id: 'P1',
          name: 'Violin I',
          clef: { sign: 'G', line: 2 },
          measures: [
            {
              number: 1,
              divisions: 4,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'E4', duration: 4, measureNum: 1 },
                    { type: 'note', pitch: 'E4', duration: 4, measureNum: 1 },
                    { type: 'note', pitch: 'F4', duration: 4, measureNum: 1 },
                    { type: 'note', pitch: 'G4', duration: 4, measureNum: 1 }
                  ]
                }
              }
            },
            {
              number: 2,
              divisions: 4,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'G4', duration: 4, measureNum: 2 },
                    { type: 'note', pitch: 'F4', duration: 4, measureNum: 2 },
                    { type: 'note', pitch: 'E4', duration: 4, measureNum: 2 },
                    { type: 'note', pitch: 'C4', duration: 4, measureNum: 2 }
                  ]
                }
              }
            },
            {
              number: 3,
              divisions: 4,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'C4', duration: 4, measureNum: 3 },
                    { type: 'note', pitch: 'C4', duration: 4, measureNum: 3 },
                    { type: 'note', pitch: 'D4', duration: 4, measureNum: 3 },
                    { type: 'note', pitch: 'E4', duration: 4, measureNum: 3, tieStart: true }
                  ]
                }
              }
            },
            {
              number: 4,
              divisions: 4,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'E4', duration: 6, dots: 1, measureNum: 4, tieStop: true },
                    { type: 'note', pitch: 'D4', duration: 2, measureNum: 4 },
                    { type: 'note', pitch: 'D4', duration: 4, measureNum: 4 },
                    { type: 'rest', pitch: null, duration: 4, measureNum: 4 }
                  ]
                }
              }
            }
          ]
        }
      ]
    };
  }

  // 4. PATHOLOGY: RHYTHM INCOMPLETE MEASURE
  function createRhythmIncomplete() {
    return {
      id: 'pathology-rhythm-incomplete-measure',
      name: 'Fixture: Incomplete Measure Duration Deficit',
      category: 'FIXTURE',
      composer: 'Synthetic test fixture',
      workTitle: 'String Quartet in G Major (draft)',
      description: 'Measure 1 in Voice 1 contains three quarter notes (3/4 whole-note duration) inside a declared 4/4 measure, omitting the final quarter rest.',
      parts: [
        {
          id: 'P1',
          name: 'Violin I',
          clef: { sign: 'G', line: 2 },
          measures: [
            {
              number: 1,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'C4', duration: 2, measureNum: 1 },
                    { type: 'note', pitch: 'D4', duration: 2, measureNum: 1 },
                    { type: 'note', pitch: 'E4', duration: 2, measureNum: 1 }
                  ]
                }
              }
            },
            {
              number: 2,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'G4', duration: 8, measureNum: 2 }
                  ]
                }
              }
            }
          ]
        }
      ]
    };
  }

  // 5. PATHOLOGY: TIE PITCH MISMATCH
  function createTiePitchMismatch() {
    return {
      id: 'pathology-tie-pitch-mismatch',
      name: 'Fixture: Tie Pitch Mismatch (Written F#4 to F4)',
      category: 'FIXTURE',
      composer: 'Synthetic test fixture',
      workTitle: 'Clarinet Study',
      description: 'A tie opens on written F#4 in Measure 2 and closes on F4 in Measure 3. Ties connect identical written pitches; different pitches require a slur or an accidental correction.',
      parts: [
        {
          id: 'P1',
          name: 'Clarinet in Bb',
          clef: { sign: 'G', line: 2 },
          measures: [
            {
              number: 1,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'D4', duration: 4, measureNum: 1 },
                    { type: 'note', pitch: 'E4', duration: 4, measureNum: 1 }
                  ]
                }
              }
            },
            {
              number: 2,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'E4', duration: 4, measureNum: 2 },
                    { type: 'note', pitch: 'F#4', duration: 4, measureNum: 2, tieStart: true }
                  ]
                }
              }
            },
            {
              number: 3,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'F4', duration: 4, measureNum: 3, tieStop: true },
                    { type: 'note', pitch: 'G4', duration: 4, measureNum: 3 }
                  ]
                }
              }
            }
          ]
        }
      ]
    };
  }

  // 6. PATHOLOGY: UNMATCHED SLUR AND INCOMPLETE TUPLET
  function createUnmatchedSlurTuplet() {
    return {
      id: 'pathology-unmatched-slur-tuplet',
      name: 'Fixture: Unmatched Slur & Incomplete Tuplet',
      category: 'FIXTURE',
      composer: 'Synthetic test fixture',
      workTitle: 'Flute Capriccio No. 3 (excerpt)',
      description: 'Phrasing slur #1 opens on A4 in Measure 1 and never terminates. A triplet opens in Measure 2 and closes after only 2 notes instead of 3.',
      parts: [
        {
          id: 'P1',
          name: 'Flute',
          clef: { sign: 'G', line: 2 },
          measures: [
            {
              number: 1,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'A4', duration: 4, measureNum: 1, slurStart: true, slurNumber: '1' },
                    { type: 'note', pitch: 'B4', duration: 4, measureNum: 1 }
                  ]
                }
              }
            },
            {
              number: 2,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'C5', duration: 2, measureNum: 2, tupletStart: true, actualNotes: 3, normalNotes: 2 },
                    { type: 'note', pitch: 'D5', duration: 2, measureNum: 2, tupletStop: true },
                    { type: 'note', pitch: 'E5', duration: 4, measureNum: 2 }
                  ]
                }
              }
            }
          ]
        }
      ]
    };
  }

  // 7. PATHOLOGY: EMPTY MEASURE (Bass Clef)
  function createEmptyGhostMeasure() {
    return {
      id: 'pathology-empty-ghost-measure',
      name: 'Fixture: Empty Measure Without Rests (Bass Clef)',
      category: 'FIXTURE',
      composer: 'Synthetic test fixture',
      workTitle: 'Cello Suite Pre-Print (excerpt)',
      description: 'Measure 2 declares 3/4 time and barlines in bass clef but contains zero notes and zero explicit measure rests.',
      parts: [
        {
          id: 'P1',
          name: 'Violoncello',
          clef: { sign: 'F', line: 4 },
          measures: [
            {
              number: 1,
              divisions: 2,
              timeSignature: { beats: 3, beatType: 4 },
              clef: { sign: 'F', line: 4 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'G2', duration: 6, dots: 1, measureNum: 1 }
                  ]
                }
              }
            },
            {
              number: 2,
              divisions: 2,
              timeSignature: { beats: 3, beatType: 4 },
              clef: { sign: 'F', line: 4 },
              voices: {}
            },
            {
              number: 3,
              divisions: 2,
              timeSignature: { beats: 3, beatType: 4 },
              clef: { sign: 'F', line: 4 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'D3', duration: 6, dots: 1, measureNum: 3 }
                  ]
                }
              }
            }
          ]
        }
      ]
    };
  }

  // 8. PATHOLOGY: MULTI-VOICE RHYTHMIC OVERFLOW
  function createMultiVoiceCollision() {
    return {
      id: 'pathology-multi-voice-collision',
      name: 'Fixture: Polyphonic Voice Duration Overflow',
      category: 'FIXTURE',
      composer: 'Synthetic test fixture',
      workTitle: 'Keyboard Ricercar in C minor (draft)',
      description: 'Voice 1 correctly fills 4/4 (two half notes), while Voice 2 overflows to 5/4 (five quarter notes), demonstrating independent per-voice rational accounting.',
      parts: [
        {
          id: 'P1',
          name: 'Keyboard R.H.',
          clef: { sign: 'G', line: 2 },
          measures: [
            {
              number: 1,
              divisions: 2,
              timeSignature: { beats: 4, beatType: 4 },
              clef: { sign: 'G', line: 2 },
              voices: {
                1: {
                  events: [
                    { type: 'note', pitch: 'C5', duration: 4, measureNum: 1 },
                    { type: 'note', pitch: 'D5', duration: 4, measureNum: 1 }
                  ]
                },
                2: {
                  events: [
                    { type: 'note', pitch: 'E4', duration: 2, measureNum: 1 },
                    { type: 'note', pitch: 'F4', duration: 2, measureNum: 1 },
                    { type: 'note', pitch: 'G4', duration: 2, measureNum: 1 },
                    { type: 'note', pitch: 'A4', duration: 2, measureNum: 1 },
                    { type: 'note', pitch: 'B4', duration: 2, measureNum: 1 }
                  ]
                }
              }
            }
          ]
        }
      ]
    };
  }

  const catalog = [
    createTwoPartDemo(),
    createOdeToJoyClean(),
    createOdeToJoyRevised(),
    createRhythmIncomplete(),
    createTiePitchMismatch(),
    createUnmatchedSlurTuplet(),
    createEmptyGhostMeasure(),
    createMultiVoiceCollision()
  ];

  function getAllScores() {
    return catalog;
  }

  function getScoreById(id) {
    return catalog.find(s => s.id === id) || catalog[0];
  }

  return {
    getAllScores,
    getScoreById
  };
});
