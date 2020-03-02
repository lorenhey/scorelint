/**
 * ScoreLint Proof-Sheet Staff Renderer v0.8.2
 * Draws 5-line notation staves using classic light/dark black-and-white palette.
 * Dedicated to the Public Domain under CC0 1.0 Universal:
 * https://creativecommons.org/publicdomain/zero/1.0/
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SLPlotter = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DIATONIC = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };

  let PALETTE = {
    paper: '#ffffff',
    staffLine: '#555555',
    barline: '#111111',
    inkV1: '#111111',
    inkV2: '#00478f',
    inkV3: '#4a4a4a',
    mutedText: '#5e5e5e',
    partLabel: '#111111',
    errorStroke: '#b81414',
    errorFill: 'rgba(184, 20, 20, 0.06)',
    warnStroke: '#c45100',
    warnFill: 'rgba(196, 81, 0, 0.07)',
    overflowRule: 'rgba(184, 20, 20, 0.6)'
  };

  function syncPaletteFromCss() {
    if (typeof window === 'undefined' || !window.getComputedStyle) return;
    const cs = window.getComputedStyle(document.documentElement);
    const read = (name, fallback) => {
      const v = cs.getPropertyValue(name);
      return v && v.trim() ? v.trim() : fallback;
    };
    PALETTE = {
      paper: read('--canvas-bg', '#ffffff'),
      staffLine: read('--canvas-staff', '#555555'),
      barline: read('--canvas-barline', '#111111'),
      inkV1: read('--canvas-v1', '#111111'),
      inkV2: read('--canvas-v2', '#00478f'),
      inkV3: read('--canvas-v3', '#4a4a4a'),
      mutedText: read('--canvas-muted', '#5e5e5e'),
      partLabel: read('--ink', '#111111'),
      errorStroke: read('--mark-error', '#b81414'),
      errorFill: read('--canvas-error-fill', 'rgba(184, 20, 20, 0.06)'),
      warnStroke: read('--mark-warn', '#c45100'),
      warnFill: read('--canvas-warn-fill', 'rgba(196, 81, 0, 0.07)'),
      overflowRule: read('--canvas-overflow', 'rgba(184, 20, 20, 0.6)')
    };
  }

  function parsePitchParts(pitchStr) {
    if (!pitchStr || typeof pitchStr !== 'string') return null;
    const m = pitchStr.match(/^([A-G])(#|b|x|bb)?(-?\d+)$/);
    if (!m) return null;
    return {
      step: m[1],
      acc: m[2] || '',
      octave: parseInt(m[3], 10)
    };
  }

  function formatPitchDisplay(pitchStr) {
    if (!pitchStr) return '';
    return pitchStr
      .replace('bb', '\u266d\u266d')
      .replace('#', '\u266f')
      .replace('b', '\u266d')
      .replace('x', '\u266f\u266f');
  }

  function clefBottomDiatonic(clef) {
    const sign = (clef && clef.sign) || 'G';
    if (sign === 'F') return 2 * 7 + DIATONIC.G; // G2 on bottom line
    if (sign === 'C') return 3 * 7 + DIATONIC.F; // F3 on bottom line (alto clef)
    return 4 * 7 + DIATONIC.E;                   // E4 on bottom line (treble clef)
  }

  function drawBassClef(ctx, x, staffTop, lineSpacing) {
    const fLineY = staffTop + lineSpacing; // 4th line from bottom = 2nd line from top
    ctx.save();
    ctx.fillStyle = PALETTE.inkV1;
    ctx.strokeStyle = PALETTE.inkV1;
    ctx.lineWidth = 2.2;

    // Starting dot on F line
    ctx.beginPath();
    ctx.arc(x + 4, fLineY, 3, 0, Math.PI * 2);
    ctx.fill();

    // Sweeping curve
    ctx.beginPath();
    ctx.moveTo(x + 4, fLineY);
    ctx.bezierCurveTo(x + 2, staffTop - 2, x + 17, staffTop - 1, x + 16, fLineY + 5);
    ctx.bezierCurveTo(x + 15, fLineY + 13, x + 7, staffTop + 3.6 * lineSpacing, x + 1, staffTop + 4 * lineSpacing);
    ctx.stroke();

    // Two dots straddling F line
    ctx.beginPath();
    ctx.arc(x + 21, fLineY - lineSpacing * 0.45, 1.6, 0, Math.PI * 2);
    ctx.arc(x + 21, fLineY + lineSpacing * 0.45, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawTrebleClef(ctx, x, staffTop, lineSpacing) {
    ctx.save();
    ctx.fillStyle = PALETTE.inkV1;
    ctx.font = '38px "Segoe UI Symbol", "Apple Symbols", "Cambria Math", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('\uD834\uDD1E', x, staffTop + 4 * lineSpacing + 4);
    ctx.restore();
  }

  function drawAltoClef(ctx, x, staffTop, lineSpacing) {
    const midY = staffTop + 2 * lineSpacing;
    ctx.save();
    ctx.strokeStyle = PALETTE.inkV1;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 2, staffTop);
    ctx.lineTo(x + 2, staffTop + 4 * lineSpacing);
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 7, staffTop);
    ctx.lineTo(x + 7, staffTop + 4 * lineSpacing);
    ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 8, midY);
    ctx.quadraticCurveTo(x + 18, staffTop, x + 18, midY - 4);
    ctx.moveTo(x + 8, midY);
    ctx.quadraticCurveTo(x + 18, staffTop + 4 * lineSpacing, x + 18, midY + 4);
    ctx.stroke();
    ctx.restore();
  }

  function drawRestSymbol(ctx, x, staffTop, lineSpacing, wholeDurFloat, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    if (wholeDurFloat >= 0.95) {
      // Whole rest: rectangle hanging from 4th line (2nd from top)
      ctx.fillRect(x - 5, staffTop + lineSpacing, 10, 4);
    } else if (wholeDurFloat >= 0.45) {
      // Half rest: rectangle sitting on 3rd line
      ctx.fillRect(x - 5, staffTop + 2 * lineSpacing - 4, 10, 4);
    } else if (wholeDurFloat >= 0.2) {
      // Quarter rest: clean geometric zigzag
      const cy = staffTop + 2 * lineSpacing;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(x - 2, cy - 9);
      ctx.lineTo(x + 3, cy - 3);
      ctx.lineTo(x - 3, cy + 2);
      ctx.lineTo(x + 3, cy + 7);
      ctx.quadraticCurveTo(x - 2, cy + 8, x - 2, cy + 12);
      ctx.stroke();
    } else {
      // Eighth / shorter rest
      const cy = staffTop + 2 * lineSpacing;
      ctx.beginPath();
      ctx.arc(x - 2, cy - 3, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x - 1, cy - 2);
      ctx.quadraticCurveTo(x + 3, cy - 1, x + 4, cy - 5);
      ctx.lineTo(x - 2, cy + 10);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawScoreProofSheet(canvas, score, lintResult, lang = 'es') {
    const isEs = lang === 'es';
    if (!canvas || !score || !Array.isArray(score.parts) || score.parts.length === 0) return;

    syncPaletteFromCss();

    const parts = score.parts;
    const totalParts = parts.length;
    const maxMeasures = Math.max(...parts.map(p => (p.measures ? p.measures.length : 0)), 1);

    const container = canvas.parentElement;
    const availableW = container ? Math.max(container.clientWidth - 2, 620) : 840;

    // Measure actual part label widths so long instrument names are never clipped
    const measureCtx = canvas.getContext('2d');
    measureCtx.font = 'bold 13px Georgia, "Palatino Linotype", serif';
    const partLabels = parts.map(part => {
      const raw = (part.name || part.id || '').trim();
      return raw.length > 18 ? raw.slice(0, 17) + '\u2026' : raw;
    });
    const maxLabelW = Math.max(...partLabels.map(lbl => measureCtx.measureText(lbl).width), 60);

    const padL = Math.max(134, Math.ceil(maxLabelW) + 52);
    const padR = 24;
    const padT = 26;
    const padB = 22;
    const minMeasureW = 155;
    const width = Math.max(availableW, padL + padR + maxMeasures * minMeasureW);
    const partBandH = 148;
    const height = padT + padB + totalParts * partBandH;

    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    // Paper background
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(0, 0, width, height);

    const plotW = width - padL - padR;
    const measureW = plotW / maxMeasures;
    const lineSpacing = 8;

    // Map findings by (partId, measureNum)
    const findings = (lintResult && lintResult.findings) || [];
    const measureIssues = new Map(); // key -> { hasError, hasWarn, rules: [] }
    const mismatchMeasures = new Set();

    findings.forEach(f => {
      if (f.measureNum != null) {
        const key = `${f.partId}_${f.measureNum}`;
        if (!measureIssues.has(key)) {
          measureIssues.set(key, { hasError: false, hasWarn: false, rules: [] });
        }
        const entry = measureIssues.get(key);
        if (f.severity === 'ERROR') entry.hasError = true;
        else entry.hasWarn = true;
        entry.rules.push(f.ruleId);
        if (f.ruleId === 'ties.pitch-mismatch') {
          mismatchMeasures.add(key);
        }
      }
    });

    // System left bracket connecting multiple parts
    if (totalParts > 1) {
      const firstStaffTop = padT + partBandH / 2 - 2 * lineSpacing;
      const lastStaffBottom = padT + (totalParts - 1) * partBandH + partBandH / 2 + 2 * lineSpacing;
      ctx.strokeStyle = PALETTE.barline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padL - 36, firstStaffTop);
      ctx.lineTo(padL - 36, lastStaffBottom);
      ctx.stroke();
    }

    parts.forEach((part, pIdx) => {
      const bandTop = padT + pIdx * partBandH;
      const midY = bandTop + partBandH / 2;
      const staffTop = midY - 2 * lineSpacing;
      const staffBottom = staffTop + 4 * lineSpacing;
      const partClef = part.clef || (part.measures && part.measures[0] && part.measures[0].clef) || { sign: 'G', line: 2 };
      const bottomRef = clefBottomDiatonic(partClef);

      // Part name on left margin
      ctx.fillStyle = PALETTE.partLabel;
      ctx.font = 'bold 13px Georgia, "Palatino Linotype", serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(partLabels[pIdx], padL - 44, midY);

      // 5 staff lines
      ctx.strokeStyle = PALETTE.staffLine;
      ctx.lineWidth = 1;
      for (let l = 0; l < 5; l++) {
        const sy = Math.round(staffTop + l * lineSpacing) + 0.5;
        ctx.beginPath();
        ctx.moveTo(padL - 36, sy);
        ctx.lineTo(padL + plotW, sy);
        ctx.stroke();
      }

      // Opening barline
      ctx.strokeStyle = PALETTE.barline;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(padL - 36, staffTop);
      ctx.lineTo(padL - 36, staffBottom);
      ctx.stroke();

      // Clef
      if (partClef.sign === 'F') {
        drawBassClef(ctx, padL - 31, staffTop, lineSpacing);
      } else if (partClef.sign === 'C') {
        drawAltoClef(ctx, padL - 31, staffTop, lineSpacing);
      } else {
        drawTrebleClef(ctx, padL - 32, staffTop, lineSpacing);
      }

      // Track tie and slur anchors across measures for curved engraving
      const openTies = {};   // voiceId -> Array<{ x, y, pitch, measureNum }>
      const tieArcs = [];    // { x1, y1, x2, y2, mismatch, unmatched }
      const openSlurs = {};  // slurNumber -> { x, y, measureNum }
      const slurArcs = [];   // { x1, y1, x2, y2, unmatched }

      let prevTsKey = null;

      (part.measures || []).forEach((measure, mIdx) => {
        const mx = padL + mIdx * measureW;
        const issue = measureIssues.get(`${part.id}_${measure.number}`);
        const hasError = issue && issue.hasError;
        const hasWarn = issue && !hasError && issue.hasWarn;

        // Subtle proofreading tint and top rule for flagged measures
        if (hasError || hasWarn) {
          ctx.fillStyle = hasError ? PALETTE.errorFill : PALETTE.warnFill;
          ctx.fillRect(mx + 1, bandTop + 8, measureW - 2, partBandH - 16);

          ctx.strokeStyle = hasError ? PALETTE.errorStroke : PALETTE.warnStroke;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(mx + 1, bandTop + 8);
          ctx.lineTo(mx + measureW - 1, bandTop + 8);
          ctx.stroke();
        }

        // Measure number (top-left of measure, classical engraving style)
        ctx.fillStyle = PALETTE.mutedText;
        ctx.font = 'italic 11px Georgia, serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(String(measure.number), mx + 5, bandTop + 21);

        // Flag label (top-right of measure)
        if (hasError || hasWarn) {
          ctx.fillStyle = hasError ? PALETTE.errorStroke : PALETTE.warnStroke;
          ctx.font = 'bold 10px Consolas, "Liberation Mono", monospace';
          ctx.textAlign = 'right';
          ctx.fillText(hasError ? 'ERROR' : (isEs ? 'AVISO' : 'WARNING'), mx + measureW - 6, bandTop + 21);
        }

        // Barline (final double bar on last measure)
        const isLast = mIdx === part.measures.length - 1;
        ctx.strokeStyle = PALETTE.barline;
        if (isLast) {
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(mx + measureW - 5, staffTop);
          ctx.lineTo(mx + measureW - 5, staffBottom);
          ctx.stroke();
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(mx + measureW - 1, staffTop);
          ctx.lineTo(mx + measureW - 1, staffBottom);
          ctx.stroke();
        } else {
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(mx + measureW, staffTop);
          ctx.lineTo(mx + measureW, staffBottom);
          ctx.stroke();
        }

        // Time signature on first measure or when meter changes
        const ts = measure.timeSignature || { beats: 4, beatType: 4 };
        const tsKey = `${ts.beats}/${ts.beatType}`;
        let contentInsetL = 26;
        if (mIdx === 0 || tsKey !== prevTsKey) {
          ctx.fillStyle = PALETTE.inkV1;
          ctx.font = 'bold 15px Georgia, "Palatino Linotype", serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(ts.beats), mx + 14, staffTop + lineSpacing);
          ctx.fillText(String(ts.beatType), mx + 14, staffTop + 3 * lineSpacing);
          contentInsetL = 46;
          prevTsKey = tsKey;
        }

        const voices = Object.entries(measure.voices || {});
        const totalEvents = voices.reduce((acc, [, v]) => acc + ((v && v.events) ? v.events.length : 0), 0);

        if (totalEvents === 0) {
          ctx.fillStyle = PALETTE.warnStroke;
          ctx.font = 'italic 11px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(isEs ? '(compás vacío)' : '(empty measure)', mx + measureW / 2, midY);
          return;
        }

        const divisions = measure.divisions || 1;
        const expectedMeasureDivs = (ts.beats * 4 / ts.beatType) * divisions;

        // Compute max divisions used in any voice so overflowing voices remain legible inside measure
        let maxVoiceDivs = expectedMeasureDivs;
        voices.forEach(([, voice]) => {
          let sum = 0;
          ((voice && voice.events) || []).forEach(ev => {
            if (!ev.isChord && !ev.isGrace) sum += ev.duration || 0;
          });
          if (sum > maxVoiceDivs) maxVoiceDivs = sum;
        });

        const usableW = Math.max(measureW - contentInsetL - 18, 40);

        // If a voice overflows expected duration, draw a thin vertical carmine marker at expected boundary
        if (maxVoiceDivs > expectedMeasureDivs) {
          const boundX = mx + contentInsetL + (expectedMeasureDivs / maxVoiceDivs) * usableW;
          ctx.save();
          ctx.strokeStyle = PALETTE.overflowRule;
          ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(boundX, staffTop - 10);
          ctx.lineTo(boundX, staffBottom + 10);
          ctx.stroke();
          ctx.restore();
        }

        const hasMultipleVoices = voices.length > 1;

        voices.forEach(([voiceId, voice]) => {
          if (!openTies[voiceId]) openTies[voiceId] = [];

          const isV2 = String(voiceId) === '2';
          const ink = isV2 ? PALETTE.inkV2 : (String(voiceId) === '1' ? PALETTE.inkV1 : PALETTE.inkV3);

          let currentDiv = 0;
          let lastNoteX = mx + contentInsetL;
          const events = (voice && voice.events) || [];

          events.forEach(ev => {
            const evX = ev.isChord
              ? lastNoteX
              : mx + contentInsetL + (currentDiv / maxVoiceDivs) * usableW;

            if (!ev.isChord) lastNoteX = evX;

            const wholeDurFloat = ev.isGrace ? 0.125 : (ev.duration || 0) / (divisions * 4);

            if (ev.type === 'note') {
              const p = parsePitchParts(ev.pitch);
              const diatonicIdx = p ? (p.octave * 7 + DIATONIC[p.step]) : bottomRef + 2;
              const stepsFromBottom = diatonicIdx - bottomRef;
              const noteY = staffBottom - stepsFromBottom * (lineSpacing / 2);

              // Ledger lines
              ctx.strokeStyle = PALETTE.staffLine;
              ctx.lineWidth = 1;
              if (stepsFromBottom <= -2) {
                for (let s = -2; s >= stepsFromBottom; s -= 2) {
                  const ly = Math.round(staffBottom - s * (lineSpacing / 2)) + 0.5;
                  ctx.beginPath();
                  ctx.moveTo(evX - 9, ly);
                  ctx.lineTo(evX + 9, ly);
                  ctx.stroke();
                }
              } else if (stepsFromBottom >= 10) {
                for (let s = 10; s <= stepsFromBottom; s += 2) {
                  const ly = Math.round(staffBottom - s * (lineSpacing / 2)) + 0.5;
                  ctx.beginPath();
                  ctx.moveTo(evX - 9, ly);
                  ctx.lineTo(evX + 9, ly);
                  ctx.stroke();
                }
              }

              // Notehead (hollow for whole/half, filled for quarter and shorter)
              const isWhole = wholeDurFloat >= 0.95;
              const isHollow = wholeDurFloat >= 0.45;
              const rx = ev.isGrace ? 3.5 : (isWhole ? 6 : 5.2);
              const ry = ev.isGrace ? 2.6 : 3.8;

              ctx.save();
              ctx.fillStyle = ink;
              ctx.strokeStyle = ink;
              ctx.lineWidth = 1.5;

              ctx.beginPath();
              ctx.ellipse(evX, noteY, rx, ry, isWhole ? 0 : -0.3, 0, Math.PI * 2);
              if (isHollow) {
                ctx.fillStyle = PALETTE.paper;
                ctx.fill();
                ctx.stroke();
              } else {
                ctx.fill();
              }

              // Dotted note dot
              const hasDot = (ev.dots && ev.dots > 0) ||
                Math.abs(wholeDurFloat - 0.75) < 0.001 ||
                Math.abs(wholeDurFloat - 0.375) < 0.001 ||
                Math.abs(wholeDurFloat - 0.1875) < 0.001;
              if (hasDot) {
                const dotY = (stepsFromBottom % 2 === 0) ? noteY - 2 : noteY;
                ctx.fillStyle = ink;
                ctx.beginPath();
                ctx.arc(evX + rx + 4, dotY, 1.7, 0, Math.PI * 2);
                ctx.fill();
              }

              // Stem (all notes shorter than whole)
              if (!isWhole && !ev.isChord) {
                const stemDown = hasMultipleVoices ? isV2 : (stepsFromBottom >= 4);
                const stemLen = ev.isGrace ? 16 : 24;
                const stemX = stemDown ? evX - rx + 0.8 : evX + rx - 0.8;
                const stemEndY = stemDown ? noteY + stemLen : noteY - stemLen;

                ctx.lineWidth = 1.3;
                ctx.beginPath();
                ctx.moveTo(stemX, noteY);
                ctx.lineTo(stemX, stemEndY);
                ctx.stroke();

                // Flag for eighth notes and shorter
                if (wholeDurFloat <= 0.14) {
                  ctx.lineWidth = 1.5;
                  ctx.beginPath();
                  ctx.moveTo(stemX, stemEndY);
                  if (stemDown) {
                    ctx.quadraticCurveTo(stemX + 8, stemEndY - 4, stemX + 5, stemEndY - 12);
                  } else {
                    ctx.quadraticCurveTo(stemX + 8, stemEndY + 4, stemX + 5, stemEndY + 12);
                  }
                  ctx.stroke();
                }
              }

              // Accidental glyph
              if (p && p.acc) {
                let accChar = '';
                if (p.acc === '#') accChar = '\u266f';
                else if (p.acc === 'b') accChar = '\u266d';
                else if (p.acc === 'x') accChar = '\u266f\u266f';
                else if (p.acc === 'bb') accChar = '\u266d\u266d';

                ctx.fillStyle = ink;
                ctx.font = 'bold 12px Georgia, serif';
                ctx.textAlign = 'right';
                ctx.textBaseline = 'middle';
                ctx.fillText(accChar, evX - rx - 3, noteY + 0.5);
              }

              // Tuplet bracket cue if opening a tuplet
              if (ev.tupletStart) {
                ctx.fillStyle = PALETTE.errorStroke;
                ctx.font = 'italic bold 11px Georgia, serif';
                ctx.textAlign = 'center';
                ctx.fillText(String(ev.actualNotes || 3), evX + 14, staffTop - 7);
              }

              // Pitch readout label cleanly separated from stems
              ctx.fillStyle = isV2 ? PALETTE.inkV2 : PALETTE.mutedText;
              ctx.font = '10px Consolas, "Liberation Mono", monospace';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'alphabetic';
              const labelY = (hasMultipleVoices && !isV2)
                ? Math.min(staffTop - 22, noteY - 28)
                : Math.max(staffBottom + 26, noteY + 22);
              ctx.fillText(formatPitchDisplay(ev.pitch), evX, labelY);

              ctx.restore();

              // Record tie stops and starts
              if (ev.tieStop) {
                const queue = openTies[voiceId];
                if (queue.length > 0) {
                  let idxMatch = queue.findIndex(t => t.pitch === ev.pitch);
                  const mismatch = idxMatch === -1;
                  if (mismatch) idxMatch = 0;
                  const startAnchor = queue.splice(idxMatch, 1)[0];
                  tieArcs.push({
                    x1: startAnchor.x,
                    y1: startAnchor.y,
                    x2: evX,
                    y2: noteY,
                    mismatch,
                    unmatched: false
                  });
                }
              }
              if (ev.tieStart) {
                openTies[voiceId].push({ x: evX, y: noteY, pitch: ev.pitch, measureNum: measure.number });
              }

              // Record slur stops and starts
              const sNum = String(ev.slurNumber || '1');
              if (ev.slurStop && openSlurs[sNum]) {
                const startSlur = openSlurs[sNum];
                delete openSlurs[sNum];
                slurArcs.push({
                  x1: startSlur.x,
                  y1: startSlur.y,
                  x2: evX,
                  y2: noteY,
                  unmatched: false
                });
              }
              if (ev.slurStart) {
                openSlurs[sNum] = { x: evX, y: noteY, measureNum: measure.number };
              }
            } else {
              drawRestSymbol(ctx, evX, staffTop, lineSpacing, wholeDurFloat, ink);
            }

            if (!ev.isChord && !ev.isGrace) {
              currentDiv += ev.duration || 0;
            }
          });
        });
      });

      // Any still-open ties or slurs at end of part are drawn dashed in carmine
      Object.values(openTies).forEach(queue => {
        queue.forEach(anchor => {
          tieArcs.push({
            x1: anchor.x,
            y1: anchor.y,
            x2: Math.min(anchor.x + 56, padL + plotW - 6),
            y2: anchor.y,
            mismatch: false,
            unmatched: true
          });
        });
      });

      Object.values(openSlurs).forEach(anchor => {
        slurArcs.push({
          x1: anchor.x,
          y1: anchor.y,
          x2: padL + plotW - 6,
          y2: anchor.y - 6,
          unmatched: true
        });
      });

      // Draw Tie arcs
      tieArcs.forEach(arc => {
        ctx.save();
        ctx.strokeStyle = arc.unmatched
          ? PALETTE.errorStroke
          : (arc.mismatch ? PALETTE.warnStroke : PALETTE.inkV1);
        ctx.lineWidth = arc.mismatch || arc.unmatched ? 1.8 : 1.4;
        if (arc.unmatched) ctx.setLineDash([4, 3]);

        const midX = (arc.x1 + arc.x2) / 2;
        const ctrlY = Math.max(arc.y1, arc.y2) + 15;
        ctx.beginPath();
        ctx.moveTo(arc.x1 + 5, arc.y1 + 4);
        ctx.quadraticCurveTo(midX, ctrlY, arc.x2 - 5, arc.y2 + 4);
        ctx.stroke();

        if (arc.mismatch) {
          ctx.fillStyle = PALETTE.warnStroke;
          ctx.font = 'bold 10px Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('!=', midX, ctrlY + 10);
        }
        ctx.restore();
      });

      // Draw Slur arcs (above staff)
      slurArcs.forEach(arc => {
        ctx.save();
        ctx.strokeStyle = arc.unmatched ? PALETTE.errorStroke : PALETTE.inkV2;
        ctx.lineWidth = 1.5;
        if (arc.unmatched) ctx.setLineDash([5, 4]);

        const midX = (arc.x1 + arc.x2) / 2;
        const slurLift = arc.unmatched ? 18 : 10;
        const startY = Math.min(arc.y1, staffTop) - slurLift;
        const endY = Math.min(arc.y2, staffTop) - slurLift;
        const ctrlY = Math.min(startY, endY) - (arc.unmatched ? 14 : 18);
        ctx.beginPath();
        ctx.moveTo(arc.x1, startY);
        ctx.quadraticCurveTo(midX, ctrlY, arc.x2, endY);
        ctx.stroke();
        ctx.restore();
      });
    });
  }

  return {
    drawScoreProofSheet
  };
});
