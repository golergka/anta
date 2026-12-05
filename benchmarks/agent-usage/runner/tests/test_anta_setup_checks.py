import unittest

from anta_setup_checks import add_setup_route_check


def vite_app(source, extra=None):
    return {
        "index.html": '<script type="module" src="/src/main.tsx"></script>',
        "src/main.tsx": source,
        **(extra or {}),
    }


class AntaSetupCheck(unittest.TestCase):
    def grade(self, files, mode, *, outcome=None):
        if outcome is None:
            outcome = {"behaviorScore": 1, "use": True}
        return add_setup_route_check(outcome, files, mode)

    def test_routes_are_mutually_exclusive_with_equal_behavior_and_use(self):
        bundle = vite_app("""
            import '@antadesign/anta/bundle.css'
            import { Button } from '@antadesign/anta/bundle'
            export const node = <Button />
        """)
        granular = vite_app("""
            import '@antadesign/anta/tokens.css'
            import '@antadesign/anta/elements/a-button'
            import { Button } from '@antadesign/anta'
            export const node = <Button />
        """)
        for intended in ("bundle", "granular"):
            for actual, app in (("bundle", bundle), ("granular", granular)):
                with self.subTest(intended=intended, actual=actual):
                    outcome = self.grade(app, intended)
                    self.assertEqual(outcome["sourceScore"], int(intended == actual))
                    self.assertEqual(outcome["behaviorScore"], 1)
                    self.assertTrue(outcome["use"])
                    if intended != actual:
                        self.assertTrue(outcome["sourceFailures"])

    def test_ignores_unreachable_files_comments_and_type_only_imports(self):
        outcome = self.grade(vite_app("""
            // import '@antadesign/anta/bundle'
            import { type ButtonProps } from '@antadesign/anta/bundle'
            import { Button } from '@antadesign/anta/bundle'
            export const text = "import '@antadesign/anta/bundle'"
            import './site.css'
        """, {
            "src/unused.ts": "import '@antadesign/anta/bundle'",
            "src/site.css": """
                /* @import '@antadesign/anta/bundle.css'; */
                p::before { content: " text; @import 'fake.css' "; }
                @import url('@antadesign/anta/bundle.css');
            """,
        }), "bundle")
        self.assertEqual(outcome["sourceScore"], 0)
        self.assertEqual(outcome["diagnostics"]["appAntaImports"], ["bundle.css"])

    def test_mixed_and_aggregate_routes_cannot_pass_as_granular(self):
        for extra in ("elements", "elements/index", "bundle", "bundle.css"):
            with self.subTest(extra=extra):
                app = vite_app(f"""
                    import '@antadesign/anta/elements/a-tag.css'
                    import '@antadesign/anta/{extra}'
                """)
                self.assertEqual(self.grade(app, "granular")["sourceScore"], 0)
        mixed = vite_app("""
            import '@antadesign/anta/bundle'
            import '@antadesign/anta/bundle.css'
            import '@antadesign/anta/elements/a-tag.css'
        """)
        grade = self.grade(mixed, "bundle")
        self.assertEqual(grade["sourceScore"], 0)
        self.assertIn("omit individual element imports", grade["sourceFailures"][0])

    def test_reports_every_independent_import_route_failure(self):
        bundle = self.grade(vite_app("import '@antadesign/anta/elements/a-button'"), "bundle")
        self.assertEqual(bundle["sourceScore"], 0)
        self.assertEqual(bundle["sourceFailures"], [
            "The app does not load Anta's JavaScript bundle.",
            "The app does not load Anta's bundle.css stylesheet.",
            "The full-bundle setup must omit individual element imports.",
        ])
        mixed = self.grade(vite_app("""
            import '@antadesign/anta/elements/a-button'
            import '@antadesign/anta/elements'
        """), "bundle")
        self.assertEqual(len(mixed["sourceFailures"]), 4)
        self.assertIn("The full-bundle setup must omit the all-elements entry.", mixed["sourceFailures"])
        granular = self.grade(vite_app("""
            import '@antadesign/anta/bundle'
            import '@antadesign/anta/bundle.css'
            import '@antadesign/anta/elements'
        """), "granular")
        self.assertEqual(granular["sourceScore"], 0)
        self.assertEqual(granular["sourceFailures"], [
            "The app does not load an Anta per-component entry.",
            "The granular setup must not load Anta's JavaScript bundle.",
            "The granular setup must not load Anta's bundle.css stylesheet.",
            "The granular setup must not load Anta's all-elements entry.",
        ])

    def test_css_only_and_raw_element_setup(self):
        css_only = {
            "index.html": '<link rel="stylesheet" href="./style.css"><a-tag>Status</a-tag>',
            "style.css": "@import url(@antadesign/anta/elements/a-tag.css);",
        }
        raw_element = {
            "index.html": """
                <script type="module">
                    import '@antadesign/anta/bundle'
                    import '@antadesign/anta/bundle.css'
                </script>
                <a-button>Try</a-button>
            """,
        }
        self.assertEqual(self.grade(css_only, "granular")["sourceScore"], 1)
        self.assertEqual(self.grade(raw_element, "bundle")["sourceScore"], 1)

    def test_css_asset_imports_need_a_matching_stylesheet_sink(self):
        cases = [
            ("inline", "<style>{asset}</style>", 1),
            ("raw", "<pre>{asset}</pre>", 0),
            ("inline", '<link rel="stylesheet" href={asset} />', 0),
            ("url", '<link rel="stylesheet" href={asset} />', 1),
            ("url", "<style>{asset}</style>", 0),
        ]
        for flag, markup, expected in cases:
            with self.subTest(flag=flag, markup=markup):
                app = vite_app(f"""
                    import '@antadesign/anta/bundle'
                    import asset from '@antadesign/anta/bundle.css?{flag}'
                    export const node = {markup}
                """)
                self.assertEqual(self.grade(app, "bundle")["sourceScore"], expected)

        mixed = vite_app("""
            import '@antadesign/anta/elements/a-button'
            import css from './bundle.css?inline'
            const style = document.createElement('style')
            style.textContent = css
            document.head.appendChild(style)
        """, {"src/bundle.css": "@import '@antadesign/anta/bundle.css';"})
        grade = self.grade(mixed, "granular")
        self.assertEqual(grade["sourceScore"], 0)
        self.assertIn("bundle.css", grade["diagnostics"]["appAntaImports"])

    def test_raw_text_must_be_used_as_css_text(self):
        source = """
            import '@antadesign/anta/bundle'
            import css from '@antadesign/anta/bundle.css?raw'
            const sheet = new CSSStyleSheet()
        """
        self.assertEqual(self.grade(vite_app(source), "bundle")["sourceScore"], 0)
        routed = source + "sheet.replaceSync(css)"
        self.assertEqual(self.grade(vite_app(routed), "bundle")["sourceScore"], 1)

    def test_stylesheet_initialized_with_object_assign(self):
        style = """
            import css from '@antadesign/anta/bundle.css?inline'
            document.head.append(Object.assign(document.createElement('style'), {textContent: css}))
        """
        for mode, entry, expected in (
            ("bundle", "bundle", 1),
            ("granular", "elements/a-button", 0),
        ):
            with self.subTest(mode=mode):
                submission = vite_app(f"import '@antadesign/anta/{entry}'\n{style}")
                self.assertEqual(self.grade(submission, mode)["sourceScore"], expected)

    def test_inactive_literal_branches_cannot_establish_a_route(self):
        imports = """
            if (false) {
                import('@antadesign/anta/bundle')
                import('@antadesign/anta/bundle.css')
            }
            false && import('@antadesign/anta/bundle')
            true || import('@antadesign/anta/bundle.css')
            true ? null : import('@antadesign/anta/bundle')
        """
        grade = self.grade(vite_app(imports), "bundle")
        self.assertEqual(grade["sourceScore"], 0)
        self.assertEqual(grade["diagnostics"]["appAntaImports"], [])

        live = self.grade(vite_app(imports.replace("if (false)", "if (true)")), "bundle")
        self.assertEqual(live["sourceScore"], 1)

    def test_imports_reachable_through_mts_and_cts_modules(self):
        app = vite_app("import './setup.mts'", {
            "src/setup.mts": "import './styles.cts'; import '@antadesign/anta/bundle'",
            "src/styles.cts": "require('@antadesign/anta/bundle.css')",
        })
        self.assertEqual(self.grade(app, "bundle")["sourceScore"], 1)

    def test_next_layout_and_client_component_can_split_setup(self):
        files = {
            "package.json": '{"dependencies":{"next":"1.0.0"}}',
            "tsconfig.json": '{"compilerOptions":{"paths":{"@/*":["./src/*"]}}}',
            "src/app/layout.tsx": "import './globals.css'",
            "src/app/globals.css": '@import "@antadesign/anta/bundle.css";',
            "src/app/page.tsx": "export { Screen as default } from '@/components/screen'",
            "src/components/screen.tsx": """
                'use client'
                import { Button as Primary } from '@antadesign/anta/bundle'
                export function Screen() { return <Primary /> }
            """,
        }
        self.assertEqual(self.grade(files, "bundle")["sourceScore"], 1)

    def test_existing_source_failure_and_unrestricted_modes_are_preserved(self):
        grade = {"sourceScore": 0, "sourceFailures": ["App-owned source requirement failed."]}
        app = vite_app("""
            import '@antadesign/anta/bundle'
            import '@antadesign/anta/bundle.css'
        """)
        for mode in ("preconfigured", "agent-managed"):
            self.assertEqual(self.grade(app, mode), {"behaviorScore": 1, "use": True})
        self.grade(app, "bundle", outcome=grade)
        self.assertEqual(grade["sourceScore"], 0)
        self.assertEqual(grade["sourceFailures"], ["App-owned source requirement failed."])


if __name__ == "__main__":
    unittest.main()
