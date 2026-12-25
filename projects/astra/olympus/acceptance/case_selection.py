"""One list for the acceptance planner and the isolated browser harness."""
import argparse

CASES = ("pilot", "intake", "x02", "pressure", "pads", "energy", "berth", "water", "walk", "flight")


def select_cases(names):
    selected = set(names)
    unknown = selected - set(CASES) - {"operations"}
    if unknown:
        raise ValueError(f"未登记的浏览器专项 {sorted(unknown)}")
    if "operations" in selected:
        return CASES
    if "pressure" in selected:
        selected.add("pads")
    return tuple(k for k in CASES if k in selected)


def browser_args(argv=None):
    parser = argparse.ArgumentParser(description="可叠加专项，默认走全路网。", allow_abbrev=False)
    for name in (*CASES, "operations"):
        parser.add_argument("--" + name, dest="cases", action="append_const", const=name)
    return select_cases(parser.parse_args(argv).cases or ["walk"])
