/**
 * Controlador de la aplicación web ScoreLint v0.8.2 / ScoreLint Browser Application Controller v0.8.2
 * Conecta la carga de partituras, evaluación de reglas, renderizado de hoja de prueba y diff semántico.
 * Connects score loading, rule evaluation, proof-sheet rendering, and semantic diff.
 * Dedicated to the Public Domain under CC0 1.0 Universal:
 * https://creativecommons.org/publicdomain/zero/1.0/
 */

(function () {
  'use strict';

  const THEME_STORAGE_KEY = 'scorelint-theme';
  const LANG_STORAGE_KEY = 'scorelint-lang';
  const scoreStore = new Map();
  let currentScoreId = null;
  let currentLint = null;
  let currentLang = 'es';

  const I18N = {
    es: {
      pageTitle: 'scorelint — Linter semántico para partituras musicales digitales',
      navAria: 'Enlaces principales',
      navInspector: 'Inspector',
      navDiff: 'Diff semántico',
      navRules: 'Reglas',
      navCli: 'CLI en Python',
      navGithub: 'Código en GitHub',
      themeAria: 'Tema de color',
      themeSystem: 'Sistema',
      themeDark: 'Oscuro',
      themeLight: 'Claro',
      siteTagline: 'Linter semántico estático para partituras digitales MusicXML. Verifica duraciones de compás con aritmética racional exacta, emparejamiento de ligaduras de prolongación y expresión, balance de grupos irregulares y compases vacíos sin imponer preferencias compositivas.',
      scoreInputLegend: 'Entrada de partitura',
      scoreSelectLabel: 'Extracto integrado o caso de prueba',
      dropHint: 'Arrastrá un archivo local <code>.musicxml</code>, <code>.xml</code> o <code>.json</code> exportado acá, o elegí un archivo. El análisis se ejecuta localmente en tu navegador.',
      chooseFile: 'Elegir archivo…',
      loadedScoreHeading: 'Partitura cargada',
      metaWorkLabel: 'Obra',
      metaComposerLabel: 'Compositor / fuente',
      metaPartsLabel: 'Partes',
      metaMeasuresLabel: 'Total de compases',
      metaResultLabel: 'Resultado del análisis',
      btnExportJson: 'Exportar JSON',
      btnCopyReport: 'Copiar reporte',
      tocAria: 'Secciones del documento',
      tocHeading: 'Contenidos',
      toc1: '1. Inspección de hoja de prueba',
      toc2: '2. Hallazgos críticos',
      toc3: '3. Diff semántico de partituras',
      toc4: '4. Catálogo de reglas',
      toc5: '5. CLI en Python y uso local',
      toc6: '6. Modelo de tiempos racionales',
      loadingScore: 'Cargando partitura…',
      canvasAria: 'Visualización de pentagramas con anotaciones del linter',
      legendAria: 'Leyenda de notación',
      legendV1: 'Voz 1',
      legendV2: 'Voz 2',
      legendErr: 'Error (duración / rango sin emparejar)',
      legendWarn: 'Advertencia (altura distinta / compás vacío)',
      findingsHeading: 'Hallazgos críticos',
      diffHeading: 'Diff semántico de partituras',
      diffIntro: 'Compara dos partituras a nivel de eventos musicales (partes, compases, indicaciones de compás, voces, alturas escritas, duraciones normalizadas en fracciones de redonda y ligaduras), ignorando el formato de maquetación y cambios crudos de <code>divisions</code> en XML.',
      diffBaseLabel: 'Partitura base (A)',
      diffCompareLabel: 'Partitura a comparar (B)',
      loadBFile: 'Cargar B desde archivo…',
      rulesHeading: 'Catálogo de reglas',
      rulesIntro: 'Las reglas distinguen errores estructurales de advertencias editoriales. Las decisiones estilísticas como disonancias, cruces de voces o quintas paralelas no se marcan deliberadamente en el conjunto de reglas por defecto.',
      colRuleId: 'ID de regla',
      colCategory: 'Categoría',
      colDefault: 'Por defecto',
      colDescription: 'Descripción',
      colRationale: 'Fundamento',
      cliHeading: 'CLI en Python y uso local',
      cliIntro: 'El repositorio incluye un paquete de Python y una CLI (<code>scorelint</code>) para verificar lotes de archivos MusicXML, exportar reportes en JSON o HTML y comparar revisiones de partituras desde la terminal o pipelines de CI.',
      notesHeading: 'Modelo de tiempos racionales',
      notesP1: 'MusicXML expresa las duraciones de eventos como enteros relativos a las <code>divisions</code> activas por negra. Convertir duraciones a tiempos en punto flotante acumula deriva por redondeo (por ejemplo, tresillos que suman <code>3.9999999997</code>). <code>scorelint</code> representa cada duración internamente como una fracción exacta irreducible de una redonda:',
      formulaNote: '(por voz activa, excluyendo notas de acorde y apoyaturas)',
      notesP2: 'Para grupos irregulares declarados mediante <code>&lt;time-modification&gt;</code>, la duración racional efectiva se escala por la razón exacta entre notas normales y notas reales, preservando el cierre de barra de compás sin tolerancias de punto flotante:',
      footerP1: '<strong>scorelint</strong> v0.8.2 &mdash; El código original, la documentación, los archivos de prueba y los recursos web estáticos se dedican al Dominio Público bajo <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0 1.0 Universal</a> (<a href="LICENSE">LICENSE</a>).',
      footerP2: 'Las dependencias externas de Python instaladas mediante gestores de paquetes (<code>lxml</code>, <code>colorama</code>) conservan sus respectivas licencias originales. Repositorio fuente: <a href="https://github.com/lorenhey/scorelint" target="_blank" rel="noopener">github.com/lorenhey/scorelint</a>.',
      untitledScore: 'Partitura sin título',
      unknown: 'Desconocido',
      cleanSummary: '0 problemas (limpia)',
      errorSing: 'error',
      errorPlur: 'errores',
      warnSing: 'advertencia',
      warnPlur: 'advertencias',
      partSing: 'parte',
      partPlur: 'partes',
      measureSing: 'compás',
      measurePlur: 'compases',
      resultClean: (p, pw, m, mw) => `Resultado: 0 problemas en ${p} ${pw}, ${m} ${mw}.`,
      resultProblems: (sum, p, pw, m, mw) => `Resultado: ${sum} en ${p} ${pw}, ${m} ${mw}.`,
      noFindings: 'No se detectaron inconsistencias estructurales ni de notación bajo el conjunto de reglas activo.',
      findingsCols: ['Severidad', 'Ubicación', 'Regla', 'Diagnóstico'],
      diffZeroSummary: '0 diferencias semánticas entre las partituras seleccionadas.',
      diffCountSummary: n => `${n} ${n === 1 ? 'diferencia semántica detectada' : 'diferencias semánticas detectadas'} (duraciones normalizadas según divisions).`,
      diffIdentical: 'Las dos partituras son musicalmente idénticas en partes, compases, indicaciones de compás, voces, alturas, duraciones racionales y ligaduras.',
      diffCols: ['Cambio', 'Ubicación', 'Delta musical'],
      filePrefix: 'Archivo',
      loadedLocalXml: name => `Cargado localmente desde ${name} (parser MusicXML en el navegador).`,
      loadedLocalJson: name => `Cargado localmente desde ${name}.`,
      errInvalidJson: 'El archivo JSON no contiene un objeto de partitura ScoreLint válido con un arreglo parts.',
      errUnsupportedExt: 'Extensión de archivo no soportada. Elegí un archivo .musicxml, .xml o .json.',
      loadedDiffNotice: (name, n) => `Se cargó "${name}" para comparar (${n} parte(s)).`,
      parsedMainNotice: (name, n) => `Se analizó "${name}" (${n} parte(s)).`,
      errReadFile: 'No se pudo leer el archivo seleccionado.',
      exportedNotice: name => `Exportado ${name}.`,
      reportHeader: title => `Reporte scorelint — ${title}`,
      reportPartsMeasures: (p, m) => `Partes: ${p} | Compases: ${m}`,
      reportResult: (e, w) => `Resultado: ${e} error(es), ${w} advertencia(s)`,
      reportNoProblems: 'No se encontraron problemas.',
      copiedNotice: 'Reporte en texto plano copiado al portapapeles.',
      clipboardUnavailable: 'Portapapeles no disponible; usá Exportar JSON en su lugar.',
      clipboardNoApi: 'La API de portapapeles no está disponible en este contexto del navegador.'
    },
    en: {
      pageTitle: 'scorelint — Semantic Linter for Digital Music Scores',
      navAria: 'Primary links',
      navInspector: 'Inspector',
      navDiff: 'Semantic Diff',
      navRules: 'Rules',
      navCli: 'Python CLI',
      navGithub: 'Source on GitHub',
      themeAria: 'Color theme',
      themeSystem: 'System',
      themeDark: 'Dark',
      themeLight: 'Light',
      siteTagline: 'Static semantic linter for MusicXML digital music scores. Verifies measure duration budgets with exact rational arithmetic, tie/slur pairing, tuplet balance, and empty measures without imposing compositional preferences.',
      scoreInputLegend: 'Score input',
      scoreSelectLabel: 'Built-in excerpt or test fixture',
      dropHint: 'Drop a local <code>.musicxml</code>, <code>.xml</code>, or exported <code>.json</code> score here, or choose a file. Parsing runs locally in your browser.',
      chooseFile: 'Choose file…',
      loadedScoreHeading: 'Loaded score',
      metaWorkLabel: 'Work',
      metaComposerLabel: 'Composer / source',
      metaPartsLabel: 'Parts',
      metaMeasuresLabel: 'Total measures',
      metaResultLabel: 'Lint result',
      btnExportJson: 'Export JSON',
      btnCopyReport: 'Copy report',
      tocAria: 'Document sections',
      tocHeading: 'Contents',
      toc1: '1. Proof-sheet inspection',
      toc2: '2. Critical findings',
      toc3: '3. Semantic score diff',
      toc4: '4. Rule catalog',
      toc5: '5. Python CLI & local usage',
      toc6: '6. Rational timing model',
      loadingScore: 'Loading score…',
      canvasAria: 'Proof-sheet staff visualization with linter annotations',
      legendAria: 'Notation legend',
      legendV1: 'Voice 1',
      legendV2: 'Voice 2',
      legendErr: 'Error (duration / unmatched span)',
      legendWarn: 'Warning (pitch mismatch / empty measure)',
      findingsHeading: 'Critical findings',
      diffHeading: 'Semantic score diff',
      diffIntro: 'Compares two scores at the musical event level (parts, measures, time signatures, voices, written pitches, normalized whole-note durations, and ties/slurs), ignoring layout formatting and raw XML <code>divisions</code> changes.',
      diffBaseLabel: 'Base score (A)',
      diffCompareLabel: 'Comparison score (B)',
      loadBFile: 'Load B from file…',
      rulesHeading: 'Rule catalog',
      rulesIntro: 'Rules distinguish structural errors from editorial warnings. Stylistic choices such as dissonances, voice crossings, or parallel fifths are intentionally not flagged under the default ruleset.',
      colRuleId: 'Rule ID',
      colCategory: 'Category',
      colDefault: 'Default',
      colDescription: 'Description',
      colRationale: 'Rationale',
      cliHeading: 'Python CLI & local usage',
      cliIntro: 'The repository includes a Python package and CLI (<code>scorelint</code>) for batch checking MusicXML files, exporting JSON or HTML reports, and diffing score revisions from the terminal or CI pipelines.',
      notesHeading: 'Rational timing model',
      notesP1: 'MusicXML expresses event durations as integers relative to the active <code>divisions</code> per quarter note. Converting durations to floating-point beats accumulates rounding drift (for instance, triplets summing to <code>3.9999999997</code>). <code>scorelint</code> represents every duration internally as an exact reduced fraction of a whole note:',
      formulaNote: '(per active voice, excluding chord tones and grace notes)',
      notesP2: 'For tuplets declared via <code>&lt;time-modification&gt;</code>, the effective rational duration scales by the exact ratio of normal notes to actual notes, preserving barline closure without floating-point tolerances:',
      footerP1: '<strong>scorelint</strong> v0.8.2 &mdash; Original code, documentation, test fixtures, and static web assets are dedicated to the Public Domain under <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0 1.0 Universal</a> (<a href="LICENSE">LICENSE</a>).',
      footerP2: 'External Python dependencies installed via package managers (<code>lxml</code>, <code>colorama</code>) retain their respective original licenses. Source repository: <a href="https://github.com/lorenhey/scorelint" target="_blank" rel="noopener">github.com/lorenhey/scorelint</a>.',
      untitledScore: 'Untitled Score',
      unknown: 'Unknown',
      cleanSummary: '0 problems (clean)',
      errorSing: 'error',
      errorPlur: 'errors',
      warnSing: 'warning',
      warnPlur: 'warnings',
      partSing: 'part',
      partPlur: 'parts',
      measureSing: 'measure',
      measurePlur: 'measures',
      resultClean: (p, pw, m, mw) => `Result: 0 problems across ${p} ${pw}, ${m} ${mw}.`,
      resultProblems: (sum, p, pw, m, mw) => `Result: ${sum} across ${p} ${pw}, ${m} ${mw}.`,
      noFindings: 'No structural or notational inconsistencies detected under the active rule set.',
      findingsCols: ['Severity', 'Location', 'Rule', 'Diagnostic'],
      diffZeroSummary: '0 semantic differences between the selected scores.',
      diffCountSummary: n => `${n} semantic ${n === 1 ? 'difference' : 'differences'} detected (durations normalized by divisions).`,
      diffIdentical: 'The two scores are musically identical in parts, measures, time signatures, voices, pitches, rational durations, and ties/slurs.',
      diffCols: ['Change', 'Location', 'Musical delta'],
      filePrefix: 'File',
      loadedLocalXml: name => `Loaded locally from ${name} (client-side MusicXML parser).`,
      loadedLocalJson: name => `Loaded locally from ${name}.`,
      errInvalidJson: 'JSON file does not contain a valid ScoreLint score object with a parts array.',
      errUnsupportedExt: 'Unsupported file extension. Choose a .musicxml, .xml, or .json file.',
      loadedDiffNotice: (name, n) => `Loaded "${name}" for comparison (${n} part(s)).`,
      parsedMainNotice: (name, n) => `Parsed "${name}" (${n} part(s)).`,
      errReadFile: 'Could not read the selected file.',
      exportedNotice: name => `Exported ${name}.`,
      reportHeader: title => `scorelint report — ${title}`,
      reportPartsMeasures: (p, m) => `Parts: ${p} | Measures: ${m}`,
      reportResult: (e, w) => `Result: ${e} error(s), ${w} warning(s)`,
      reportNoProblems: 'No problems found.',
      copiedNotice: 'Plain-text report copied to clipboard.',
      clipboardUnavailable: 'Clipboard unavailable; use Export JSON instead.',
      clipboardNoApi: 'Clipboard API unavailable in this browser context.'
    }
  };

  function t(key) {
    const dict = I18N[currentLang] || I18N.es;
    return dict[key] !== undefined ? dict[key] : I18N.es[key];
  }

  function localizedField(obj, enKey, esKey, fallback) {
    if (!obj) return fallback || '';
    if (currentLang === 'es' && obj[esKey]) return obj[esKey];
    if (obj[enKey]) return obj[enKey];
    if (obj[esKey]) return obj[esKey];
    return fallback || '';
  }

  document.addEventListener('DOMContentLoaded', () => {
    initThemeSwitcher();
    initLangSwitcher();
    initApp();
  });

  function getSavedLangChoice() {
    try {
      const val = localStorage.getItem(LANG_STORAGE_KEY);
      if (val === 'en' || val === 'es') return val;
    } catch (e) {}
    return 'es';
  }

  function applyLangChoice(lang, persist, rerender) {
    currentLang = lang === 'en' ? 'en' : 'es';
    document.documentElement.setAttribute('lang', currentLang);
    document.title = t('pageTitle');

    if (persist) {
      try { localStorage.setItem(LANG_STORAGE_KEY, currentLang); } catch (e) {}
    }

    document.querySelectorAll('.lang-btn[data-lang-choice]').forEach(btn => {
      btn.setAttribute('aria-pressed', btn.dataset.langChoice === currentLang ? 'true' : 'false');
    });

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (typeof val === 'string') el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      const val = t(key);
      if (typeof val === 'string') el.innerHTML = val;
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const key = el.getAttribute('data-i18n-aria');
      const val = t(key);
      if (typeof val === 'string') el.setAttribute('aria-label', val);
    });

    if (rerender && scoreStore.size > 0) {
      populateScoreSelectors();
      populateRulesTable();
      if (currentScoreId) {
        selectMainScore(currentScoreId);
      }
      renderDiffTable();
    }
  }

  function initLangSwitcher() {
    applyLangChoice(getSavedLangChoice(), false, false);

    document.querySelectorAll('.lang-btn[data-lang-choice]').forEach(btn => {
      btn.addEventListener('click', () => {
        applyLangChoice(btn.dataset.langChoice, true, true);
      });
    });
  }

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
        opt.textContent = localizedField(score, 'name', 'nameEs', localizedField(score, 'workTitle', 'workTitleEs', score.id));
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
    currentLint = window.SLEngine.lintScore(score, currentLang);

    updateMetadata(score, currentLint);
    renderFindingsTable(currentLint.findings);
    renderProofSheet();
  }

  function updateMetadata(score, lint) {
    const s = lint.summary;

    const title = localizedField(score, 'workTitle', 'workTitleEs', localizedField(score, 'name', 'nameEs', t('untitledScore')));
    const desc = localizedField(score, 'description', 'descriptionEs', '');
    const composer = localizedField(score, 'composer', 'composerEs', t('unknown'));

    setText('scoreTitle', title);
    setText('scoreDesc', desc);

    setText('metaWork', title);
    setText('metaComposer', composer);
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
      summaryText = t('cleanSummary');
      statusClass = 'status-clean';
    } else {
      const parts = [];
      if (s.errorsCount > 0) parts.push(`${s.errorsCount} ${s.errorsCount === 1 ? t('errorSing') : t('errorPlur')}`);
      if (s.warningsCount > 0) parts.push(`${s.warningsCount} ${s.warningsCount === 1 ? t('warnSing') : t('warnPlur')}`);
      summaryText = parts.join(', ');
      statusClass = s.errorsCount > 0 ? 'status-error' : 'status-warning';
    }

    if (summaryEl) {
      summaryEl.textContent = summaryText;
      summaryEl.className = statusClass;
    }

    if (bannerEl) {
      const partWord = s.totalParts === 1 ? t('partSing') : t('partPlur');
      const measureWord = s.totalMeasures === 1 ? t('measureSing') : t('measurePlur');
      bannerEl.textContent =
        s.totalProblems === 0
          ? t('resultClean')(s.totalParts, partWord, s.totalMeasures, measureWord)
          : t('resultProblems')(summaryText, s.totalParts, partWord, s.totalMeasures, measureWord);
      bannerEl.className = `lint-status-line ${statusClass}`;
    }
  }

  function renderProofSheet() {
    const canvas = document.getElementById('canvasStaves');
    const score = scoreStore.get(currentScoreId);
    if (canvas && score && window.SLPlotter) {
      window.SLPlotter.drawScoreProofSheet(canvas, score, currentLint, currentLang);
    }
  }

  function renderFindingsTable(findings) {
    const container = document.getElementById('findingsContainer');
    if (!container) return;
    container.innerHTML = '';

    if (!findings || findings.length === 0) {
      const p = document.createElement('p');
      p.className = 'empty-note status-clean';
      p.textContent = t('noFindings');
      container.appendChild(p);
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';

    const table = document.createElement('table');
    table.className = 'editorial-table';

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    t('findingsCols').forEach(label => {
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

    const diffs = window.SLEngine.diffScores(baseScore, cmpScore, currentLang);
    container.innerHTML = '';

    if (summaryEl) {
      summaryEl.textContent =
        diffs.length === 0
          ? t('diffZeroSummary')
          : t('diffCountSummary')(diffs.length);
    }

    if (diffs.length === 0) {
      const p = document.createElement('p');
      p.className = 'empty-note';
      p.textContent = t('diffIdentical');
      container.appendChild(p);
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';

    const table = document.createElement('table');
    table.className = 'editorial-table';

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    t('diffCols').forEach(label => {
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
      tdDesc.textContent = localizedField(r, 'description', 'descriptionEs', '');

      const tdRat = document.createElement('td');
      tdRat.className = 'col-rationale';
      tdRat.textContent = localizedField(r, 'rationale', 'rationaleEs', '');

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
          parsedScore.nameEs = `Archivo: ${file.name}`;
          parsedScore.description = I18N.en.loadedLocalXml(file.name);
          parsedScore.descriptionEs = I18N.es.loadedLocalXml(file.name);
        } else if (lower.endsWith('.json')) {
          const obj = JSON.parse(text);
          const candidate = obj.score || obj;
          if (!candidate || !Array.isArray(candidate.parts)) {
            throw new Error(t('errInvalidJson'));
          }
          parsedScore = candidate;
          parsedScore.id = `uploaded-${Date.now()}`;
          parsedScore.name = `File: ${file.name}`;
          parsedScore.nameEs = `Archivo: ${file.name}`;
          if (!parsedScore.description) {
            parsedScore.description = I18N.en.loadedLocalJson(file.name);
            parsedScore.descriptionEs = I18N.es.loadedLocalJson(file.name);
          }
        } else {
          throw new Error(t('errUnsupportedExt'));
        }

        scoreStore.set(parsedScore.id, parsedScore);
        populateScoreSelectors();

        if (target === 'diffCompare') {
          const cmpSel = document.getElementById('diffCompareSelect');
          if (cmpSel) cmpSel.value = parsedScore.id;
          renderDiffTable();
          setNotice('diffNotice', t('loadedDiffNotice')(file.name, parsedScore.parts.length), false);
        } else {
          selectMainScore(parsedScore.id);
          setNotice(
            'loadNotice',
            t('parsedMainNotice')(file.name, parsedScore.parts.length),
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
      setNotice(noticeId, t('errReadFile'), true);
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

    setNotice('actionNotice', t('exportedNotice')(link.download), false);
  }

  function copyPlainTextReport() {
    const score = scoreStore.get(currentScoreId);
    if (!score || !currentLint) return;

    const title = localizedField(score, 'workTitle', 'workTitleEs', localizedField(score, 'name', 'nameEs', t('untitledScore')));
    const lines = [
      t('reportHeader')(title),
      t('reportPartsMeasures')(currentLint.summary.totalParts, currentLint.summary.totalMeasures),
      t('reportResult')(currentLint.summary.errorsCount, currentLint.summary.warningsCount),
      ''
    ];

    if (currentLint.findings.length === 0) {
      lines.push(t('reportNoProblems'));
    } else {
      currentLint.findings.forEach(f => {
        lines.push(`${f.severity.toLowerCase()}  ${f.location}  [${f.ruleId}]`);
        lines.push(`  ${f.message}`);
      });
    }

    const reportText = lines.join('
');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(reportText).then(
        () => setNotice('actionNotice', t('copiedNotice'), false),
        () => setNotice('actionNotice', t('clipboardUnavailable'), true)
      );
    } else {
      setNotice('actionNotice', t('clipboardNoApi'), true);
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
