# #297 独立disposition：旧差分不採用でclose支持、必要課題は継続

**条件付きで旧PR #297の不採用closeを支持する。OPEN維持は必要条件ではない。Issue #296は未完のまま保持する。** PRを閉じることと、本番排他設定を採用することを分ける。source削除・branch削除・研究停止・HOLD解除は含めない。

## 最新参照と根拠

2026-12-29 **01:51:41Z**、GitHub connectorのGETのみで確認：[PR #297](https://github.com/Koki-Minoda/badugi-app/pull/297) はOPEN/Draft、head `e3dc15d17dcca1135be0ec0b129349452c498cdd`、記録base `9ee9609bad95f4b555e2697fff3996cf889956ab`。実mainは `cf1b822ec985794ba0956112f27ca3a0518b8af1`。[Issue #296](https://github.com/Koki-Minoda/badugi-app/issues/296) はOPEN、既存Owner Codex/P1。

重要な訂正：旧PR同headの[CI 41377087627](https://github.com/Koki-Minoda/badugi-app/actions/runs/41377087627) は2026-11-02にcompleted/success（active run 0）。旧本文にあるcurrent-head CI pendingは現状を表さない。一方これは旧base/旧workflow定義の歴史的合格で、現在main・2e5・実scheduler競合・本番運用を検証した証拠ではない。

| 対象 | 現時点の評価 |
|---|---|
| 旧PR e3dc15d | 今回一括採用しない。dispatchだけをproduction groupへ入れる旧outer設計と「PR/pushは配備不可」の旧testは、main push配備が有効な現mainと整合しない。dispatch QA全体をlockする配置も新最小案とは異なる。必要な現行対策が残ることと、この旧差分を残すことは別。 |
| 最小候補2e5f34bb | 現main基準の4fileだけ。main push/dispatchと18QAを維持しdeploy job/nightlyの両policyをfalse/maxで共有。固定候補の別providerはcode/design blocking0。ただしlocal actionlint queue未対応FAILを保持し、native GitHub受入・18CI・実競合・本番設定承認は未完。採用済みではない。 |
| harmless QA証拠commit2aec96cf | 2e5直接子で2fixtureだけ、他tree一致を独立確認。QMは修正後sourceの参照固定/5POST予算/全default4blob/16local等を確認したが、別provider本文は240秒timeout、認証/最小診断成功後の許可済み縮小resumeも120秒timeout。実行approval未発行、push/dispatch/native試験0。 |

probeレビュー未成立は**source #297や2e5の欠陥の証明ではない**。認証/限度のpersistent障害や原因も断定しない。未完Gateを理由に旧PRを誤って「統合済み」「全課題完了」にしない。

## closeしても失わない条件

- 原head/tree/3file差分は既存B12 bundleとCUMULATIVE62保存証拠に含む。QMはbundle実SHA256、原head/treeを再照合。再restore/fsckを実行したとは記載しない。
- 2e5最小候補と2aec QA証拠commitはlocal worktree/branchを保持し、現head・tracked cleanを独立確認した。現在GitHubへpush済みという意味ではない。候補・fixture・materialization・review/timeout/local原logを削除せず、環境廃棄やbranch削除に先立ち別途保存する。
- rootがclose直前にhead/state/activeCI/既存依存を再照合し、保存参照・不採用理由・Issue296未完・次担当/解除条件を既存のcomment/journalへ残す。既存closure key/非原子的comment→close→journal手順を使い、失敗や想定外作用はblockし必要時reopenする。QMはGitHubへ投稿/closeしない。
- close後もIssue296がOPENであることをrootが照合する。旧PR本文の `Closes #296` を課題完了の根拠にしない。外部のclose-event依存/OPEN必須の作用は今回確認できていないため、rootの最終照合で見つかれば除外する。

以上を満たすなら、未採用の旧implementationをOPENのまま完成候補のように残す必要はない。これは必要な本番一貫性課題の放棄ではなく、**旧implementationの不採用と、別の未承認候補・未完Gateの保存**である。

## 次の担当・再開条件

既存担当はIssue296の **Codex/CTO技術責任**を維持、QMは独立Gate、Chiefは阻害要因と期限の追跡を続ける。新担当を引受済みと捏造しない。12月31日までに「旧PR不採用close済み/必要課題未完・担当・条件」を確定できるが、設定採用の完了時期は未確定。

再開には、AI担当が既存規約・許可された経路で固定probe sourceの有効な独立レビューを完遂し、実行承認後にnative構文/有限5run契約を確認することが必要。現時点で追加provider呼出しは許可されておらず、同nonce再dispatchも行わない。その後、実mainへ追従した最小製品候補の固定SHAで必要local/別provider/全18CIを揃え、本番排他設定の差分・影響・rollbackをCEO判断用に準備する。Humanに中間QA/debugを頼まず、未実施Gate免除も求めない。

Issue296を正本に、再開時は既存PR297のreopen/更新活用を先に検討し、重複起票を避ける。新本番設定承認は未取得。1月へ持ち越す場合も同Issueで必要性・阻害要因・次期限を更新する。

成果物参照：`fresh-github-snapshot.json`、`preservation-check.json`、既存9件hunk査定、`production-lock-review/queue-max-variant/qm-2e5f/QM-REVIEW.md`、`production-lock-contract-qa/qm-round2/QM-REVIEW.md`、`qm-round2/resume-once/RESUME-RESULT.md`。本査定のprovider追加呼出し/source編集/GitHub mutationは0。
