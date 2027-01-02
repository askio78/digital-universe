"""Read-only Olympus regression planning. A selection is never a test result."""
import argparse
import datetime
import hashlib
import json
import re
import shlex
import subprocess
from pathlib import Path

from case_selection import CASES, select_cases

HERE = Path(__file__).resolve().parent
SHIP = HERE.parent
ROOT = SHIP.parents[2]
DOCS = ROOT / "docs/olympus/acceptance"
ASTRA = ROOT / "projects/astra"
REL = "projects/astra/olympus/"
ANCHOR = "v0.44.0"
BASE = "72ca795f1f998aa924118635bbd133e5eb4d59cd"
REQUIRED = ("tested", "reused", "safety", "environment", "restore", "backup", "links", "limits")
GEOMETRY = set("ZEUS FRAME G01 M01 M02 R02 RING W05 W06 B1 P-01 FLOW ORE FORGE GAIA MED HAD PORT BERTH HGR DRIVE".split())
# The application has no imports from reviews/. Keep the independent test fixtures pinned.
BUILD = ("build-olympus.mjs", "package.json", "package-lock.json", "workbench/ship.js", "workbench/space.js",
         "workbench/program.mjs")
REFERENCES = ("reviews/space-206/survey.mjs", "reviews/crew-048/design.js", "reviews/gaia-048/design.js",
              "reviews/panorama-210/protection.js", "reviews/hades-043/baseline.js",
              "reviews/hades-043/plan.js", "reviews/poseidon-044/plan.js")
EXTERNAL = BUILD + REFERENCES
CORE = set("safety shipWatch powerLink pressure stores pilotLedger passages".split())
RISKS = {"shared": "公共系统", "structure": "重大结构或跨区边界",
         "milestone": "里程碑", "uncertain": "无法界定影响"}
REFERENCE = re.compile(r"""(?:from\s*|import\s*(?:\(\s*)?)['"](\.{1,2}/[^'"]+)['"]""")


def version(tag):
    if not re.fullmatch(r"v\d+\.\d+\.\d+", tag):
        raise ValueError("版本号格式应为 v0.45.0")
    return tuple(map(int, tag[1:].split(".")))


def read_table(path=DOCS / "modules.md"):
    groups, owners = {}, {}
    for line in path.read_text(encoding="utf8").splitlines():
        if not re.match(r"^\| [A-Z]", line):
            continue
        code, name, files, tests, links, cases, full = (s.strip() for s in line.strip("|").split("|"))
        if code in groups:
            raise ValueError(f"模块重复 {code}")
        row = {k: set() if s == "—" else set(s.split()) for k, s in
               zip(("files", "tests", "links", "cases", "full"), (files, tests, links, cases, full))}
        if not row["files"] or row["full"] - row["files"]:
            raise ValueError(f"无效模块或共享源 {code}")
        select_cases(row["cases"])
        groups[code] = row
        for field, suffix in (("files", ".js"), ("tests", ".test.js")):
            for stem in row[field]:
                key = REL + stem + suffix
                valid = r"[a-zA-Z0-9_-]+" if field == "tests" else r"(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+"
                if key in owners or not re.fullmatch(valid, stem):
                    raise ValueError(f"归属重复或文件名无效 {key}")
                owners[key] = code
    if not (GEOMETRY | {"UI", "NAV", "DC"}) <= groups.keys():
        raise ValueError("表内缺少已登记的空间或通行模块")
    for code, row in groups.items():
        if row["links"] - groups.keys() or code in row["links"] or row["cases"] - set(CASES):
            raise ValueError(f"关联编号无效 {code}")
    if not CORE <= {k for g in groups.values() for k in g["tests"]}:
        raise ValueError("缺少核心安全测试")
    return groups, owners


def paths():
    # Include untracked source files even when planning from an unpacked archive.
    files = [p for p in SHIP.rglob("*") if p.is_file() and p.suffix != ".md"
             and not {"acceptance", "node_modules", "__pycache__"}.intersection(p.relative_to(SHIP).parts)]
    files.extend(ASTRA / k for k in EXTERNAL if (ASTRA / k).is_file())
    return {p.relative_to(ROOT).as_posix(): p for p in sorted(files)}


def fingerprints(files):
    return {k: hashlib.sha256(p.read_bytes()).hexdigest() for k, p in files.items()}


def changes(before, after):
    return {k for k in before.keys() | after.keys() if before.get(k) != after.get(k)}


