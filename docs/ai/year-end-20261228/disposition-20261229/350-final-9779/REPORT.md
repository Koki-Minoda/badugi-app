# #350 最小7file候補 — 実装・同head localQA引継ぎ

**候補作成とlocal確認まで実施。rootへsource所有を引継ぐ。** mainmerge/公開可の宣言ではない。remoteCI/provider review/actualbrowserは別に判定する。#297は別provider timeout2回によるBLOCKを維持し、今回のsourceや検証に含めない。

## 不変参照

- candidate: `977959822a8effe935ad4ec64a3ea28f5d718bdd`
- tree: `d6fbeddd038a09e69380abb9053c655409b041a9`
- parents: original350 `d153c6c7466e49230da6d242ce8c0f96f53699f3`、実main M1 `b63837e23060b2e42651a873c44a4a01853e9d39`
- 専用独立clone: `/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-pr350-final-main-20261229`。gitdirは同path/.gitで、元canonical/研究worktreeと独立。local integration branch `codex/mgx-pr350-minimal-final-20261229`。
- Developer最終確認はclean/同HEAD。以後source/branch/HEAD変更とremote操作はrootの引継ぎ後のみ。原commonbranch/元worktreesは変更0。専用clone内old350refも引継ぎ時点d153のまま（rootが通常FF可能）。

root通知後、既存共通objectstoreにはM1が未存在だったため上書きせず停止記録し、許可された専用cloneだけで既存GitHuboriginからfresh fetchした。取得tip=M1、tree `ae15113b121692f54e70cc45dfd2263d63f13796`、parents `[cf1b822ec985794ba0956112f27ca3a0518b8af1,24f512877d8365de01f559d955edf7defed9dc52]`、対象7blob全てCF1一致を**source編集前**に実確認。正本はM1-PREFLIGHT.json。最初のmissing記録の個別exit128は独立捕捉せず推定した値だったためcorrection.jsonで撤回し、正確な個別exit証拠には用いない。fresh fetchの成功証拠と混同しない。

## 履歴保全と差分

d153から新local branchを作り、M1を通常no-ff/no-commit merge。初期conflict1件はassembly-before-commit.json/rawlogに保存した。新clone内で明示的にM1のtreeを基準として選択し、未採用の旧350bulkを保持したと誤認せず、必要sliceだけを追加して通常mergecommitにした。原d153/実M1両ancestryを確認、rebase/force0。元PR350の15file全採用や旧tableview/Practiceはしていない。

M1比は**7files +183/-41**のみ:

- history4: `scripts/quality/next-cash-hand-state.test.mjs`、`tests/e2e/helpers/nextCashHandState.js`、`tests/e2e/all-live-core5-cash-production.spec.ts`、`src/ui/App.jsx`
- replay2: `src/ui/screens/ReplayScreen.jsx`、`src/ui/screens/__tests__/ReplayScreen.legacySafety.test.jsx`
- entry1: `package.json` の既存test:history:contract末尾へnode14を追加する1行

6source blobsは単独候補46d662015e57eb8a4611919bdddcc2f2066cf60c/c6fa0091450772c74137acc80ae8206a54a63ad7と全て同一。packageはそのscript以外parsed内容同一、package-lockはM1と同blob。SLICE-EQUALITY.jsonに固定。workflow/runner/secret/cron/承認経路/Gate数/engine/controller/モデル/pot/研究dataの差分0。

overlay自身のdata-hand-idが新規で、同IDの保存履歴にHAND_ENDがある場合だけ即時終局を受理する。関係ないengineIDやdebug履歴進行では受理しない。AppのcurrentLineはcanonical appendと同じrefへ**1行**整合する。新modal/sheet/focus/autonext/UI全面変更は含まない。

Badugiと識別不確実なReplayでは未認定legacy analysis/候補EV/index混入を抑制し、hand切替/cacheの残存を止める。Replay/publicinfo/手動calculator入口は残す。ReplayReview/外部coachingAnnotationは別scope、他種目の推定妥当性・全Coach認定・手動計算の数値認定を宣言しない。

## 旧M1 sourceでの失敗再現

