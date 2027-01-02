"""Run the original 043/044 surveys against today's fitted neck.

The three review report files and both survey kernels remain immutable. Every result
is still compared at the original precision. A change in either the short
list of point pairs below or any other field is a failure.
"""
import hashlib
import importlib.util
import json
import math
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
REVIEWS = HERE.parents[1] / 'reviews'
HAD, POS = 'hades-043', 'poseidon-044'
DIGEST = {
    (POS, False): 'd6306145d737ab8213f8c1755803231f7370edff593c9f76d1f8d5bb22e69ebb',
    (HAD, False): 'b369ce55da1f68b07fbb9723a0e4afbdd0b79d3eb9c89038a69858ed69729f13',
    (HAD, True): '327799c44e0b17c1d81a97b13e8ff6f1351a2290c378679f4b40c826bcad0e14',
}


def reference(name, live=False):
    file = HERE / 'hades-clearances.json' if live else REVIEWS / name / 'clearances.json'
    raw = file.read_bytes()
    assert hashlib.sha256(raw).hexdigest() == DIGEST[name, live], file
    return json.loads(raw)


def check(data, name, live=False):
    old = reference(name, live)

    def pair(row, field, before, a, b, after, c, d):
        assert row[field] == before == round(math.dist(a, b), 4)
        assert after == round(math.dist(c, d), 4) and after > 2
        # Modify only a temporary expectation. The measurement and historical
        # report are never written. The survey has already run every limit.
        row[field] = after
    if name == POS:
        # X02 cap to head of the -Z quick release, now to saddle trim.
        p = (322.06, -8.81, -23.16)
        pair(old['rows']['branchRoot'], 'port24',
             16.5096, p, (322, -13.6632, -7.38),
             15.4441, p, (321.875, -13.68, -8.505))
    else:
        # The nearest quick release to the access bridge is now at X318.
        for rise in ('18', '24', '30'):
            pair(old['arch'][rise], 'people',
                 13.4205, (306, -10.8, -20.5), (306, -13.8038, -7.42),
                 11.9245, (318, -10.8, -20.5), (318, -13.8038, -8.96))
        if not live:
            # Only the unbuilt alternative gets a new minimum to L03. The
            # actual Hades B shell keeps its original measurement.
            pair(old['routes']['hull'], 'L03',
                 35.35, (315.6, -12.075, -42.15), (315.6, -12.075, -6.8),
                 35.28, (315.71, -19.45, -42.08), (315.71, -19.45, -6.8))
    for key in old:
        assert old[key] == data[key], (name, live, key, old[key], data[key])
    assert old == data, (name, live)


def survey(root, name, live=False):
    assert (name, live) in DIGEST
    spec = importlib.util.spec_from_file_location('approved', REVIEWS / name / 'audit.py')
    audit = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(audit)
    data = audit.survey(root, live) if name == HAD else audit.survey(root)
    check(data, name, live)
    print(name, 'active' if live else 'reference', 'original limits, 3 rises, entire report and L03 distances OK')


if __name__ == '__main__':
    assert sys.argv[1:] in ([HAD], [HAD, '--live'], [POS])
    with TemporaryDirectory() as tmp:
        survey(Path(tmp), sys.argv[1], '--live' in sys.argv)
