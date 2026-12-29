# Development parser advisory remediation — 2026-12-28

Related: [Issue #679](https://github.com/Koki-Minoda/badugi-app/issues/679).
Prepared by Codex Developer; independent QM review and Human CEO acceptance are separate.

Scope: this note records the isolated four-file security preparation
`e939701aa57c37ae957fbb2553385454674865e7`, later reused in combined candidate
`c598f93c8cc03b4907da75d8b4cff4f44414ebfe`. Its historical tier1/safety counts
below do not certify the combined candidate. Combination results and review
limitations are recorded in [the continuation report](https://github.com/Koki-Minoda/badugi-app/blob/771d23b4d7feaa9f394bd12d6dad9be067d62cd2/docs/ai/year-end-20261228/EXECUTION-CONTINUATION.md).

## Current integration scope

PR [#681](https://github.com/Koki-Minoda/badugi-app/pull/681) also includes a
separate mode-selection hitbox fix tracked in [#433](https://github.com/Koki-Minoda/badugi-app/issues/433):
remove hover translation/scaling from the button target while retaining its
color/shadow feedback and handlers. A stationary edge-pointer browser regression
checks geometry and normal navigation without force-click or extended timeouts.
The original CI click timeout is preserved; a geometry regression is not claimed
to reproduce that entire failure. The historical CSS hashes and test counts in
this note certify the isolated security preparation, not the combined UI change.
Final-head QA and independent review are tracked in #681. The #284 model-input
adoption HOLD and #417 physical-iPhone gate remain separate.

## Observed baseline

Base main: `43959429993f9d6cc7a1c6369b1b185a37852d55`.
The independent #502 preparation commit `750b8ed53503cdc9b9efa3e5110638ba7180ebcb`
retains that main dependency graph. Its first [CI run 52212093496](https://github.com/Koki-Minoda/badugi-app/actions/runs/52212093496)
failed dependency-security; that failure is retained.

On 2026-12-28, OSV found 0 advisories in 54 production packages and 2 in
403 complete-lock packages: `parse5@7.3.0` and `postcss-selector-parser@7.1.6`.
The active Research Lab checkout had no package/lock uncommitted differences.
Checked #17 (closed historical runtime triage), #111 (closed older CSS
advisories) and #409 (picomatch): none tracks these two new advisories.

## Change and official evidence

- [GHSA-wp8c-jm64-5g84](https://github.com/advisories/GHSA-wp8c-jm64-5g84):
  the reviewed advisory lists parse5 8.1.1 as fixed. Add an exact development
  override, retaining the existing jsdom range. Its required entities dependency
  changes from 6.0.1 to 9.0.0, which requires Node >=20.19.0.
- [GHSA-67xj-gfww-g738](https://github.com/advisories/GHSA-67xj-gfww-g738):
  update the existing selector-parser override to official fixed 7.1.8.
  Its removed cssesc dependency leaves the lock automatically. The advisory
  describes untrusted synchronous selector parsing; MGX's trusted build CSS use
  does not itself establish a browser runtime exposure.

All production package-lock records are byte-equivalent after parsing.
Within that isolated security delta, no audit suppression, source patch,
registry/model, application, or runtime package change is included. Production OSV audit remains 54/0; full lock becomes
402/0.

## Verification

- Developer reported an old-parse5 `RangeError: Invalid code point 1114112` on
  consecutive low surrogates and an old-selector-parser child exceeding a
  10-second bound during the original preparation. Those observations were in
  the original tool output; separate raw reproduction logs were not retained.
  They are not newly reproduced combined-head results. The fixed dependency
  document/fragment/jsdom and four bounded quadratic regression cases pass;
  retained combined-head logs are linked from the continuation report.
- Dependency security regressions: 11/11 on Node 22.24.0 (CI major version),
  including CommonJS jsdom 23.2.0 calling ESM parse5 8.1.1, template fragment
  operations and serialization. A retained run on combined head c598f93c
  passes the three new parser cases on Node 24.18.0; this is not full Node24
  product qualification. See the [receipt](https://github.com/Koki-Minoda/badugi-app/blob/771d23b4d7feaa9f394bd12d6dad9be067d62cd2/docs/ai/year-end-20261228/continuation-evidence/node24-parser-receipt.json).
- Local tier1: 396 files, 3016 passed / 1 existing skipped.
- Build passes; lint has 0 errors / 3 existing warnings.
- Generated CSS is byte-identical to baseline:
  `index-BVQ__a9u.css` SHA256
  `143df11ce37c6be8881695ca8fb2a16a68c724875a77a462156a90b5c371407e`,
  `ui-support-CGhC6wAc.css` SHA256
  `720decf79b8e9bfb85f11fbe2af9791c17c3a940f241bd72d55b2ae911730f31`.
- Game/RL safety passes: known bugs 50/50, one-hand 54/54, EV 65/65,
  RL safety 66/66. Exact-head remote CI results are linked from #679 after
  completion. Unperformed or still running checks are not PASS.

The full QA workflow on this feature branch cannot deploy: the existing deploy
job requires `github.ref == 'refs/heads/main'`. Do not dispatch it on main.

## Remaining gates and rollback

Independent QM review, completed same-head CI including backend security, and
Human CEO merge/release approval remain required. Node versions outside the
supported Node 22 CI configuration were not qualified; Node 18 compatibility is
not claimed. This development fix alone does not clear #417 physical iPhone QA,
MTT controller integration, model strength, learning-contract or promotion gates.

After adoption, a new combined #502 head must be tested and reviewed; results
from its original `750b8ed5` head do not certify a changed head. No current PR is
closed or rewritten here. Rollback is a reviewed revert of this isolated commit;
preserve CI and research evidence. No deployment or production configuration is
changed by this branch.
