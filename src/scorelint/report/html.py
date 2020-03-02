"""Generador de reportes HTML estáticos para scorelint. / Static HTML report generator for scorelint."""

import html
from scorelint.rules.engine import Context, Severity


def generate_html_report(context: Context, out_path: str):
    findings_by_severity = {s: [] for s in Severity}
    for f in context.findings:
        findings_by_severity[f.severity].append(f)

    score = getattr(context, "score", None)
    metadata = getattr(score, "metadata", None) if score is not None else None
    raw_title = getattr(metadata, "title", None) or "Partitura sin título / Untitled Score"
    raw_composer = getattr(metadata, "composer", None) or "Desconocido / Unknown"
    parts = getattr(score, "parts", None) or []
    total_parts = len(parts)
    total_measures = sum(len(getattr(p, "measures", None) or []) for p in parts)

    errors_count = len(findings_by_severity[Severity.ERROR])
    warnings_count = len(findings_by_severity[Severity.WARNING])
    style_count = len(findings_by_severity[Severity.STYLE])
    info_count = len(findings_by_severity[Severity.INFO])
    total_findings = len(context.findings)

    if errors_count > 0:
        status_class = "status-error"
    elif warnings_count > 0:
        status_class = "status-warning"
    else:
        status_class = "status-clean"

    escaped_title = html.escape(str(raw_title))
    escaped_composer = html.escape(str(raw_composer))

    summary_parts_es = [
        f"{errors_count} error(es)",
        f"{warnings_count} advertencia(s)",
        f"{style_count} estilo",
        f"{info_count} info",
    ]
    summary_parts_en = [
        f"{errors_count} error(s)",
        f"{warnings_count} warning(s)",
        f"{style_count} style",
        f"{info_count} info",
    ]
    summary_line = (
        f"Resultado: {total_findings} problema(s) — "
        + ", ".join(summary_parts_es)
        + f" en {total_parts} parte(s), {total_measures} compás(es). / "
        + f"Result: {total_findings} problem(s) — "
        + ", ".join(summary_parts_en)
        + f" across {total_parts} part(s), {total_measures} measure(s)."
    )

    lines = [
        "<!DOCTYPE html>",
        "<html lang=\"es\">",
        "<head>",
        "  <meta charset=\"utf-8\">",
        "  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">",
        f"  <title>Reporte scorelint / scorelint report — {escaped_title}</title>",
        "  <link rel=\"icon\" href=\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' fill='%23ffffff'/><line x1='4' y1='8' x2='28' y2='8' stroke='%23111111' stroke-width='1.5'/><line x1='4' y1='13' x2='28' y2='13' stroke='%23111111' stroke-width='1.5'/><line x1='4' y1='18' x2='28' y2='18' stroke='%23111111' stroke-width='1.5'/><line x1='4' y1='23' x2='28' y2='23' stroke='%23111111' stroke-width='1.5'/><line x1='22' y1='6' x2='22' y2='25' stroke='%23b81414' stroke-width='2'/><line x1='26' y1='6' x2='26' y2='25' stroke='%23111111' stroke-width='3'/></svg>\">",
        "  <style>",
        "    :root {",
        "      color-scheme: light;",
        "      --page-bg: #ffffff;",
        "      --surface-bg: #ffffff;",
        "      --surface-alt: #f5f5f5;",
        "      --rule-light: #dcdcdc;",
        "      --rule-mid: #b8b8b8;",
        "      --rule-strong: #111111;",
        "      --ink: #111111;",
        "      --ink-secondary: #3a3a3a;",
        "      --ink-muted: #5e5e5e;",
        "      --accent: #00478f;",
        "      --mark-error: #b81414;",
        "      --mark-warn: #c45100;",
        "      --mark-clean: #146c36;",
        "      --font-body: Georgia, \"Palatino Linotype\", \"Book Antiqua\", Palatino, serif;",
        "      --font-mono: Consolas, \"Liberation Mono\", \"Courier New\", monospace;",
        "    }",
        "    @media (prefers-color-scheme: dark) {",
        "      :root {",
        "        color-scheme: dark;",
        "        --page-bg: #0c0c0c;",
        "        --surface-bg: #121212;",
        "        --surface-alt: #181818;",
        "        --rule-light: #2c2c2c;",
        "        --rule-mid: #4a4a4a;",
        "        --rule-strong: #e8e8e8;",
        "        --ink: #f0f0f0;",
        "        --ink-secondary: #c4c4c4;",
        "        --ink-muted: #949494;",
        "        --accent: #7ab3ff;",
        "        --mark-error: #f26868;",
        "        --mark-warn: #f0a030;",
        "        --mark-clean: #5cc982;",
        "      }",
        "    }",
        "    *, *::before, *::after { box-sizing: border-box; }",
        "    body {",
        "      margin: 0 auto;",
        "      max-width: 980px;",
        "      padding: 28px 24px 40px;",
        "      background: var(--page-bg);",
        "      color: var(--ink);",
        "      font-family: var(--font-body);",
        "      font-size: 15px;",
        "      line-height: 1.55;",
        "    }",
        "    header {",
        "      padding-bottom: 14px;",
        "      margin-bottom: 24px;",
        "      border-bottom: 4px double var(--rule-strong);",
        "    }",
        "    h1 { margin: 0; font-size: 1.7rem; line-height: 1.2; }",
        "    .subtitle { margin: 6px 0 0; color: var(--ink-secondary); font-size: 0.95rem; }",
        "    h2 {",
        "      margin: 26px 0 10px;",
        "      padding-bottom: 5px;",
        "      font-size: 1.2rem;",
        "      border-bottom: 1px solid var(--rule-strong);",
        "    }",
        "    .meta-grid {",
        "      display: flex;",
        "      flex-wrap: wrap;",
        "      gap: 8px 28px;",
        "      margin: 0 0 14px;",
        "      font-size: 0.92rem;",
        "      color: var(--ink-secondary);",
        "    }",
        "    .meta-grid strong { color: var(--ink); }",
        "    .status-line {",
        "      margin: 0 0 18px;",
        "      padding: 7px 0;",
        "      font-family: var(--font-mono);",
        "      font-size: 0.88rem;",
        "      border-top: 1px solid var(--rule-light);",
        "      border-bottom: 1px solid var(--rule-light);",
        "    }",
        "    .status-clean { color: var(--mark-clean); font-weight: 700; }",
        "    .status-warning { color: var(--mark-warn); font-weight: 700; }",
        "    .status-error { color: var(--mark-error); font-weight: 700; }",
        "    .table-wrap { width: 100%; overflow-x: auto; }",
        "    table {",
        "      width: 100%;",
        "      border-collapse: collapse;",
        "      font-size: 0.9rem;",
        "      background: var(--surface-bg);",
        "      border-top: 2px solid var(--rule-strong);",
        "      border-bottom: 2px solid var(--rule-strong);",
        "    }",
        "    th, td {",
        "      padding: 8px 10px;",
        "      text-align: left;",
        "      vertical-align: top;",
        "      border-bottom: 1px solid var(--rule-light);",
        "    }",
        "    thead th {",
        "      font-weight: 700;",
        "      background: var(--surface-alt);",
        "      border-bottom: 1px solid var(--rule-strong);",
        "      white-space: nowrap;",
        "    }",
        "    tbody tr:last-child td { border-bottom: none; }",
        "    .mono { font-family: var(--font-mono); white-space: nowrap; }",
        "    .sev { font-family: var(--font-mono); font-size: 0.84rem; font-weight: 700; white-space: nowrap; }",
        "    .sev-ERROR { color: var(--mark-error); }",
        "    .sev-WARNING { color: var(--mark-warn); }",
        "    .sev-STYLE { color: var(--accent); }",
        "    .sev-INFO { color: var(--ink-muted); }",
        "    .empty-note { font-style: italic; color: var(--mark-clean); font-weight: 700; }",
        "    footer {",
        "      margin-top: 32px;",
        "      padding-top: 12px;",
        "      border-top: 1px solid var(--rule-mid);",
        "      font-size: 0.84rem;",
        "      color: var(--ink-muted);",
        "    }",
        "    a { color: var(--accent); }",
        "  </style>",
        "</head>",
        "<body>",
        "  <header>",
        "    <h1>Reporte scorelint / scorelint report</h1>",
        f"    <p class=\"subtitle\">{escaped_title} &middot; {escaped_composer}</p>",
        "  </header>",
        "  <main>",
        "    <div class=\"meta-grid\">",
        f"      <span><strong>Partes / Parts:</strong> {total_parts}</span>",
        f"      <span><strong>Compases / Measures:</strong> {total_measures}</span>",
        f"      <span><strong>Errores / Errors:</strong> {errors_count}</span>",
        f"      <span><strong>Advertencias / Warnings:</strong> {warnings_count}</span>",
        f"      <span><strong>Estilo / Style:</strong> {style_count}</span>",
        f"      <span><strong>Info:</strong> {info_count}</span>",
        "    </div>",
        f"    <p class=\"status-line {status_class}\">{html.escape(summary_line)}</p>",
        "    <h2>Hallazgos / Findings</h2>",
    ]

    if not context.findings:
        lines.append("    <p class=\"empty-note\">No se encontraron problemas. / No problems found.</p>")
    else:
        lines.extend([
            "    <div class=\"table-wrap\">",
            "      <table>",
            "        <thead>",
            "          <tr>",
            "            <th>Severidad / Severity</th>",
            "            <th>Ubicación / Location</th>",
            "            <th>Regla / Rule</th>",
            "            <th>Diagnóstico / Diagnostic</th>",
            "          </tr>",
            "        </thead>",
            "        <tbody>",
        ])
        for f in context.findings:
            sev_val = str(f.severity.value)
            sev_escaped = html.escape(sev_val)
            loc_str = html.escape(str(f.location) if f.location else "Global")
            rule_str = html.escape(str(f.rule_id))
            msg_str = html.escape(str(f.message))
            lines.extend([
                "          <tr>",
                f"            <td class=\"sev sev-{sev_escaped}\">{sev_escaped}</td>",
                f"            <td class=\"mono\">{loc_str}</td>",
                f"            <td class=\"mono\">{rule_str}</td>",
                f"            <td>{msg_str}</td>",
                "          </tr>",
            ])
        lines.extend([
            "        </tbody>",
            "      </table>",
            "    </div>",
        ])

    lines.extend([
        "  </main>",
        "  <footer>",
        "    Generado por <strong>scorelint</strong> &mdash; Dominio público bajo / Generated by <strong>scorelint</strong> &mdash; Public Domain under ",
        "    <a href=\"https://creativecommons.org/publicdomain/zero/1.0/\">CC0 1.0 Universal</a>.",
        "  </footer>",
        "</body>",
        "</html>",
    ])

    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
