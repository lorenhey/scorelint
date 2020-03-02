# scorelint

[Español](#español) · [English](#english)

---

## Español

Linter por línea de comandos para partituras MusicXML. Verifica duraciones de compás, ligaduras de prolongación, ligaduras de expresión, grupos irregulares y compases vacíos mediante aritmética racional exacta.

### Requisitos

- Python 3.12+

### Instalación

```bash
git clone https://github.com/lorenhey/scorelint.git
cd scorelint
pip install -e .
```

O con `uv`:

```bash
uv venv
uv pip install -e .
```

### Uso

```bash
scorelint lint demo.musicxml
scorelint lint demo.musicxml --format json
scorelint lint demo.musicxml --html-report report.html
scorelint rules
scorelint diff demo.musicxml demo2.musicxml
scorelint demo
```

Ejemplo de salida:

```text
demo.musicxml

warning  Part P1 M3 V1
ties.pitch-mismatch
Tie starts on written F#4 and ends on F4.

error  Part P1 M3 V1
slurs.unmatched
Slur (number 1) started but never closed.

error  Part P1 M1 V1
rhythm.measure-duration
Voice 1 contains 3/4 of notated duration in a 4/4 measure.

3 problema(s) / 3 problems
```

### Reglas

| ID de regla | Categoría | Severidad | Descripción |
| --- | --- | --- | --- |
| `rhythm.measure-duration` | `RHYTHM` | `ERROR` | Verifica que las duraciones de notas y silencios por voz coincidan con el compás activo (se omiten compases de anacrusa). |
| `ties.pitch-mismatch` | `TIES` | `WARNING` | Marca ligaduras de prolongación que conectan dos alturas escritas distintas. |
| `ties.unmatched` | `TIES` | `ERROR` | Marca inicios de ligadura de prolongación sin cierre correspondiente, o cierres sin inicio. |
| `slurs.unmatched` | `SLURS` | `ERROR` | Marca ligaduras de expresión sin cerrar o huérfanas. |
| `tuplets.unmatched` | `TUPLETS` | `ERROR` | Marca grupos irregulares sin cerrar o incompletos. |
| `structure.empty-measure` | `STRUCTURE` | `WARNING` | Marca compases sin notas ni silencios. |

### Pruebas

```bash
python -m unittest discover tests -v
```

### Licencia

El código original, las pruebas, los archivos de prueba y la documentación se dedican al dominio público bajo [CC0 1.0 Universal](LICENSE) ([resumen](https://creativecommons.org/publicdomain/zero/1.0/)).

Las dependencias externas (`lxml`, `colorama`) conservan sus respectivas licencias.

---

## English

Command-line linter for MusicXML scores. Checks measure durations, ties, slurs, tuplets, and empty measures using exact rational arithmetic.

### Requirements

- Python 3.12+

### Installation

```bash
git clone https://github.com/lorenhey/scorelint.git
cd scorelint
pip install -e .
```

Or with `uv`:

```bash
uv venv
uv pip install -e .
```

### Usage

```bash
scorelint lint demo.musicxml
scorelint lint demo.musicxml --format json
scorelint lint demo.musicxml --html-report report.html
scorelint rules
scorelint diff demo.musicxml demo2.musicxml
scorelint demo
```

Example output:

```text
demo.musicxml

warning  Part P1 M3 V1
ties.pitch-mismatch
Tie starts on written F#4 and ends on F4.

error  Part P1 M3 V1
slurs.unmatched
Slur (number 1) started but never closed.

error  Part P1 M1 V1
rhythm.measure-duration
Voice 1 contains 3/4 of notated duration in a 4/4 measure.

3 problema(s) / 3 problems
```

### Rules

| Rule ID | Category | Severity | Description |
| --- | --- | --- | --- |
| `rhythm.measure-duration` | `RHYTHM` | `ERROR` | Verifies that note and rest durations per voice match the active time signature (pickup measures are skipped). |
| `ties.pitch-mismatch` | `TIES` | `WARNING` | Flags ties connecting two different written pitches. |
| `ties.unmatched` | `TIES` | `ERROR` | Flags tie starts without a matching stop, or stops without a start. |
| `slurs.unmatched` | `SLURS` | `ERROR` | Flags unclosed or orphaned slurs. |
| `tuplets.unmatched` | `TUPLETS` | `ERROR` | Flags unclosed or incomplete tuplets. |
| `structure.empty-measure` | `STRUCTURE` | `WARNING` | Flags measures with no notes and no rests. |

### Tests

```bash
python -m unittest discover tests -v
```

### License

Original code, tests, fixtures, and documentation are dedicated to the public domain under [CC0 1.0 Universal](LICENSE) ([summary](https://creativecommons.org/publicdomain/zero/1.0/)).

External dependencies (`lxml`, `colorama`) keep their respective licenses.