def history(folder=DOCS / "history"):
    records = []
    for p in sorted(folder.glob("v*.json"), key=lambda p: version(p.stem)):
        item = json.loads(p.read_text(encoding="utf8"))
        if item["version"] != p.stem or item["status"] != "passed" or not re.fullmatch("[0-9a-f]{40}", item["commit"]):
            raise ValueError(f"验收未确认或提交不完整 {p.name}")
        if not item.get("evidence") or not item.get("inputs") or not all(
                re.fullmatch("[0-9a-f]{64}", h) for h in item["inputs"].values()):
            raise ValueError(f"缺少验收依据 {p.name}")
        datetime.date.fromisoformat(item["date"])
        if not records:
            if (item["version"] != ANCHOR or item["commit"] != BASE or item.get("previous") or
                    item["evidence"].get("tests") != 92 or len(item["inputs"]) != 263):
                raise ValueError("V0.44.0 基线不完整")
        else:
            plan = item["plan"]
            if (plan["preview"] or plan["release"] != item["version"] or
                    plan["reference"] != item["previous"] or plan["scope"] != item["scope"] or
                    not plan["core"] or not CORE.issubset(plan["node"]) or "pilot" not in plan["browser"] or
                    set(plan["changed"]) != changes(records[-1]["inputs"], item["inputs"])):
                raise ValueError(f"发布计划与实装不符 {p.name}")
            tests = {Path(k).name[:-8] for k in item["inputs"] if k.endswith(".test.js")}
            cases = set(plan["available_cases"])
            if (not set(plan["node"]) <= tests or not set(plan["browser"]) <= cases or
                    (plan["reasons"] and item["scope"] != "full") or
                    (item["scope"] == "full" and (tests != set(plan["node"]) or
                                                  cases != set(plan["browser"])))):
                raise ValueError(f"测试清单或完整验收范围不符 {p.name}")
            proof = item["evidence"]
            if not all(str(proof.get(k) or "").strip() for k in REQUIRED):
                raise ValueError(f"缺少实测、复用、限制或恢复记录 {p.name}")
            if any(not str(proof.get("review", {}).get(k) or "").strip() for k in plan["review"]):
                raise ValueError(f"间接关联尚未判定 {p.name}")
        if item["scope"] not in ("incremental", "full"):
            raise ValueError(f"未登记验收范围 {p.name}")
        if (len(records) % 5 == 0 or periodic(p.stem)) and item["scope"] != "full":
            raise ValueError(f"缺少计划性完整验收 {p.name}")
        if records and item.get("previous") != records[-1]["version"]:
            raise ValueError(f"验收记录未衔接 {p.name}")
        records.append(item)
    if not records:
        raise ValueError("缺少 V0.44.0 正式验收基线")
    return records


def periodic(tag):
    major, minor, patch = version(tag)
    return major == 0 and minor >= 49 and (minor - 44) % 5 == 0 and patch == 0


def stage_diff(ref, accepted):
    # Only a verified checkpoint can narrow a construction stage, never a release.
    def git(*args):
        return subprocess.check_output(["git", *args], cwd=ROOT).decode("utf8")
    commit = git("rev-parse", "--verify", "--end-of-options", ref + "^{commit}").strip()
    git("merge-base", "--is-ancestor", accepted, commit)
    git("merge-base", "--is-ancestor", commit, "HEAD")
    scope = [REL, *("projects/astra/" + k for k in EXTERNAL)]
    names = git("diff", "--no-renames", "--name-only", "-z", commit, "--", *scope)
    names += git("ls-files", "-o", "--exclude-standard", "-z", "--", *scope)
    return {k for k in names.split("\0") if k and not k.endswith(".md") and not k.startswith(REL + "acceptance/")}


def dependency_graph(files):
    # Relative imports in current sources and tests. No JS evaluation, no build.
    dependencies = {}
    for k, p in files.items():
        if p.suffix not in (".js", ".mjs"):
            continue
        refs = set()
        for ref in REFERENCE.findall(p.read_text(encoding="utf8")):
            path = (p.parent / ref).resolve()
            if not path.is_relative_to(ROOT) or path.relative_to(ROOT).as_posix() not in files:
                raise ValueError(f"未纳入的引用 {k} → {ref}，先补依赖或完整复核")
            refs.add(path.relative_to(ROOT).as_posix())
        dependencies[k] = refs
    return dependencies


