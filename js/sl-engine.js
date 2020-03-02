/**
 * ScoreLint Semantic Linter Engine v0.8.2
 * MusicXML semantic model, exact rational timing, rule evaluation, and semantic diff.
 * Dedicated to the Public Domain under CC0 1.0 Universal:
 * https://creativecommons.org/publicdomain/zero/1.0/
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SLEngine = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /**
   * Exact rational fraction for musical durations (prevents floating-point drift).
   */
  class Fraction {
    constructor(num, den = 1) {
      if (den === 0) throw new Error('Division by zero in rational duration');
      if (den < 0) {
        num = -num;
        den = -den;
      }
      if (num === 0) {
        this.n = 0;
        this.d = 1;
        return;
      }
      const g = Fraction.gcd(Math.abs(num), Math.abs(den));
      this.n = Math.round(num / g);
      this.d = Math.round(den / g);
    }

    static gcd(a, b) {
      a = Math.abs(a);
      b = Math.abs(b);
      while (b !== 0) {
        const t = b;
        b = a % b;
        a = t;
      }
      return a || 1;
    }

    add(other) {
      const o = typeof other === 'number' ? new Fraction(other, 1) : other;
      return new Fraction(this.n * o.d + o.n * this.d, this.d * o.d);
    }

    sub(other) {
      const o = typeof other === 'number' ? new Fraction(other, 1) : other;
      return new Fraction(this.n * o.d - o.n * this.d, this.d * o.d);
    }

    equals(other) {
      const o = typeof other === 'number' ? new Fraction(other, 1) : other;
      return this.n === o.n && this.d === o.d;
    }

    toFloat() {
      return this.n / this.d;
    }

    toString() {
      return this.d === 1 ? `${this.n}` : `${this.n}/${this.d}`;
    }
  }

  /**
   * Active ruleset (aligned with the Python scorelint package).
   */
  const RULES = [
    {
      id: 'rhythm.measure-duration',
      category: 'RHYTHM',
      defaultSeverity: 'ERROR',
      description: 'Checks whether the rational sum of durations in each voice matches the active time signature.',
      descriptionEs: 'Verifica si la suma racional de duraciones en cada voz coincide con la indicación de compás activa.',
      rationale: 'A regular measure must contain exactly the whole-note fraction declared by its time signature per active voice. Discrepancies indicate an incomplete measure, overflow, or missing pickup marker.',
      rationaleEs: 'Un compás regular debe contener exactamente la fracción de redonda declarada por su indicación de compás en cada voz activa. Las discrepancias indican un compás incompleto, desborde o marca de anacrusa faltante.'
    },
    {
      id: 'ties.pitch-mismatch',
      category: 'TIES',
      defaultSeverity: 'WARNING',
      description: 'Checks whether tied notes share the same written pitch.',
      descriptionEs: 'Verifica si las notas unidas por ligadura de prolongación comparten la misma altura escrita.',
      rationale: 'A tie sustains a single written pitch across rhythmic boundaries. Connecting two distinct written pitches with a tie usually indicates a misplaced slur or an accidental transcription error.',
      rationaleEs: 'Una ligadura de prolongación sostiene una única altura escrita a través de límites rítmicos. Conectar dos alturas escritas distintas suele indicar una ligadura de expresión mal aplicada o un error de alteración.'
    },
    {
      id: 'ties.unmatched',
      category: 'TIES',
      defaultSeverity: 'ERROR',
      description: 'Flags tie starts without a closing stop, and tie stops without an opening start.',
      descriptionEs: 'Marca inicios de ligadura de prolongación sin cierre, y cierres sin inicio correspondiente.',
      rationale: 'An unterminated or orphaned tie leaves sustained duration structurally undefined across measure or voice boundaries.',
      rationaleEs: 'Una ligadura sin cerrar o huérfana deja la duración sostenida estructuralmente indefinida entre compases o voces.'
    },
    {
      id: 'slurs.unmatched',
      category: 'SLURS',
      defaultSeverity: 'ERROR',
      description: 'Flags slur starts that never close and slur stops without a matching start.',
      descriptionEs: 'Marca inicios de ligadura de expresión que nunca cierran y cierres sin inicio correspondiente.',
      rationale: 'Unmatched slur endpoints produce malformed phrasing spans in MusicXML exporters and notation renderers.',
      rationaleEs: 'Los extremos de ligadura sin emparejar producen arcos de fraseo mal formados en exportadores MusicXML y renderizadores de notación.'
    },
    {
      id: 'tuplets.unmatched',
      category: 'TUPLETS',
      defaultSeverity: 'ERROR',
      description: 'Flags unclosed tuplets, orphaned tuplet stops, and tuplets closing with fewer members than declared.',
      descriptionEs: 'Marca grupos irregulares sin cerrar, cierres huérfanos y grupos que cierran con menos miembros que los declarados.',
      rationale: 'Unbalanced tuplets break time-modification ratios and lead to rhythmic drift across subsequent beats.',
      rationaleEs: 'Los grupos irregulares desbalanceados rompen las razones de time-modification y generan deriva rítmica en los tiempos siguientes.'
    },
    {
      id: 'structure.empty-measure',
      category: 'STRUCTURE',
      defaultSeverity: 'WARNING',
      description: 'Detects measures that contain zero notes and zero rests across all voices.',
      descriptionEs: 'Detecta compases que contienen cero notas y cero silencios en todas las voces.',
      rationale: 'Empty measures with no explicit whole-measure rest are typically leftover encoding artifacts from deletion or broken XML export.',
      rationaleEs: 'Los compases vacíos sin silencio explícito de compás suelen ser restos de codificación por borrados o exportaciones XML defectuosas.'
    }
  ];

  function eventDurationWhole(ev, divisions) {
    if (!ev || ev.isChord || ev.isGrace) return new Fraction(0, 1);
    const dur = typeof ev.duration === 'number' ? ev.duration : 0;
    const div = divisions || 1;
    return new Fraction(dur, div * 4);
  }

  /**
   * Evaluate all built-in rules against a score in the internal representation.
   */
  function lintScore(score, lang = 'es') {
    const isEs = lang === 'es';
    const findings = [];
    if (!score || !Array.isArray(score.parts)) {
      return {
        score,
        findings,
        status: 'CLEAN',
        summary: {
          totalParts: 0,
          totalMeasures: 0,
          errorsCount: 0,
          warningsCount: 0,
          totalProblems: 0
        }
      };
    }

    // 1. Structure & Rhythm: empty-measure and measure-duration
    score.parts.forEach(part => {
      let activeTs = { beats: 4, beatType: 4 };
      const partLabel = part.name || part.id;

      (part.measures || []).forEach(measure => {
        if (measure.timeSignature) {
          activeTs = measure.timeSignature;
        }

        const expectedDuration = new Fraction(activeTs.beats, activeTs.beatType);
        const voicesObj = measure.voices || {};

        if (measure.isPickup || measure.implicit) {
          return;
        }

        const totalEvents = Object.values(voicesObj).reduce(
          (acc, v) => acc + (v && Array.isArray(v.events) ? v.events.length : 0),
          0
        );

        if (totalEvents === 0) {
          findings.push({
            ruleId: 'structure.empty-measure',
            severity: 'WARNING',
            partId: part.id,
            partName: partLabel,
            measureNum: measure.number,
            voiceId: null,
            message: isEs
              ? `El compás ${measure.number} contiene 0 notas y 0 silencios (falta silencio de compás explícito).`
              : `Measure ${measure.number} contains 0 notes and 0 rests (missing explicit measure rest).`,
            location: `${partLabel}, M${measure.number}`
          });
          return;
        }

        Object.entries(voicesObj).forEach(([voiceId, voice]) => {
          const events = (voice && voice.events) || [];
          let voiceDur = new Fraction(0, 1);
          const divisions = measure.divisions || 1;

          events.forEach(ev => {
            voiceDur = voiceDur.add(eventDurationWhole(ev, divisions));
          });

          if (!voiceDur.equals(expectedDuration) && voiceDur.toFloat() > 0) {
            findings.push({
              ruleId: 'rhythm.measure-duration',
              severity: 'ERROR',
              partId: part.id,
              partName: partLabel,
              measureNum: measure.number,
              voiceId: parseInt(voiceId, 10),
              message: isEs
                ? `La voz ${voiceId} contiene ${voiceDur.toString()} de duración escrita en un compás de ${activeTs.beats}/${activeTs.beatType} (esperado: ${expectedDuration.toString()}).`
                : `Voice ${voiceId} contains ${voiceDur.toString()} of notated duration in a ${activeTs.beats}/${activeTs.beatType} measure (expected ${expectedDuration.toString()}).`,
              location: `${partLabel}, M${measure.number}, V${voiceId}`
            });
          }
        });
      });
    });

    // 2. Ties: ties.pitch-mismatch and ties.unmatched
    score.parts.forEach(part => {
      const partLabel = part.name || part.id;
      const openTiesByVoice = {}; // voiceId -> Array<{ pitch, measureNum }>

      (part.measures || []).forEach(measure => {
        Object.entries(measure.voices || {}).forEach(([voiceId, voice]) => {
          if (!openTiesByVoice[voiceId]) openTiesByVoice[voiceId] = [];

          ((voice && voice.events) || []).forEach(ev => {
            if (ev.type !== 'note') return;

            if (ev.tieStop) {
              const queue = openTiesByVoice[voiceId];
              if (queue.length > 0) {
                const exactIdx = queue.findIndex(t => t.pitch === ev.pitch);
                if (exactIdx !== -1) {
                  queue.splice(exactIdx, 1);
                } else {
                  const startNote = queue.shift();
                  findings.push({
                    ruleId: 'ties.pitch-mismatch',
                    severity: 'WARNING',
                    partId: part.id,
                    partName: partLabel,
                    measureNum: measure.number,
                    voiceId: parseInt(voiceId, 10),
                    message: isEs
                      ? `La ligadura inicia en ${startNote.pitch} escrito (C${startNote.measureNum}) y cierra en ${ev.pitch} escrito (C${measure.number}).`
                      : `Tie starts on written ${startNote.pitch} (M${startNote.measureNum}) and stops on written ${ev.pitch} (M${measure.number}).`,
                    location: `${partLabel}, M${measure.number}, V${voiceId}`
                  });
                }
              } else {
                findings.push({
                  ruleId: 'ties.unmatched',
                  severity: 'ERROR',
                  partId: part.id,
                  partName: partLabel,
                  measureNum: measure.number,
                  voiceId: parseInt(voiceId, 10),
                  message: isEs
                    ? `El cierre de ligadura en ${ev.pitch} escrito no tiene inicio previo en la voz ${voiceId}.`
                    : `Tie stop on written ${ev.pitch} has no preceding tie start in voice ${voiceId}.`,
                  location: `${partLabel}, M${measure.number}, V${voiceId}`
                });
              }
            }

            if (ev.tieStart) {
              openTiesByVoice[voiceId].push({
                pitch: ev.pitch,
                measureNum: ev.measureNum || measure.number
              });
            }
          });
        });
      });

      Object.entries(openTiesByVoice).forEach(([voiceId, queue]) => {
        queue.forEach(startNote => {
          findings.push({
            ruleId: 'ties.unmatched',
            severity: 'ERROR',
            partId: part.id,
            partName: partLabel,
            measureNum: startNote.measureNum,
            voiceId: parseInt(voiceId, 10),
            message: isEs
              ? `La ligadura iniciada en ${startNote.pitch} escrito nunca cierra antes del fin de la parte.`
              : `Tie started on written ${startNote.pitch} is never closed before the end of the part.`,
            location: `${partLabel}, M${startNote.measureNum}, V${voiceId}`
          });
        });
      });
    });

    // 3. Slurs: slurs.unmatched
    score.parts.forEach(part => {
      const partLabel = part.name || part.id;
      const openSlurs = {}; // slurNumber -> { measureNum, voiceId, pitch, number }

      (part.measures || []).forEach(measure => {
        Object.entries(measure.voices || {}).forEach(([voiceId, voice]) => {
          ((voice && voice.events) || []).forEach(ev => {
            if (ev.type !== 'note') return;
            const sNum = String(ev.slurNumber || 1);

            if (ev.slurStop) {
              if (!openSlurs[sNum]) {
                findings.push({
                  ruleId: 'slurs.unmatched',
                  severity: 'ERROR',
                  partId: part.id,
                  partName: partLabel,
                  measureNum: measure.number,
                  voiceId: parseInt(voiceId, 10),
                  message: isEs
                    ? `El cierre de ligadura de expresión #${sNum} en ${ev.pitch} no tiene inicio correspondiente.`
                    : `Slur #${sNum} stop on ${ev.pitch} has no matching slur start.`,
                  location: `${partLabel}, M${measure.number}, V${voiceId}`
                });
              } else {
                delete openSlurs[sNum];
              }
            }

            if (ev.slurStart) {
              if (openSlurs[sNum]) {
                findings.push({
                  ruleId: 'slurs.unmatched',
                  severity: 'ERROR',
                  partId: part.id,
                  partName: partLabel,
                  measureNum: openSlurs[sNum].measureNum,
                  voiceId: parseInt(openSlurs[sNum].voiceId, 10),
                  message: isEs
                    ? `La ligadura de expresión #${sNum} iniciada en ${openSlurs[sNum].pitch} fue sobrescrita antes de cerrar.`
                    : `Slur #${sNum} started on ${openSlurs[sNum].pitch} was overwritten before closing.`,
                  location: `${partLabel}, M${openSlurs[sNum].measureNum}, V${openSlurs[sNum].voiceId}`
                });
              }
              openSlurs[sNum] = {
                measureNum: measure.number,
                voiceId,
                pitch: ev.pitch,
                number: sNum
              };
            }
          });
        });
      });

      Object.values(openSlurs).forEach(slur => {
        findings.push({
          ruleId: 'slurs.unmatched',
          severity: 'ERROR',
          partId: part.id,
          partName: partLabel,
          measureNum: slur.measureNum,
          voiceId: parseInt(slur.voiceId, 10),
          message: isEs
            ? `La ligadura de expresión #${slur.number} iniciada en ${slur.pitch} nunca cierra antes del fin de la parte.`
            : `Slur #${slur.number} started on ${slur.pitch} is never closed before the end of the part.`,
          location: `${partLabel}, M${slur.measureNum}, V${slur.voiceId}`
        });
      });
    });

    // 4. Tuplets: tuplets.unmatched
    score.parts.forEach(part => {
      const partLabel = part.name || part.id;
      const openTupletsByVoice = {};

      (part.measures || []).forEach(measure => {
        Object.entries(measure.voices || {}).forEach(([voiceId, voice]) => {
          ((voice && voice.events) || []).forEach(ev => {
            if (ev.isChord || ev.isGrace) return;
            if (ev.type !== 'note' && ev.type !== 'rest') return;

            if (ev.tupletStart) {
              openTupletsByVoice[voiceId] = {
                measureNum: measure.number,
                voiceId,
                count: 1,
                expected: ev.actualNotes || 3
              };
            } else if (openTupletsByVoice[voiceId]) {
              openTupletsByVoice[voiceId].count += 1;
            }

            if (ev.tupletStop) {
              const active = openTupletsByVoice[voiceId];
              if (!active) {
                findings.push({
                  ruleId: 'tuplets.unmatched',
                  severity: 'ERROR',
                  partId: part.id,
                  partName: partLabel,
                  measureNum: measure.number,
                  voiceId: parseInt(voiceId, 10),
                  message: isEs
                    ? `Cierre de grupo irregular sin inicio correspondiente en la voz ${voiceId}.`
                    : `Tuplet stop without a matching tuplet start in voice ${voiceId}.`,
                  location: `${partLabel}, M${measure.number}, V${voiceId}`
                });
              } else {
                if (active.count < active.expected) {
                  findings.push({
                    ruleId: 'tuplets.unmatched',
                    severity: 'ERROR',
                    partId: part.id,
                    partName: partLabel,
                    measureNum: measure.number,
                    voiceId: parseInt(voiceId, 10),
                    message: isEs
                      ? `El grupo irregular cerró con ${active.count} miembro(s) (se esperaban al menos ${active.expected}).`
                      : `Tuplet closed with ${active.count} member(s) (expected at least ${active.expected}).`,
                    location: `${partLabel}, M${measure.number}, V${voiceId}`
                  });
                }
                delete openTupletsByVoice[voiceId];
              }
            }
          });
        });
      });

      Object.values(openTupletsByVoice).forEach(active => {
        findings.push({
          ruleId: 'tuplets.unmatched',
          severity: 'ERROR',
          partId: part.id,
          partName: partLabel,
          measureNum: active.measureNum,
          voiceId: parseInt(active.voiceId, 10),
          message: isEs
            ? `El grupo irregular iniciado en C${active.measureNum} nunca cierra.`
            : `Tuplet started in M${active.measureNum} is never terminated.`,
          location: `${partLabel}, M${active.measureNum}, V${active.voiceId}`
        });
      });
    });

    const errorsCount = findings.filter(f => f.severity === 'ERROR').length;
    const warningsCount = findings.filter(f => f.severity === 'WARNING').length;
    const status = errorsCount > 0 ? 'ERRORS' : (warningsCount > 0 ? 'WARNINGS' : 'CLEAN');

    return {
      score,
      findings,
      status,
      summary: {
        totalParts: score.parts.length,
        totalMeasures: score.parts.reduce((acc, p) => acc + (p.measures ? p.measures.length : 0), 0),
        errorsCount,
        warningsCount,
        totalProblems: findings.length
      }
    };
  }

  /**
   * Describe a musical event cleanly for semantic diff output (division-independent).
   */
  function describeEvent(ev, divisions, isEs = true) {
    const durFrac = eventDurationWhole(ev, divisions).toString();
    const label = ev.type === 'rest' ? (isEs ? 'Silencio' : 'Rest') : (ev.pitch || (isEs ? 'Nota' : 'Note'));
    const flags = [];
    if (ev.isChord) flags.push('chord');
    if (ev.isGrace) flags.push('grace');
    if (ev.tieStart) flags.push('tie-start');
    if (ev.tieStop) flags.push('tie-stop');
    if (ev.slurStart) flags.push('slur-start');
    if (ev.slurStop) flags.push('slur-stop');
    const suffix = flags.length ? ` [${flags.join(', ')}]` : '';
    return `${label} (${durFrac})${suffix}`;
  }

  /**
   * Semantic Score Diff: compares two scores by musical structure, normalized rational
   * durations, written pitches, time signatures, voices, and ties/slurs.
   */
  function diffScores(beforeScore, afterScore, lang = 'es') {
    const isEs = lang === 'es';
    const diffs = [];
    if (!beforeScore || !afterScore) return diffs;

    const parts1 = beforeScore.parts || [];
    const parts2 = afterScore.parts || [];
    const matchedPart2Ids = new Set();

    parts1.forEach((p1, pIdx) => {
      const p2 = parts2.find(p => p.id === p1.id) || parts2[pIdx];
      const pLabel = p1.name || p1.id;

      if (!p2) {
        diffs.push({
          action: 'REMOVED',
          location: pLabel,
          details: isEs ? `Parte eliminada (${(p1.measures || []).length} compases).` : `Part removed (${(p1.measures || []).length} measures).`
        });
        return;
      }
      matchedPart2Ids.add(p2.id);

      const m1Map = new Map((p1.measures || []).map(m => [m.number, m]));
      const m2Map = new Map((p2.measures || []).map(m => [m.number, m]));
      const allMeasureNums = Array.from(new Set([...m1Map.keys(), ...m2Map.keys()])).sort((a, b) => a - b);

      allMeasureNums.forEach(mNum => {
        const m1 = m1Map.get(mNum);
        const m2 = m2Map.get(mNum);

        if (m1 && !m2) {
          diffs.push({
            action: 'REMOVED',
            location: `${pLabel}, M${mNum}`,
            details: isEs ? `Compás ${mNum} eliminado.` : `Measure ${mNum} removed.`
          });
          return;
        }
        if (!m1 && m2) {
          diffs.push({
            action: 'ADDED',
            location: `${pLabel}, M${mNum}`,
            details: isEs ? `Compás ${mNum} agregado.` : `Measure ${mNum} added.`
          });
          return;
        }

        // Compare declared time signature when both specify one
        const ts1 = m1.timeSignature ? `${m1.timeSignature.beats}/${m1.timeSignature.beatType}` : null;
        const ts2 = m2.timeSignature ? `${m2.timeSignature.beats}/${m2.timeSignature.beatType}` : null;
        if (ts1 !== ts2 && (ts1 || ts2)) {
          diffs.push({
            action: 'CHANGED',
            location: `${pLabel}, M${mNum}`,
            details: isEs ? `Indicación de compás modificada: ${ts1 || 'heredada'} -> ${ts2 || 'heredada'}.` : `Time signature changed: ${ts1 || 'inherited'} -> ${ts2 || 'inherited'}.`
          });
        }

        const v1Obj = m1.voices || {};
        const v2Obj = m2.voices || {};
        const voiceIds = Array.from(new Set([...Object.keys(v1Obj), ...Object.keys(v2Obj)])).sort(
          (a, b) => Number(a) - Number(b)
        );

        const div1 = m1.divisions || 1;
        const div2 = m2.divisions || 1;

        voiceIds.forEach(vId => {
          const ev1 = (v1Obj[vId] && v1Obj[vId].events) || [];
          const ev2 = (v2Obj[vId] && v2Obj[vId].events) || [];

          if (ev1.length > 0 && ev2.length === 0) {
            diffs.push({
              action: 'REMOVED',
              location: `${pLabel}, M${mNum}, V${vId}`,
              details: isEs ? `Voz ${vId} eliminada (${ev1.length} evento(s)).` : `Voice ${vId} removed (${ev1.length} event(s)).`
            });
            return;
          }
          if (ev1.length === 0 && ev2.length > 0) {
            diffs.push({
              action: 'ADDED',
              location: `${pLabel}, M${mNum}, V${vId}`,
              details: isEs ? `Voz ${vId} agregada (${ev2.length} evento(s)).` : `Voice ${vId} added (${ev2.length} event(s)).`
            });
            return;
          }

          const maxLen = Math.max(ev1.length, ev2.length);
          for (let i = 0; i < maxLen; i++) {
            const n1 = ev1[i];
            const n2 = ev2[i];

            if (n1 && !n2) {
              diffs.push({
                action: 'REMOVED',
                location: isEs ? `${pLabel}, C${mNum}, V${vId}, Evento ${i + 1}` : `${pLabel}, M${mNum}, V${vId}, Event ${i + 1}`,
                details: isEs ? `Eliminado: ${describeEvent(n1, div1, true)}.` : `Removed ${describeEvent(n1, div1, false)}.`
              });
            } else if (!n1 && n2) {
              diffs.push({
                action: 'ADDED',
                location: isEs ? `${pLabel}, C${mNum}, V${vId}, Evento ${i + 1}` : `${pLabel}, M${mNum}, V${vId}, Event ${i + 1}`,
                details: isEs ? `Agregado: ${describeEvent(n2, div2, true)}.` : `Added ${describeEvent(n2, div2, false)}.`
              });
            } else if (n1 && n2) {
              const d1 = eventDurationWhole(n1, div1);
              const d2 = eventDurationWhole(n2, div2);
              const changed =
                n1.type !== n2.type ||
                n1.pitch !== n2.pitch ||
                !d1.equals(d2) ||
                Boolean(n1.isChord) !== Boolean(n2.isChord) ||
                Boolean(n1.tieStart) !== Boolean(n2.tieStart) ||
                Boolean(n1.tieStop) !== Boolean(n2.tieStop) ||
                Boolean(n1.slurStart) !== Boolean(n2.slurStart) ||
                Boolean(n1.slurStop) !== Boolean(n2.slurStop);

              if (changed) {
                diffs.push({
                  action: 'CHANGED',
                  location: isEs ? `${pLabel}, C${mNum}, V${vId}, Evento ${i + 1}` : `${pLabel}, M${mNum}, V${vId}, Event ${i + 1}`,
                  details: `${describeEvent(n1, div1, isEs)} -> ${describeEvent(n2, div2, isEs)}`
                });
              }
            }
          }
        });
      });
    });

    parts2.forEach(p2 => {
      if (!matchedPart2Ids.has(p2.id)) {
        diffs.push({
          action: 'ADDED',
          location: p2.name || p2.id,
          details: isEs ? `Parte agregada (${(p2.measures || []).length} compases).` : `Part added (${(p2.measures || []).length} measures).`
        });
      }
    });

    return diffs;
  }

  /**
   * Client-side MusicXML (score-partwise) DOM parser.
   */
  function parseMusicXml(xmlString) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, 'text/xml');

    const parseErr = doc.querySelector('parsererror');
    if (parseErr) {
      throw new Error('Malformed XML document: ' + parseErr.textContent.trim().slice(0, 140));
    }

    if (doc.documentElement && doc.documentElement.tagName === 'score-timewise') {
      throw new Error('score-timewise MusicXML is not supported in the browser parser; convert to score-partwise first.');
    }

    const partElements = doc.querySelectorAll('part');
    if (partElements.length === 0) {
      throw new Error('No <part> elements found in this XML document.');
    }

    const workTitle =
      doc.querySelector('work > work-title')?.textContent?.trim() ||
      doc.querySelector('movement-title')?.textContent?.trim() ||
      'Untitled Score';
    const composer =
      doc.querySelector('identification > creator[type="composer"]')?.textContent?.trim() ||
      'Unknown';

    const parts = [];

    partElements.forEach((pEl, idx) => {
      const pId = pEl.getAttribute('id') || `P${idx + 1}`;
      const scorePart = Array.from(doc.querySelectorAll('part-list > score-part')).find(
        sp => sp.getAttribute('id') === pId
      );
      const pName = scorePart?.querySelector('part-name')?.textContent?.trim() || pId;

      const measures = [];
      const mElements = pEl.querySelectorAll('measure');

      let currentDivisions = 1;
      let currentTimeSig = { beats: 4, beatType: 4 };
      let currentClef = { sign: 'G', line: 2 };

      mElements.forEach((mEl, mIdx) => {
        const rawNum = mEl.getAttribute('number');
        const mNum = rawNum !== null && !Number.isNaN(parseInt(rawNum, 10)) ? parseInt(rawNum, 10) : mIdx + 1;

        const divEl = mEl.querySelector('attributes > divisions');
        if (divEl) {
          const parsedDiv = parseInt(divEl.textContent, 10);
          if (!Number.isNaN(parsedDiv) && parsedDiv > 0) currentDivisions = parsedDiv;
        }

        const timeEl = mEl.querySelector('attributes > time');
        if (timeEl) {
          const beats = parseInt(timeEl.querySelector('beats')?.textContent || '4', 10);
          const beatType = parseInt(timeEl.querySelector('beat-type')?.textContent || '4', 10);
          if (!Number.isNaN(beats) && !Number.isNaN(beatType) && beatType > 0) {
            currentTimeSig = { beats, beatType };
          }
        }

        const clefEl = mEl.querySelector('attributes > clef');
        if (clefEl) {
          const sign = clefEl.querySelector('sign')?.textContent?.trim() || 'G';
          const line = parseInt(clefEl.querySelector('line')?.textContent || (sign === 'F' ? '4' : '2'), 10);
          currentClef = { sign, line: Number.isNaN(line) ? 2 : line };
        }

        const isPickup = mEl.getAttribute('implicit') === 'yes' || mNum === 0;
        const voices = {};
        const noteEls = mEl.querySelectorAll('note');

        noteEls.forEach(nEl => {
          const isRest = nEl.querySelector('rest') !== null;
          const isChord = nEl.querySelector('chord') !== null;
          const isGrace = nEl.querySelector('grace') !== null;
          const voiceId = nEl.querySelector('voice')?.textContent?.trim() || '1';
          const durText = nEl.querySelector('duration')?.textContent;
          const dur = isGrace ? 0 : parseInt(durText || '0', 10);
          const noteType = nEl.querySelector('type')?.textContent?.trim() || null;
          const dots = nEl.querySelectorAll('dot').length;

          let pitch = null;
          if (!isRest) {
            const step = nEl.querySelector('pitch > step')?.textContent?.trim() || 'C';
            const alter = parseInt(nEl.querySelector('pitch > alter')?.textContent || '0', 10);
            const oct = nEl.querySelector('pitch > octave')?.textContent?.trim() || '4';
            let acc = '';
            if (alter === 1) acc = '#';
            else if (alter === -1) acc = 'b';
            else if (alter === 2) acc = 'x';
            else if (alter === -2) acc = 'bb';
            pitch = `${step}${acc}${oct}`;
          }

          const tieStart = nEl.querySelector('tie[type="start"], notations tied[type="start"]') !== null;
          const tieStop = nEl.querySelector('tie[type="stop"], notations tied[type="stop"]') !== null;

          const slurStartEl = nEl.querySelector('notations slur[type="start"]');
          const slurStopEl = nEl.querySelector('notations slur[type="stop"]');
          const slurStart = slurStartEl !== null;
          const slurStop = slurStopEl !== null;
          const slurNumber =
            (slurStartEl && slurStartEl.getAttribute('number')) ||
            (slurStopEl && slurStopEl.getAttribute('number')) ||
            '1';

          const timeModEl = nEl.querySelector('time-modification');
          const actualNotes = timeModEl
            ? parseInt(timeModEl.querySelector('actual-notes')?.textContent || '3', 10)
            : null;
          const normalNotes = timeModEl
            ? parseInt(timeModEl.querySelector('normal-notes')?.textContent || '2', 10)
            : null;
          const tupletStart = nEl.querySelector('notations tuplet[type="start"]') !== null;
          const tupletStop = nEl.querySelector('notations tuplet[type="stop"]') !== null;

          if (!voices[voiceId]) voices[voiceId] = { events: [] };

          voices[voiceId].events.push({
            type: isRest ? 'rest' : 'note',
            pitch,
            duration: Number.isNaN(dur) ? 0 : dur,
            noteType,
            dots,
            isChord,
            isGrace,
            tieStart,
            tieStop,
            slurStart,
            slurStop,
            slurNumber,
            tupletStart,
            tupletStop,
            actualNotes,
            normalNotes,
            measureNum: mNum
          });
        });

        measures.push({
          number: mNum,
          divisions: currentDivisions,
          timeSignature: { ...currentTimeSig },
          clef: { ...currentClef },
          isPickup,
          voices
        });
      });

      parts.push({
        id: pId,
        name: pName,
        clef: measures[0]?.clef || { sign: 'G', line: 2 },
        measures
      });
    });

    return {
      workTitle,
      composer,
      parts
    };
  }

  return {
    Fraction,
    RULES,
    lintScore,
    diffScores,
    parseMusicXml,
    eventDurationWhole
  };
});
