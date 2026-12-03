/**
 * ScoreLint Browser Application Controller v2.0.0
 * Connects score loading, rule evaluation, proof-sheet rendering, and semantic diff.
 * Dedicated to the Public Domain under CC0 1.0 Universal:
 * https://creativecommons.org/publicdomain/zero/1.0/
 */

(function () {
  'use strict';

  const THEME_STORAGE_KEY = 'scorelint-theme';
  const scoreStore = new Map();
  let currentScoreId = null;
  let currentLint = null;

  document.addEventListener('DOMContentLoaded', () => {
    initThemeSwitcher();
    initApp();
  });

  function getSavedThemeChoice() {
    try {
      const val = localStorage.getItem(THEME_STORAGE_KEY);
      if (val === 'light' || val === 'dark') return val;
    } catch (e) {}
    return 'system';
  }

  function applyThemeChoice(choice, persist) {
    const normalized = choice === 'light' || choice === 'dark' ? choice : 'system';
    if (normalized === 'system') {
      document.documentElement.removeAttribute('data-theme');
      if (persist) {
        try { localStorage.removeItem(THEME_STORAGE_KEY); } catch (e) {}
      }
    } else {
      document.documentElement.setAttribute('data-theme', normalized);
      if (persist) {
        try { localStorage.setItem(THEME_STORAGE_KEY, normalized); } catch (e) {}
      }
    }

    document.querySelectorAll('.theme-btn[data-theme-choice]').forEach(btn => {
      btn.setAttribute('aria-pressed', btn.dataset.themeChoice === normalized ? 'true' : 'false');
    });

    renderProofSheet();
  }

  function initThemeSwitcher() {
    applyThemeChoice(getSavedThemeChoice(), false);

    document.querySelectorAll('.theme-btn[data-theme-choice]').forEach(btn => {
      btn.addEventListener('click', () => {
        applyThemeChoice(btn.dataset.themeChoice, true);
      });
    });

    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onSchemeChange = () => {
        if (getSavedThemeChoice() === 'system') {
          renderProofSheet();
        }
      };
      if (mq.addEventListener) {
        mq.addEventListener('change', onSchemeChange);
      } else if (mq.addListener) {
        mq.addListener(onSchemeChange);
      }
    }
  }

  function initApp() {
    if (!window.SLCatalog || !window.SLEngine) return;

    // Seed store with built-in catalog scores
    const initialScores = window.SLCatalog.getAllScores();
    initialScores.forEach(s => scoreStore.set(s.id, s));

    populateScoreSelectors();

    const scoreSelect = document.getElementById('scoreSelect');
    if (scoreSelect) {
      scoreSelect.addEventListener('change', e => {
        setNotice('loadNotice', '', false);
        setNotice('actionNotice', '', false);
        selectMainScore(e.target.value);
      });
    }

    const diffBaseSelect = document.getElementById('diffBaseSelect');
    const diffCompareSelect = document.getElementById('diffCompareSelect');
    if (diffBaseSelect) diffBaseSelect.addEventListener('change', renderDiffTable);
    if (diffCompareSelect) diffCompareSelect.addEventListener('change', renderDiffTable);

    initFileUpload();
    initDiffFileUpload();

    const btnExportJson = document.getElementById('btnExportJson');
    if (btnExportJson) {
      btnExportJson.addEventListener('click', exportJsonReport);
    }

    const btnCopyReport = document.getElementById('btnCopyReport');
    if (btnCopyReport) {
      btnCopyReport.addEventListener('click', copyPlainTextReport);
    }

    populateRulesTable();

    // Load the two-part CLI-aligned demo by default
    selectMainScore('demo-scorelint-two-part');

    // Set a meaningful default diff pair (Beethoven Clean vs Beethoven Revised with divisions=4)
    if (diffBaseSelect && diffCompareSelect) {
      diffBaseSelect.value = 'benchmark-beethoven-ode-clean';
      diffCompareSelect.value = 'benchmark-beethoven-ode-revised';
      renderDiffTable();
    }

    window.addEventListener('resize', debounce(() => {
      renderProofSheet();
    }, 150));
  }

  function populateScoreSelectors() {
    const selectors = [
      document.getElementById('scoreSelect'),
      document.getElementById('diffBaseSelect'),
      document.getElementById('diffCompareSelect')
    ];

    selectors.forEach(sel => {
      if (!sel) return;
      const prevValue = sel.value;
      sel.innerHTML = '';
      scoreStore.forEach(score => {
        const opt = document.createElement('option');
        opt.value = score.id;
        opt.textContent = score.name || score.workTitle || score.id;
        sel.appendChild(opt);
      });
      if (prevValue && scoreStore.has(prevValue)) {
        sel.value = prevValue;
      }
    });
  }

  function selectMainScore(id) {
    if (!scoreStore.has(id)) return;
    currentScoreId = id;

    const scoreSelect = document.getElementById('scoreSelect');
    if (scoreSelect && scoreSelect.value !== id) {
      scoreSelect.value = id;
    }

    const score = scoreStore.get(id);
    currentLint = window.SLEngine.lintScore(score);

    updateMetadata(score, currentLint);
    renderFindingsTable(currentLint.findings);
    renderProofSheet();
  }

  function updateMetadata(score, lint) {
    const s = lint.summary;

    setText('scoreTitle', score.workTitle || score.name || 'Untitled Score');
    setText('scoreDesc', score.description || '');

    setText('metaWork', score.workTitle || score.name || 'Unknown');
    setText('metaComposer', score.composer || 'Unknown');
    setText(
      'metaParts',
      `${s.totalParts} (${(score.parts || []).map(p => p.name || p.id).join(', ')})`
    );
    setText('metaMeasures', String(s.totalMeasures));

    const summaryEl = document.getElementById('metaResult');
    const bannerEl = document.getElementById('lintStatusLine');

    let summaryText;
    let statusClass;
    if (s.totalProblems === 0) {
      summaryText = '0 problems (clean)';
      statusClass = 'status-clean';
    } else {
      const parts = [];
      if (s.errorsCount > 0) parts.push(`${s.errorsCount} ${s.errorsCount === 1 ? 'error' : 'errors'}`);
      if (s.warningsCount > 0) parts.push(`${s.warningsCount} ${s.warningsCount === 1 ? 'warning' : 'warnings'}`);
      summaryText = parts.join(', ');
      statusClass = s.errorsCount > 0 ? 'status-error' : 'status-warning';
    }

    if (summaryEl) {
      summaryEl.textContent = summaryText;
      summaryEl.className = statusClass;
    }

    if (bannerEl) {
      const partWord = s.totalParts === 1 ? 'part' : 'parts';
      const measureWord = s.totalMeasures === 1 ? 'measure' : 'measures';
      bannerEl.textContent =
        s.totalProblems === 0
          ? `Result: 0 problems across ${s.totalParts} ${partWord}, ${s.totalMeasures} ${measureWord}.`
          : `Result: ${summaryText} across ${s.totalParts} ${partWord}, ${s.totalMeasures} ${measureWord}.`;
      bannerEl.className = `lint-status-line ${statusClass}`;
    }
  }

  function renderProofSheet() {
    const canvas = document.getElementById('canvasStaves');
    const score = scoreStore.get(currentScoreId);
    if (canvas && score && window.SLPlotter) {
      window.SLPlotter.drawScoreProofSheet(canvas, score, currentLint);
    }
  }

  function renderFindingsTable(findings) {
    const container = document.getElementById('findingsContainer');
    if (!container) return;
    container.innerHTML = '';

    if (!findings || findings.length === 0) {
      const p = document.createElement('p');
      p.className = 'empty-note status-clean';
      p.textContent = 'No structural or notational inconsistencies detected under the active rule set.';
      container.appendChild(p);
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';

    const table = document.createElement('table');
    table.className = 'editorial-table';

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    ['Severity', 'Location', 'Rule', 'Diagnostic'].forEach(label => {
      const th = document.createElement('th');
      th.textContent = label;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    findings.forEach(f => {
      const tr = document.createElement('tr');

      const tdSev = document.createElement('td');
      tdSev.className = 'col-nowrap';
      const sevSpan = document.createElement('span');
      sevSpan.className = f.severity === 'ERROR' ? 'sev-error' : 'sev-warning';
      sevSpan.textContent = f.severity;
      tdSev.appendChild(sevSpan);

      const tdLoc = document.createElement('td');
      tdLoc.className = 'col-mono col-nowrap';
      tdLoc.textContent = f.location || 'Global';

      const tdRule = document.createElement('td');
      tdRule.className = 'col-mono col-nowrap';
      tdRule.textContent = f.ruleId;

      const tdMsg = document.createElement('td');
      tdMsg.textContent = f.message;

      tr.appendChild(tdSev);
      tr.appendChild(tdLoc);
      tr.appendChild(tdRule);
      tr.appendChild(tdMsg);
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    wrap.appendChild(table);
    container.appendChild(wrap);
  }

  function renderDiffTable() {
    const baseSel = document.getElementById('diffBaseSelect');
    const cmpSel = document.getElementById('diffCompareSelect');
    const container = document.getElementById('diffContainer');
    const summaryEl = document.getElementById('diffSummary');
    if (!baseSel || !cmpSel || !container) return;

    const baseScore = scoreStore.get(baseSel.value);
    const cmpScore = scoreStore.get(cmpSel.value);
    if (!baseScore || !cmpScore) return;

    const diffs = window.SLEngine.diffScores(baseScore, cmpScore);
    container.innerHTML = '';

    if (summaryEl) {
      summaryEl.textContent =
        diffs.length === 0
          ? '0 semantic differences between the selected scores.'
          : `${diffs.length} semantic ${diffs.length === 1 ? 'difference' : 'differences'} detected (durations normalized by divisions).`;
    }

    if (diffs.length === 0) {
      const p = document.createElement('p');
      p.className = 'empty-note';
      p.textContent = 'The two scores are musically identical in parts, measures, time signatures, voices, pitches, rational durations, and ties/slurs.';
      container.appendChild(p);
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';

    const table = document.createElement('table');
    table.className = 'editorial-table';

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    ['Change', 'Location', 'Musical delta'].forEach(label => {
      const th = document.createElement('th');
      th.textContent = label;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    diffs.forEach(d => {
      const tr = document.createElement('tr');

      const tdAct = document.createElement('td');
      tdAct.className = 'col-mono col-nowrap';
      const actSpan = document.createElement('span');
      actSpan.className =
        d.action === 'REMOVED'
          ? 'diff-removed'
          : (d.action === 'ADDED' ? 'diff-added' : 'diff-changed');
      actSpan.textContent = d.action;
      tdAct.appendChild(actSpan);

      const tdLoc = document.createElement('td');
      tdLoc.className = 'col-mono col-nowrap';
      tdLoc.textContent = d.location;

      const tdDet = document.createElement('td');
      tdDet.textContent = d.details;

      tr.appendChild(tdAct);
      tr.appendChild(tdLoc);
      tr.appendChild(tdDet);
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    wrap.appendChild(table);
    container.appendChild(wrap);
  }

  function populateRulesTable() {
    const tbody = document.getElementById('rulesTableBody');
    if (!tbody || !window.SLEngine) return;
    tbody.innerHTML = '';

    window.SLEngine.RULES.forEach(r => {
      const tr = document.createElement('tr');

      const tdId = document.createElement('td');
      tdId.className = 'col-mono col-nowrap';
      tdId.textContent = r.id;

      const tdCat = document.createElement('td');
      tdCat.className = 'col-mono col-nowrap';
      tdCat.textContent = r.category;

      const tdSev = document.createElement('td');
      tdSev.className = 'col-nowrap';
      const sevSpan = document.createElement('span');
      sevSpan.className = r.defaultSeverity === 'ERROR' ? 'sev-error' : 'sev-warning';
      sevSpan.textContent = r.defaultSeverity;
      tdSev.appendChild(sevSpan);

      const tdDesc = document.createElement('td');
      tdDesc.textContent = r.description;

      const tdRat = document.createElement('td');
      tdRat.className = 'col-rationale';
      tdRat.textContent = r.rationale;

      tr.appendChild(tdId);
      tr.appendChild(tdCat);
      tr.appendChild(tdSev);
      tr.appendChild(tdDesc);
      tr.appendChild(tdRat);
      tbody.appendChild(tr);
    });
  }

  function initFileUpload() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    if (!dropZone || !fileInput) return;

    ['dragenter', 'dragover'].forEach(evtName => {
      dropZone.addEventListener(evtName, e => {
        e.preventDefault();
        dropZone.classList.add('dragover');
      });
    });

    ['dragleave', 'drop'].forEach(evtName => {
      dropZone.addEventListener(evtName, e => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
      });
    });

    dropZone.addEventListener('drop', e => {
      const files = e.dataTransfer && e.dataTransfer.files;
      if (files && files.length > 0) loadLocalFile(files[0], 'main');
    });

    fileInput.addEventListener('change', e => {
      if (e.target.files && e.target.files.length > 0) {
        loadLocalFile(e.target.files[0], 'main');
        e.target.value = '';
      }
    });
  }

  function initDiffFileUpload() {
    const diffFileInput = document.getElementById('diffFileInput');
    if (!diffFileInput) return;

    diffFileInput.addEventListener('change', e => {
      if (e.target.files && e.target.files.length > 0) {
        loadLocalFile(e.target.files[0], 'diffCompare');
        e.target.value = '';
      }
    });
  }

  function loadLocalFile(file, target) {
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const text = e.target.result;
        let parsedScore = null;
        const lower = file.name.toLowerCase();

        if (lower.endsWith('.musicxml') || lower.endsWith('.xml')) {
          parsedScore = window.SLEngine.parseMusicXml(text);
          parsedScore.id = `uploaded-${Date.now()}`;
          parsedScore.name = `File: ${file.name}`;
          parsedScore.description = `Loaded locally from ${file.name} (client-side MusicXML parser).`;
        } else if (lower.endsWith('.json')) {
          const obj = JSON.parse(text);
          const candidate = obj.score || obj;
          if (!candidate || !Array.isArray(candidate.parts)) {
            throw new Error('JSON file does not contain a valid ScoreLint score object with a parts array.');
          }
          parsedScore = candidate;
          parsedScore.id = `uploaded-${Date.now()}`;
          parsedScore.name = `File: ${file.name}`;
          if (!parsedScore.description) {
            parsedScore.description = `Loaded locally from ${file.name}.`;
          }
        } else {
          throw new Error('Unsupported file extension. Choose a .musicxml, .xml, or .json file.');
        }

        scoreStore.set(parsedScore.id, parsedScore);
        populateScoreSelectors();

        if (target === 'diffCompare') {
          const cmpSel = document.getElementById('diffCompareSelect');
          if (cmpSel) cmpSel.value = parsedScore.id;
          renderDiffTable();
          setNotice('diffNotice', `Loaded "${file.name}" for comparison (${parsedScore.parts.length} part(s)).`, false);
        } else {
          selectMainScore(parsedScore.id);
          setNotice(
            'loadNotice',
            `Parsed "${file.name}" (${parsedScore.parts.length} part(s)).`,
            false
          );
        }
      } catch (err) {
        const noticeId = target === 'diffCompare' ? 'diffNotice' : 'loadNotice';
        setNotice(noticeId, `Error: ${err.message}`, true);
      }
    };
    reader.onerror = () => {
      const noticeId = target === 'diffCompare' ? 'diffNotice' : 'loadNotice';
      setNotice(noticeId, 'Could not read the selected file.', true);
    };
    reader.readAsText(file);
  }

  function exportJsonReport() {
    const score = scoreStore.get(currentScoreId);
    if (!score || !currentLint) return;

    const payload = {
      generator: 'scorelint 2.0.0',
      license: 'CC0-1.0',
      score,
      findings: currentLint.findings,
      summary: currentLint.summary
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `scorelint-${score.id || 'report'}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    setNotice('actionNotice', `Exported ${link.download}.`, false);
  }

  function copyPlainTextReport() {
    const score = scoreStore.get(currentScoreId);
    if (!score || !currentLint) return;

    const lines = [
      `scorelint report — ${score.workTitle || score.name}`,
      `Parts: ${currentLint.summary.totalParts} | Measures: ${currentLint.summary.totalMeasures}`,
      `Result: ${currentLint.summary.errorsCount} error(s), ${currentLint.summary.warningsCount} warning(s)`,
      ''
    ];

    if (currentLint.findings.length === 0) {
      lines.push('No problems found.');
    } else {
      currentLint.findings.forEach(f => {
        lines.push(`${f.severity.toLowerCase()}  ${f.location}  [${f.ruleId}]`);
        lines.push(`  ${f.message}`);
      });
    }

    const reportText = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(reportText).then(
        () => setNotice('actionNotice', 'Plain-text report copied to clipboard.', false),
        () => setNotice('actionNotice', 'Clipboard unavailable; use Export JSON instead.', true)
      );
    } else {
      setNotice('actionNotice', 'Clipboard API unavailable in this browser context.', true);
    }
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function setNotice(id, text, isError) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.className = isError ? 'inline-notice notice-error' : 'inline-notice';
  }

  function debounce(fn, ms) {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), ms);
    };
  }
})();
