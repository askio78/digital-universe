"""Offline checks for the acceptance rules, without loading the ship or writing a record."""
import contextlib
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

import plan
from case_selection import browser_args, CASES


def cli(*args):
    with patch.object(sys, "argv", ["plan.py", *args]), contextlib.redirect_stdout(io.StringIO()) as out:
        plan.main()
    return json.loads(out.getvalue())


class Policy(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.groups, cls.owners = plan.read_table()
        cls.files = plan.paths()
        cls.graph = plan.dependency_graph(cls.files)
        cls.tests = {p.name[:-8] for p in cls.files.values() if p.name.endswith(".test.js")}

    def pick(self, *names, **kwargs):
        return plan.choose({plan.REL + name for name in names}, self.groups, self.owners, self.graph,
                           self.tests, **kwargs)

    def test_inventory(self):
        expected = {k for k in self.files if k.startswith(plan.REL) and k != plan.REL + "index.html"}
        self.assertEqual(set(self.owners), expected)
        for k, group in self.owners.items():
            with self.subTest(file=k):
                result = self.pick(k[len(plan.REL):])
                if k.endswith(".test.js"):
                    self.assertIn(Path(k).name[:-8], result["node"])
                else:
                    self.assertIn(group, result["direct"])
                    self.assertTrue(self.groups[group]["tests"].issubset(result["node"]))
                    if Path(k).stem in self.groups[group]["full"]:
                        self.assertEqual(result["scope"], "full")

    def test_nested_parts(self):
        for path, code in (("parts/bridge/panes.js", "FLAG"), ("parts/fore/airlocks.js", "ZEUS"),
                           ("runtime/motion.js", "NAV"), ("runtime/loop.js", "TIME"),
                           ("parts/crew/roster.js", "GAIA"), ("parts/model/intake.js", "HAD")):
            short = cli("--paths", path, "--json")
            self.assertEqual(short, cli("--paths", plan.REL + path, "--json"))
            self.assertEqual(short["direct"], [code])
            self.assertEqual(short["scope"], "full")
        for k in self.graph:
            if k.startswith(plan.REL) and not k.endswith(".test.js"):
                self.assertFalse([ref for ref in self.graph[k] if "/reviews/" in ref], k)

    def test_anchor(self):
        anchor = plan.history()[0]
        self.assertEqual((anchor["commit"], anchor["scope"]), (plan.BASE, "full"))
        self.assertEqual(sum(n.endswith(".test.js") for n in anchor["inputs"]), 92)
        self.assertEqual(len(anchor["evidence"]["browser"]), 10)

    def test_documentation_and_look(self):
        self.assertEqual(cli("--paths", "CURRENT.md", "docs/olympus/README.md", "--json")["scope"],
                         "no-runtime-change")
        self.assertEqual(self.pick("lighting.js")["direct"], ["LOOK"])
        self.assertFalse(self.pick("lighting.js")["geometry"])
        self.assertEqual(self.pick("index.html")["direct"], ["UI"])

    def test_device(self):
        result = self.pick("pilotDesk.js")
        self.assertEqual(result["scope"], "incremental")
        self.assertTrue({"W05", "B1", "HAD", "STOCK"}.issubset(result["related"]))
        self.assertIn("pilot", result["browser"])
        self.assertIn("crossLine", result["node"])
        self.assertNotIn("flight", result["browser"])
        self.assertIn("water", self.pick("pilotFlow.js")["browser"])
        self.assertIn("pilotClearance.py", self.pick("pilotRig.js")["geometry"])

    def test_direct_and_indirect(self):
        # A synthetic dependency isolates this rule from the current ship layout.
        graph = {"a.test.js": {"x"}, "b.test.js": {"y"}, "y": {"x"}}
        result = plan.choose({"x"}, {"X": dict(cases=set(), links=set(), tests=set(), full=set())},
                             {"x": "X"}, graph, {"a", "b"})
        self.assertEqual((result["node"], result["review"]), (["a"], ["b"]))

    def test_release_floor(self):
        result = self.pick("lighting.js", release="v0.45.0")
        self.assertTrue(plan.CORE.issubset(result["node"]))
        self.assertIn("pilot", result["browser"])
        self.assertIn("pilotRelease.py", " ".join(plan.commands(result)))
        self.assertEqual(result["scope"], "incremental")

    def test_forced_full(self):
        for f in ("powerSpec.js", "shipWatch.js", "pressure.js", "inventoryJournal.js",
                  "portStructure.js", "notRegistered.js"):
            self.assertEqual(self.pick(f)["scope"], "full")
        for risk in plan.RISKS:
            result = self.pick(risks=[risk])
            self.assertEqual(set(result["node"]), self.tests)
            self.assertEqual(tuple(result["browser"]), CASES)
            for required in ("--operations", "architecture.mjs", "topology.mjs", "test_workspace.py"):
                self.assertIn(required, " ".join(plan.commands(result)))
            self.assertFalse(result["review"])

    def test_medical_and_crew_release_coverage(self):
        for result in [self.pick("medicalDeck.js"), self.pick("gaiaDesk.js"),
                       self.pick(release="v0.49.0", count=4)]:
            commands = " ".join(plan.commands(result))
            for name in ["medicalRelease.py", "shaftRelease.py", "shaftMesh.mjs", "gaiaRelease.py", "medicalHandover.mjs"]:
                self.assertIn(name, commands)
        self.assertIn("egress.mjs", self.pick("medicalSpec.js")["geometry"])

    def test_transfer_coverage(self):
        for name in ("hangarCabin.js", "liftControl.js", "medicalPlant.js"):
            commands = " ".join(plan.commands(self.pick(name)))
            self.assertIn("liftMesh.mjs", commands)
            self.assertIn("liftRelease.py", commands)

    def test_refuge_coverage(self):
        for name in ("refugePlant.js", "refugeSupply.js"):
            commands = " ".join(plan.commands(self.pick(name)))
            self.assertIn("refugeMesh.mjs", commands)
            self.assertIn("refugeRelease.py", commands)

    def test_every_fifth_release(self):
        for n in range(1, 12):
            result = self.pick("pilotDesk.js", release=f"v0.{44+n}.0", count=n-1)
            self.assertEqual(result["scope"] == "full", n in (5, 10))
        self.assertEqual(self.pick(release="v0.49.0", count=2)["scope"], "full")
        self.assertEqual(self.pick(release="v0.46.3", count=4)["scope"], "full")

    def test_manual_include_and_invalid_cases(self):
        result = self.pick("pilotDesk.js", include=["HAD", "HAD"])
        self.assertTrue({"pilot", "intake", "x02"}.issubset(result["browser"]))
        with self.assertRaises(ValueError):
            self.pick(include=["bad"])
        with self.assertRaises(ValueError):
            plan.select_cases(["wrong"])

    def test_browser_switches(self):
        self.assertEqual(browser_args([]), ("walk",))
        self.assertEqual(browser_args(["--intake", "--pilot", "--pilot"]), ("pilot", "intake"))
        self.assertEqual(browser_args(["--pads", "--pressure"]), ("pressure", "pads"))
        self.assertEqual(browser_args(["--operations", "--water"]), CASES)
        self.assertEqual(browser_args(["--flight", "--berth", "--walk"]), ("berth", "walk", "flight"))
        with contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit):
            browser_args(["--pil"])

    def test_stage_or_preview_cannot_sign(self):
        for args in (["--since", "HEAD", "--release", "v0.45.0"],
                     ["--paths", "lighting.js", "--release", "v0.45.0", "--draft"],
                     ["--draft"], ["--release", "v0.44.0"]):
            with contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit):
                cli(*args)

    def test_inputs_and_draft(self):
        self.assertEqual(plan.changes({"a": 1, "b": 2, "c": 3}, {"b": 4, "c": 3, "d": 5}),
                         {"a", "b", "d"})
        # A scratch history verifies refusal of a pending/partial/broken record, even offline.
        major, minor, _ = plan.version(plan.history()[-1]["version"])
        tag = f"v{major}.{minor+1}.0"
        item = cli("--release", tag, "--draft")
        self.assertEqual(item["status"], "pending")
        self.assertFalse(item["plan"]["preview"])
        with tempfile.TemporaryDirectory() as temp:
            folder = Path(temp)
            for p in (plan.DOCS / "history").glob("v*.json"):
                (folder / p.name).write_bytes(p.read_bytes())

            def read():
                (folder / (tag + ".json")).write_text(json.dumps(item))
                return plan.history(folder)

            with self.assertRaises(ValueError):
                read()
            item.update(commit="1"*40, date="2026-12-25", status="passed")
            with self.assertRaises(ValueError):
                read()
            item["evidence"].update({k: "fixture" for k in plan.REQUIRED})
            item["plan"]["review"] = ["example"]
            with self.assertRaises(ValueError):
                read()
            item["evidence"]["review"]["example"] = "fixture"
            self.assertEqual(read()[-1]["version"], tag)
            original = item["plan"]["browser"]
            item["plan"]["browser"] = ["pilot"]
            old_scope = item["scope"]
            item["scope"] = item["plan"]["scope"] = "full"
            with self.assertRaises(ValueError):
                read()
            item["scope"] = item["plan"]["scope"] = old_scope
            item["plan"]["browser"] = original
            item["previous"] = "v0.0.0"
            with self.assertRaises(ValueError):
                read()


if __name__ == "__main__":
    unittest.main()
