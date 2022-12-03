import tempfile
import unittest
from pathlib import Path
from scorelint.parsers.musicxml import MusicXMLParser
from scorelint.report.html import generate_html_report
from scorelint.rules.engine import Context, Severity
from scorelint.rules.base import get_all_rules
from scorelint.cli import load_all_rules

class TestScorelintRules(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        load_all_rules()
        cls.rules = get_all_rules()
        cls.parser = MusicXMLParser()
        cls.fixtures_dir = Path(__file__).parent / "fixtures"

    def test_measure_duration_invalid(self):
        file_path = self.fixtures_dir / "measure_duration_invalid.musicxml"
        score = self.parser.parse(file_path)
        context = Context(score, config={})
        
        for rule_cls in self.rules:
            rule_cls().evaluate(context)
            
        rule_ids = [f.rule_id for f in context.findings]
        self.assertIn("rhythm.measure-duration", rule_ids)
        
        duration_finding = next(f for f in context.findings if f.rule_id == "rhythm.measure-duration")
        self.assertEqual(duration_finding.severity, Severity.ERROR)
        self.assertIn("contains 7/8 of notated duration in a 4/4 measure", duration_finding.message)

    def test_tie_pitch_mismatch(self):
        file_path = self.fixtures_dir / "tie_pitch_mismatch.musicxml"
        score = self.parser.parse(file_path)
        context = Context(score, config={})
        
        for rule_cls in self.rules:
            rule_cls().evaluate(context)
            
        rule_ids = [f.rule_id for f in context.findings]
        self.assertIn("ties.pitch-mismatch", rule_ids)
        
        tie_finding = next(f for f in context.findings if f.rule_id == "ties.pitch-mismatch")
        self.assertEqual(tie_finding.severity, Severity.WARNING)
        self.assertIn("Tie starts on written", tie_finding.message)

    def test_demo_file_findings(self):
        root_dir = Path(__file__).parent.parent
        file_path = root_dir / "demo.musicxml"
        score = self.parser.parse(file_path)
        context = Context(score, config={})
        
        for rule_cls in self.rules:
            rule_cls().evaluate(context)
            
        rule_ids = [f.rule_id for f in context.findings]
        self.assertIn("rhythm.measure-duration", rule_ids)
        self.assertIn("ties.pitch-mismatch", rule_ids)
        self.assertIn("slurs.unmatched", rule_ids)
        self.assertEqual(len(context.findings), 3)

    def test_html_report_editorial_table_and_escaping(self):
        root_dir = Path(__file__).parent.parent
        score = self.parser.parse(root_dir / "demo.musicxml")
        score.metadata.title = "Study <1> & Finale"
        context = Context(score, config={})
        for rule_cls in self.rules:
            rule_cls().evaluate(context)
        context.report(
            rule_id="text.test-escape",
            severity=Severity.INFO,
            message="Suspicious <script> & marker",
            location="Part <P1>"
        )

        with tempfile.TemporaryDirectory() as tmpdir:
            out_path = Path(tmpdir) / "report.html"
            generate_html_report(context, str(out_path))
            html_text = out_path.read_text(encoding="utf-8")

        self.assertIn("Study &lt;1&gt; &amp; Finale", html_text)
        self.assertIn("Suspicious &lt;script&gt; &amp; marker", html_text)
        self.assertIn("Part &lt;P1&gt;", html_text)
        self.assertNotIn("<script>", html_text)
        self.assertNotIn("border-left: 4px", html_text)
        self.assertIn("CC0 1.0 Universal", html_text)
        self.assertIn("<table>", html_text)

    def test_html_report_clean_score(self):
        root_dir = Path(__file__).parent.parent
        score = self.parser.parse(root_dir / "demo.musicxml")
        context = Context(score, config={})

        with tempfile.TemporaryDirectory() as tmpdir:
            out_path = Path(tmpdir) / "clean.html"
            generate_html_report(context, str(out_path))
            html_text = out_path.read_text(encoding="utf-8")

        self.assertIn("No structural or notational inconsistencies detected", html_text)
        self.assertNotIn("<table>", html_text)

if __name__ == '__main__':
    unittest.main()