def impacted_tests(changed, graph):
    affected = set(changed)
    while True:
        more = {k for k, refs in graph.items() if refs & affected} - affected
        if not more:
            return {Path(k).name[:-8] for k in affected if k.endswith(".test.js")}
        affected.update(more)


def choose(changed, groups, owners, graph, available, release=None, count=0, risks=(), include=()):
    # The engineering graph and tests that import an edited file are mandatory.
    # A transitive import alone (e.g. hull -> dock -> lighting) needs review.
    reasons = [RISKS[r] for r in risks]
    if release and (periodic(release) or (count + 1) % 5 == 0):
        reasons.append("计划性第五版")
    direct, tests, cases = set(include), set(), set()
    if direct - groups.keys():
        raise ValueError(f"未知模块 {sorted(direct - groups.keys())}")
    for key in sorted(changed):
        if key == REL + "index.html":
            direct.add("UI")
        elif key not in owners:
            reasons.append("共享或未登记输入 " + key)
        elif key.endswith(".test.js"):
            tests.add(Path(key).name[:-8])
        else:
            code = owners[key]
            direct.add(code)
            # Moving an adopted part into the application must not loosen its full-test requirement.
            if key.startswith(REL + "parts/") or key[len(REL):-3] in groups[code]["full"]:
                reasons.append("共享实现 " + key)
    for code in direct:
        cases.update(groups[code]["cases"])
    related = {c for g in direct for c in groups[g]["links"]} - direct
    for code in direct | related:
        tests.update(groups[code]["tests"])
    for key, refs in graph.items():
        if key.endswith(".test.js") and refs & changed:
            tests.add(Path(key).name[:-8])
    if release:
        tests.update(CORE)
        cases.add("pilot")  # residence, both airlocks, physical return, isolation, off-station work
    if reasons:
        tests = set(available)
        cases = set(CASES)
    review = (impacted_tests(changed, graph) & available) - tests
    if not tests <= available:
        raise ValueError("缺失选中的测试 " + str(sorted(tests - available)))
    # Static clearances depend on a changed layout or envelope, not on desk labels.
    stems = {Path(k).stem for k in changed}
    layout = (set(include) & GEOMETRY) | {owners[k] for k in changed if k in owners and Path(k).stem in {
        "fold09", "processWing", "stock11", "stockRig", "depotHall",
        "frontLimits", "frontSequence", "frontCarrier", "frontTraffic", "frontPose", "frontRig",
        "medicalSpec", "medicalDeck", "oreRig", "oreSpec", "flowRig", "flowSpec", "crewWay", "crossRig", "crossLine", "returnRoutes", "waterStation", "poseidon",
        "pilotRig", "pilotSpec", "hades", "hadesSpec", "hadesRig", "hadesTransit",
        "hadesInterior", "hadesModel", "port", "portStructure", "portCabins", "portTransit",
        "fleet", "fleetModel", "harbour", "harbourModel", "berthEnvelope", "berthRig",
        "berthSpec", "hangars", "hangarModel", "rotation", "loop", "hull", "keel"}}
    if stems & {"pilotLedger", "pilotFlow", "poseidon"}:
        cases.add("water")
    geometry = set()
    if reasons or layout:
        geometry.add("pilotClearance.py")
    if reasons or layout & {"ORE", "HAD", "B1", "G01", "PORT", "BERTH", "FRAME", "HGR"}:
        geometry.add("portSurvey.py hades-043 --live")
    if reasons or (direct & {"DC", "NAV"}) or layout & {"G01", "HAD", "HGR", "PORT", "RING", "MED"}:
        geometry.add("egress.mjs")
    if reasons:
        geometry.update(["portSurvey.py hades-043", "portSurvey.py poseidon-044"])
    scope = "full" if reasons else "incremental" if changed or release or include else "no-runtime-change"
    return dict(scope=scope, reasons=reasons, changed=sorted(changed), direct=sorted(direct),
                related=sorted(related), review=sorted(review), node=sorted(tests), browser=list(select_cases(cases)),
                geometry=sorted(geometry), release=release, core=bool(release or reasons))


