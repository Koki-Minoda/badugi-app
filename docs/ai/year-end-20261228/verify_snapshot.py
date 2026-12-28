"""Read-only integrity check for the dated PR inventory; never changes GitHub."""
import collections
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parent
inventory = json.loads((root / 'pr-inventory.json').read_text())
original = json.loads((root / 'open-pr-snapshot.json').read_text())
rows = inventory['rows']
assert len(rows) == inventory['count'] == len(original['prs'])
assert len({row['number'] for row in rows}) == len(rows)
assert {row['number'] for row in rows} == {pr['number'] for pr in original['prs']}
original_by_number = {pr['number']: pr for pr in original['prs']}
required = ['purpose', 'feature', 'fetched_at', 'head', 'base', 'main_sha',
            'public_release_sha', 'pr_delta', 'versus_main', 'updated_at',
            'dependencies', 'main_public_reflection', 'ci', 'unverified',
            'expected_user_value', 'classification', 'disposition_rationale',
            'owner_and_acceptance', 'next_action', 'deadline', 'forecast_and_basis']
for row in rows:
    assert row['classification'] in 'ABCDEF'
    assert all(key in row and row[key] is not None for key in required)
    original_pr = original_by_number[row['number']]
    assert row['head']['sha'] == original_pr['head']
    assert row['base']['sha'] == original_pr['base']
    assert row['draft'] == original_pr['draft']
    assert row['pr_delta']['files'] == original_pr['changed_files']
    assert row['main_sha'] == inventory['main_sha']
counts = collections.Counter(row['classification'] for row in rows)
assert inventory['counts'] == {key: counts[key] for key in 'ABCDEF'}
assert inventory['unclassified'] == 0
preservation = json.loads((root / '508-preservation-manifest.json').read_text())
bundle = (root / preservation['bundle']['path']).read_bytes()
assert hashlib.sha256(bundle).hexdigest() == preservation['bundle']['sha256']
assert len(bundle) == preservation['bundle']['bytes']
print(json.dumps({'rows': len(rows), 'counts': dict(counts), 'unclassified': 0,
                  'missing_or_extra': 0, 'duplicate': 0, 'bundle_sha256': 'verified'},
                 ensure_ascii=False))
