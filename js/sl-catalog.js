/**
 * ScoreLint Curated Score Catalog v0.8.2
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
      nameEs: 'Demo a dos voces para cuerdas (demo.musicxml)',
      category: 'DEMO',
      composer: 'Synthetic test fixture',
      composerEs: 'Archivo de prueba sintético',
      workTitle: 'Scorelint Demo — Violin I & II',
      workTitleEs: 'Demo Scorelint — Violín I y II',
      description: 'Mirrors the repository CLI demo: Violin I contains a 3/4 duration deficit in M1, a tie pitch mismatch (F#4 to F4) across M2-M3, and an unclosed slur in M3. Violin II contains parallel fifths deliberately left unflagged.',
      descriptionEs: 'Replica la demostración de la CLI del repositorio: el Violín I presenta un déficit de duración de 3/4 en el C1, una ligadura de prolongación con alturas distintas (F#4 a F4) entre C2 y C3, y una ligadura de expresión sin cerrar en C3. El Violín II incluye quintas paralelas que no se marcan deliberadamente.',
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
      nameEs: 'Beethoven: Oda a la Alegría (referencia limpia en 4/4)',
      category: 'REFERENCE',
      composer: 'Ludwig van Beethoven (1824)',
      composerEs: 'Ludwig van Beethoven (1824)',
      workTitle: 'Symphony No. 9 in D minor, Op. 125 (excerpt)',
      workTitleEs: 'Sinfonía n.º 9 en re menor, Op. 125 (extracto)',
      description: 'Four-measure reference excerpt in 4/4. Complete rational measure budgets across all four bars and a properly matched tie across M3-M4 (E4 to E4).',
      descriptionEs: 'Extracto de referencia de cuatro compases en 4/4. Duraciones racionales completas en los cuatro compases y una ligadura de prolongación correctamente emparejada entre C3 y C4 (E4 a E4).',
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
      nameEs: 'Beethoven: Oda a la Alegría (borrador revisado, divisions=4)',
      category: 'REFERENCE',
      composer: 'Ludwig van Beethoven (editorial test variant)',
      composerEs: 'Ludwig van Beethoven (variante editorial de prueba)',
      workTitle: 'Symphony No. 9 in D minor, Op. 125 (revised excerpt)',
      workTitleEs: 'Sinfonía n.º 9 en re menor, Op. 125 (extracto revisado)',
      description: 'Re-encoded with divisions=4 (instead of 2) plus two deliberate musical edits: M2 beat 4 altered to C4, and M4 ends on a quarter note plus quarter rest. Demonstrates division-invariant semantic diffing.',
      descriptionEs: 'Recodificado con divisions=4 (en lugar de 2) más dos cambios musicales deliberados: el tiempo 4 de C2 cambia a C4 y C4 termina en negra más silencio de negra. Demuestra la comparación semántica invariante respecto de divisions.',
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
      nameEs: 'Caso de prueba: déficit de duración en compás incompleto',
      category: 'FIXTURE',
      composer: 'Synthetic test fixture',
      composerEs: 'Archivo de prueba sintético',
      workTitle: 'String Quartet in G Major (draft)',
      workTitleEs: 'Cuarteto de cuerdas en sol mayor (borrador)',
      description: 'Measure 1 in Voice 1 contains three quarter notes (3/4 whole-note duration) inside a declared 4/4 measure, omitting the final quarter rest.',
      descriptionEs: 'El compás 1 de la voz 1 contiene tres negras (3/4 de redonda) dentro de un compás declarado de 4/4, omitiendo el silencio de negra final.',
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
      nameEs: 'Caso de prueba: ligadura con alturas distintas (F#4 a F4)',
      category: 'FIXTURE',
      composer: 'Synthetic test fixture',
      composerEs: 'Archivo de prueba sintético',
      workTitle: 'Clarinet Study',
      workTitleEs: 'Estudio para clarinete',
      description: 'A tie opens on written F#4 in Measure 2 and closes on F4 in Measure 3. Ties connect identical written pitches; different pitches require a slur or an accidental correction.',
      descriptionEs: 'Una ligadura de prolongación abre en F#4 escrito en el compás 2 y cierra en F4 en el compás 3. Las ligaduras de prolongación conectan alturas escritas idénticas; alturas distintas requieren ligadura de expresión o corrección de alteración.',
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
      nameEs: 'Caso de prueba: ligadura sin cerrar y grupo irregular incompleto',
      category: 'FIXTURE',
      composer: 'Synthetic test fixture',
      composerEs: 'Archivo de prueba sintético',
      workTitle: 'Flute Capriccio No. 3 (excerpt)',
      workTitleEs: 'Capricho para flauta n.º 3 (extracto)',
      description: 'Phrasing slur #1 opens on A4 in Measure 1 and never terminates. A triplet opens in Measure 2 and closes after only 2 notes instead of 3.',
      descriptionEs: 'La ligadura de expresión n.º 1 abre en A4 en el compás 1 y nunca cierra. Un tresillo abre en el compás 2 y cierra tras solo 2 notas en lugar de 3.',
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
      nameEs: 'Caso de prueba: compás vacío sin silencios (clave de fa)',
      category: 'FIXTURE',
      composer: 'Synthetic test fixture',
      composerEs: 'Archivo de prueba sintético',
      workTitle: 'Cello Suite Pre-Print (excerpt)',
      workTitleEs: 'Suite para violonchelo — prueba de imprenta (extracto)',
      description: 'Measure 2 declares 3/4 time and barlines in bass clef but contains zero notes and zero explicit measure rests.',
      descriptionEs: 'El compás 2 declara compás de 3/4 y barras en clave de fa, pero contiene cero notas y cero silencios de compás explícitos.',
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
      nameEs: 'Caso de prueba: desborde de duración en voz polifónica',
      category: 'FIXTURE',
      composer: 'Synthetic test fixture',
      composerEs: 'Archivo de prueba sintético',
      workTitle: 'Keyboard Ricercar in C minor (draft)',
      workTitleEs: 'Ricercar para teclado en do menor (borrador)',
      description: 'Voice 1 correctly fills 4/4 (two half notes), while Voice 2 overflows to 5/4 (five quarter notes), demonstrating independent per-voice rational accounting.',
      descriptionEs: 'La voz 1 completa correctamente 4/4 (dos blancas), mientras que la voz 2 desborda a 5/4 (cinco negras), demostrando la contabilidad racional independiente por voz.',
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