def commands(result):
    """Commands are suggestions for an already prepared, isolated test environment."""
    lines = []
    if result["node"]:
        files = shlex.join(["./" + k + ".test.js" for k in result["node"]])
        lines.append(f'(set -e; cd {REL}; for f in {files}; do node "$f"; done)')
    if result["scope"] == "full":
        lines.append(f"node --experimental-vm-modules {REL}acceptance/architecture.mjs")
        lines.append(f"node {REL}acceptance/topology.mjs")
        lines.append(f"python3 -B {REL}acceptance/test_workspace.py")
    for name in result["geometry"]:
        if name == "egress.mjs":
            lines.append("node " + REL + "acceptance/" + name)
        else:
            prefix = "projects/astra/reviews/" if "/" in name else REL + "acceptance/"
            lines.append("python3 -B " + prefix + name)
    if result["browser"]:
        cases = ["operations"] if result["scope"] == "full" else result["browser"]
        lines.append(f"python3 -B {REL}acceptance/walk.py " + " ".join("--" + k for k in cases))
    if result["core"]:
        lines.append(f"python3 -B {REL}acceptance/pilotRelease.py")
    impacted = set(result["direct"]) | set(result["related"])
    for code, script in (("FLOW", "flow"), ("ORE", "ore"), ("FORGE", "forge"),
                         ("GAIA", "gaia"), ("MED", "medical")):
        if result["core"] or code in impacted:
            lines.append(f"python3 -B {REL}acceptance/{script}Release.py")
    if result["core"] or "MED" in impacted:
        lines.append(f"node {REL}acceptance/frontMesh.mjs")
        lines.append(f"python3 -B {REL}acceptance/frontRelease.py")
        lines.append(f"node {REL}acceptance/medicalHandover.mjs")
        lines.append(f"node {REL}acceptance/shaftMesh.mjs")
        lines.append(f"python3 -B {REL}acceptance/shaftRelease.py")
    if result["core"] or {"HGR", "MED"} & impacted:
        lines.append(f"node {REL}acceptance/liftMesh.mjs")
        lines.append(f"python3 -B {REL}acceptance/liftRelease.py")
    if result["core"] or "G01" in impacted:
        lines.append(f"node {REL}acceptance/bypassMesh.mjs")
        lines.append(f"python3 -B {REL}acceptance/bypassRelease.py")
    if result["core"] or "HAD" in impacted:
        lines.append(f"node {REL}acceptance/refugeMesh.mjs")
        lines.append(f"python3 -B {REL}acceptance/refugeRelease.py")
    if result["core"] or "EVA" in impacted:
        lines.append(f"node {REL}acceptance/evaMesh.mjs")
        lines.append(f"python3 -B {REL}acceptance/evaRelease.py")
    if result["core"] or {"CARGO", "B1", "STOCK", "R02"} & impacted:
        lines.append(f"node {REL}acceptance/stockMesh.mjs")
        lines.append(f"python3 -B {REL}acceptance/stockRelease.py")
    if result["core"] or "DRIVE" in impacted:
        lines.append(f"node {REL}acceptance/serviceMesh.mjs")
        lines.append(f"python3 -B {REL}acceptance/serviceRelease.py")
    if result["core"] or {"PORT", "BERTH"} & impacted:
        lines.append(f"node {REL}acceptance/harbourMesh.mjs")
        lines.append(f"python3 -B {REL}acceptance/harbourRelease.py")
    passage = {"PORT", "BERTH", "B1", "FLAG", "DC", "NAV", "GRID", "MED", "HGR",
               "G01", "GAIA", "HAD", "EVA", "DRIVE", "RING", "R02", "STOCK", "P-01"}
    if result["core"] or passage & impacted:
        lines.append(f"node {REL}acceptance/fleetPassage.mjs")
    if result["core"] or "FLAG" in impacted:
        lines.append(f"node {REL}acceptance/bridgeMesh.mjs")
        lines.append(f"python3 -B {REL}acceptance/bridgeRelease.py")
        lines.append(f"python3 -B {REL}acceptance/flagshipRelease.py")
        lines.append(f"python3 -B {REL}acceptance/flagWalk.py")
        lines.append(f"python3 -B {REL}acceptance/holoRelease.py")
        lines.append(f"python3 -B {REL}acceptance/armourRelease.py")
        lines.append(f"node {REL}acceptance/flagClearance.mjs")
        lines.append(f"node {REL}acceptance/flagSkin.mjs")
    if result["core"] or {"FLAG","DRIVE"} & set(impacted):
        lines.append(f"python3 -B {REL}acceptance/moduleRelease.py")
    if result["core"] or "ZEUS" in impacted:
        for name in ("zeus", "closeout", "fore"):
            lines.append(f"python3 -B {REL}acceptance/{name}Release.py")
    return lines


