# #284 統合実行 — 2026-12-28

**最新現況: 17:22:32 JST** — [current-state overlay](CURRENT-STATE-20261228T082232Z.md)を優先。#284 Draft/HOLD、#681 CI未合格。以下の旧取得値は履歴として保持。

Status: PR更新・レビュー完了、GitHub QA進行中。main統合/本番配備はまだ0。

## 実装と現時点の正本

既存[#284](https://github.com/Koki-Minoda/badugi-app/pull/284)を再利用し、元head8d1470の履歴を保全した通常mergeで現mainへ追従。security前提と文書来歴の修正を加え、最終head **467d7cb33440c3c16f9a9fc4fe5a69f41cde88d0** をguarded pushしremote一致を確認した。新PR/force-push/rebase/branch削除は0。元snapshotのheadは履歴証拠であり、現在headとして扱わない。

main43959429比6files、191追加/30削除。Draw観測がcollected pot＋未回収street betsを反映し、明示snapshot totalを二重加算しない。dev parser修正を含み、production lock58pathは不変。機能5filesは先行c598f93cと同blob、説明doc1fileは元e939実績とc598実績のscope・旧raw未保存の限界を明確化した。[履歴/差分証拠](integration-284-20261228/preparation-receipt.json)。

12/28 **16:22:32 JST** の全open PR再取得は64件、Draft63/Ready1、新規/消滅0、元64件からhead変更は#284のみ。[全件現況](integration-284-20261228/current-open-prs.json)。A3/B12/C2/D44/E3/F0/未分類0の分類は維持。旧台帳は元の取得時刻とSHAを保全し、#284の現在値は本報告/実PRを優先する。

## 最終headで実行した検証とレビュー

- Node22.24、tier1 **396files/3018pass/1既存skip**、safety **50/54/65/68**、parser **11pass**、lint/build/ONNX/diff検査成功。[9step receipt](integration-284-20261228/qa/prechecks.json)、[件数と内部raw hash](integration-284-20261228/qa/counts-and-raw-hashes.json)。
- 独立QMコンテキストが**35状態151assertions**を最終headで再実行し成功。旧c598実行の転記ではない。[QM記録](integration-284-20261228/qm/QM-FINAL-HEAD-REVIEW.md)、[原結果](integration-284-20261228/qm/draw-pot-final-independent-result.json)。
- 別providerの既存Claude CLI/Sonnet4.6要求・OAuth・tools/MCP無効で6file最終レビュー、**コードblocking0/文書blocking0**。元doc指摘を解消。初回timeoutも保存し、未生成をPASSとしていない。[provider本文](integration-284-20261228/qm/provider-final-review.md)、[receipt](integration-284-20261228/qm/provider-final-receipt.json)。本文表示の行末空白だけを正規化し、保存時原byteは同名.gzで保全。内部CLI処理にHaiku名もあり、全内部処理をSonnetだけとはしない。
- Draft解除済み。GitHub正式reviewを自己approveする代わりに、異なるproviderの判断と元証拠を明記した。モデル正式採用/強度/実EV/Coach認定は本件の成果にしない。

## GitHub QAとSHAの区別

[run52244822910](https://github.com/Koki-Minoda/badugi-app/actions/runs/52244822910) はこのPR head467d7cb3に紐づくPR workflow。**16:25:25 JST取得時10QA成功、失敗0、全18scopeは未完**。[時刻付きsnapshot](integration-284-20261228/github-progress.json)。旧run/旧headの成功を今回へ転記しない。

Actions標準checkoutは `refs/pull/284/merge` の **1f988d7aa0b4e0f258f403232d35596d5c0b0c66**。run head467d7cb3、実checkout1f988d7、将来のmain merge commit、公開release commitを別々に記録する。checkoutはmain43959429とreviewed head467d7cb3をparentに持ち、**Git treeは両者737d4828…で完全一致**。[checkoutログ抜粋](integration-284-20261228/checkout-proof.json)、[tree/parent照合](integration-284-20261228/checkout-tree-identity.json)。main統合後はその新main SHAを既存workflowが再検証し、配備時のbranch/SHA照合を行う。PR CI成功を配備/公開成功へ置換しない。

## 統合権限・費用・残Gate

Human CEOから検証・独立レビュー完了した対象のmain統合まで明示委任を受領。既存main保護のrequired10checks/strict/admin適用・conversation解決を守り、全18QAを確認し、expected headを束縛した通常mergeを行う。追加の通常merge承認待ちではない。

既存workflowはmain pushのQA成功後に本番配備も行い、Environmentの手動承認ゲートは0。今回の『統合まで』を本番作用への承認に拡張せず、その範囲1点だけCEOに確認中。回答を待つ間もPR QA/レビュー/実装準備を継続する。設定変更、CI skip/cancel競争、必須artifact削除で回避しない。

費用はPUBLIC・standard Ubuntu・通常artifact・cache上限10GB維持という既存無償条件を現公式と別担当で照合し、今回PR CIへ適用した。[価格/実workflow preflight](integration-284-20261228/ci-price-and-source-preflight.json)、[公式usage](https://docs.github.com/en/actions/concepts/billing-and-usage)、[公式billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)。全社口座の請求額不明を今回無償CIの一律停止へ拡張しない。全口座の当月請求0を確認したとはしない。予算/契約/cache上限/認証scope変更0。

残GateはGitHub全QA、main mergeと自動配備の承認範囲、merge後のmain SHA全QA/backup/preflight/公開確認。#417は別件で、物理Safari接続はアプリ到達前に失敗、実指検証は未実施。Node18は認定対象外（既存Vite7もNode20.19+等を要求）。runtime schemaの修正を新モデルの正式採用やS01のNL/FL契約解決としない。

本番backupは配備前に実作成/検証できなければ進まない。既存frontend-only rollbackをbackend/DB全復帰と称さず、対象差分のrevertと正規配備・検証済backup参照を区別する。追加の本番設定/権限/契約/支出や破壊的復元は承認範囲に含めない。

## 17:22:32 JST 現況追補（旧記述より優先）

[時刻付きcurrent-state overlay](CURRENT-STATE-20261228T082232Z.md) / [全65件JSON](CURRENT-STATE-20261228T082232Z.json)。open65（元64＋security-only#681）、Draft64/Ready1。元64の現分類はA2/B12/C2/D44/E4/F0/未分類0、追加681はA1。#284はDraft/HOLDへ変更し、live slot24 potと参照Python drawhistory・active model来歴未固定を解除Gateとした。#681 headc1a023abはReadyだがCI未合格、取得時qualityとmobile-webkitに実FAIL、他4QA進行中。quality単独再実行API要求はrun進行中の403で拒否され追加実行0。main/release43959429、今回main統合/配備0。旧Ready/進行中/A3表記は各節の取得時点に限定し、現在判断へ転記しない。c598 localは15/18でHOLD停止、#417実機接続未成立。これは最終報告ではない。