専用cloneに属する別detached baseline worktree `mgx-pr350-m1-baseline-20261229` をM1から作成した。product3files（App/E2Epoll/Replay）はM1bytesのままと確認し、新test2件とhelper1件だけをfixtureとして追加した。新helperは旧E2Eに接続せずtest oracleとして用いるため、純helper検査と旧実callを分けている。

- 同14history回帰: **8PASS/6FAIL**。
- 同15Replay回帰: **1PASS/14FAIL**（手動入口の1件は旧sourceでも成功）。

raw/checks/fixture元SHAはM1-baseline/へ保存。旧製品sourceの意味ある不備の再現であり、fixture追加のあるbaseline全treeがcleanM1だったと称さない。baselineは削除せず保存、既存原worktreeのdataを移動/削除していない。

## final97795982のlocal実績

Node22.24.0、ownoffline npmci。qa/checks.jsonは**全commandが同head**に束縛され、開始終了時刻・実exit・rawloghashを記録する。17entryはversion/installも含むcommand数で、AVGPの17合格項目という意味ではない。

| 対象 | 実績 |
|---|---|
| 実source/namespace contract | Node14PASS |
| Replaylegacy safety実render | 15PASS |
| 既存Replay.review/tier2 | 3PASS |
| package既存history entry | 3Vitest suites32PASS＋**Node14PASSが同commandで実行** |
| tier1 | 397files、3035PASS/1既存skip |
| knownbugs / RLsafety | 50PASS / 66PASS |
| lint | 0error/3既存warning |
| build / ONNXassets | exit0、11905541bytes assets確認。強さ/モデル採用の認定ではない |
| parserdependencysecurity | 11PASS |
| prod/all依存監査 | 54/402 lockedpackages、knownadvisories0（当該取得時点） |
| 既存deploy static / committed diff | exit0 |

全17command exit0。初期mergeconflictと旧sourceFAILは保全し隠していない。前単独headのPASSを977へ転記せず再実行した。node14は今までCI選択外だったため、existing required history-qaから呼ばれるpackage入口へ実接続した。**remoteのhistory-qaで14件実行済みとはまだ言わない**。親の実CIログで同headを確認する。

## 残Gate・非認定

- 同headの独立QM/別providerreviewとrootの既存PR350通常FF/guardedpush/全18CIは未完。Developerによるprovider/GH metadata/push/CI起動0。
- actualbrowser/100hand/実指/物理iPhone/公開確認は今回0。標準CI10handは[#299](https://github.com/Koki-Minoda/badugi-app/issues/299)の100handDoneを満たさない。旧成功を新headへ転記せず、Issue299全完了/503解消/#417freeze解消としない。
- [#302](https://github.com/Koki-Minoda/badugi-app/issues/302)は参照1行の部分採用だけ。sheet/dialog/focus/新入口/autoNext中断は採用0、Issue全完了にしない。[#300](https://github.com/Koki-Minoda/badugi-app/pull/300)/[#304](https://github.com/Koki-Minoda/badugi-app/pull/304)も必要hunk出典であり全履歴採用ではない。
- [#295](https://github.com/Koki-Minoda/badugi-app/issues/295)の未認定戦略/CoachGateは解消していない。[#123](https://github.com/Koki-Minoda/badugi-app/issues/123)へは履歴信頼性/表示安全の限定前進。AI強さ、CEO学習効果、顧客価値の証明ではない。
- M1のmainQA/配備が未完なら次mainmergeは禁止という親の条件を維持。rootが実公開SHA/healthを確認してから後続判断する。local17exit0をproduction acceptanceにしない。

## 戻し方・root引継ぎ

candidate.diff/rollback-to-M1.patchは7file限定。統合前なら候補commitを保留でき、originald153とmainM1を保全している。main統合後のrollbackは実PRmainmergeと後続変更を踏まえて既存手順で実施する。戻すとstale受理/未認定legacy露出も戻るため、旧sourceへ無条件に戻して安全とはしない。raw認証/privateDB/個人情報を公開artifactに追加していない。

rootが既存remote350branchへ通常FF可能な祖先関係を保存済み。元PRの説明は旧tableview/Practice公開を主張する内容のままなので、最終scopeに書き換えてからレビュー・統合を進める。PR-description-draft.mdは内部下書きで、外部投稿0。