def main():
    parser = argparse.ArgumentParser(allow_abbrev=False, description="只读选测。默认比对上次验收输入，不执行测试，不签发记录。")
    parser.add_argument("--release", type=str.lower, metavar="v0.47.0", help="正式发布前核对，必含核心安全及恢复")
    parser.add_argument("--risk", action="append", choices=RISKS, default=[], help="可叠加主动升级原因")
    parser.add_argument("--include", action="append", default=[], metavar="ID", help="追加受影响模块和场景，可重复")
    src = parser.add_mutually_exclusive_group()
    src.add_argument("--since", metavar="SHA", help="仅施工阶段，使用已验证的祖先提交")
    src.add_argument("--paths", nargs="+", help="按指定源码路径预演，不能用于签发")
    fmt = parser.add_mutually_exclusive_group()
    fmt.add_argument("--json", action="store_true", help="显示文件和命令明细")
    fmt.add_argument("--draft", action="store_true", help="导出待核验的正式版记录模板至标准输出")
    args = parser.parse_args()
    if args.since and args.release:
        parser.error("发布必须从上一正式验收版本比对，不能只看最后阶段")
    if args.draft and (not args.release or args.paths):
        parser.error("仅实际发布范围可生成待核验草稿")
    groups, owners = read_table()
    records = history()
    last = records[-1]
    if args.release and version(args.release) <= version(last["version"]):
        parser.error("目标必须晚于最近通过的运行版")
    files = paths()
    # JS and JS test inventories must be exhaustive. An unknown file cannot be silently reused.
    known = {REL + "index.html", *("projects/astra/" + f for f in EXTERNAL)}
    unassigned = files.keys() - owners.keys() - known
    missing = (owners.keys() | known) - files.keys()
    if missing:
        parser.error(f"输入不全或依赖表已过时，禁止复用 {sorted(missing)}")
    snapshot = fingerprints(files)
    if args.paths:
        changed = set()
        for k in args.paths:
            if k.endswith(".md") or k.startswith(("docs/", REL + "acceptance/")):
                continue
            changed.add(REL + k if "/" not in k or k.startswith(("parts/", "runtime/")) else k)
    elif args.since:
        changed = stage_diff(args.since, last["commit"])
    else:
        changed = changes(last["inputs"], snapshot)
    changed.update(unassigned)
    available = {p.name[:-8] for p in files.values() if p.name.endswith(".test.js")}
    result = choose(changed, groups, owners, dependency_graph(files), available, args.release,
                    len(records) - 1, args.risk, args.include)
    result.update(reference=args.since or last["version"], preview=bool(args.paths),
                  available_cases=list(CASES), commands=commands(result))
    if args.draft:
        if unassigned:
            parser.error("存在未登记的源码，请先更新模块依赖表")
        proof = {k: "" for k in REQUIRED}
        proof["review"] = {k: "" for k in result["review"]}
        item = dict(version=args.release, previous=last["version"], status="pending", commit="",
                    date="", scope=result["scope"], evidence=proof, plan=result, inputs=snapshot)
        print(json.dumps(item, indent=2, ensure_ascii=False))
    elif args.json:
        print(json.dumps(result, indent=2, ensure_ascii=False))
    else:
        labels = {"full": "全舰完整验收", "incremental": "增量验收", "no-runtime-change": "无运行输入差异"}
        print("预演" if args.paths else "选测", result["reference"], "→", args.release or "施工阶段",
              labels[result["scope"]], "· 尚未执行")
        for key, title in (("reasons", "升级"), ("direct", "改动"), ("related", "关联")):
            if result[key]:
                print(title, "、".join(result[key]))
        print(f"{len(result['node'])}/{len(available)} 个 Node 测试，"
              f"{len(result['browser'])}/{len(CASES)} 个浏览器场景。--json 查看命令。")
        if result["review"]:
            print(f"另有 {len(result['review'])} 个仅间接引用的测试待判定，未自动签为可复用。")
        if result["core"]:
            print("须核核心安全、现场实走、成品与备份恢复。")
        if changed or args.include or result["core"]:
            print("另按实际变更核对界面、物理接口和工况。共享、结构、里程碑或影响不明时加 --risk。")
        else:
            print("档案、评审或工具变更单独核验。")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, TypeError, AttributeError, OSError, subprocess.CalledProcessError) as exc:
        raise SystemExit(f"不能安全复用，请核对记录与输入或升级完整验收。{exc}") from exc
