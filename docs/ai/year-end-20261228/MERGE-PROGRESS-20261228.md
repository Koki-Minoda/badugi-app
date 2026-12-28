# MGX 年内PR対応 — 実行進捗 2026-12-28 21:54 JST

途中経過。各取得時刻を保持し、PR検証・main統合・配備・公開・実機を別に扱う。

## 1. CEO向け総括

**統合2件（#681/#430）、配備・公開確認1件（#681）**。#681 main db9153a9は全18main QA＋実deploy/backup/preflight成功、21:28:33JST root独立GETでrelease/HTML同SHA・health prod/db okを確認。[公開検証receipt](merged-681-20261228/root-public-verification.json)。#430は21:38:13JSTにexpectedhead71fで統合し、新main57afca023c672208b9bd6a3dff55c5b543a8777dのCI52296620488で配備まで別確認中。通常統合と既存自動本番配備はCEO承認済みで再承認不要。

## 2. PR件数・対応状況

21:50:22JSTの[全open snapshot](merged-430-20261228/open-pr-snapshot-after-430.json)は63件、Draft62/Ready1（#502）。原64から#430の1件がmerge、追加security前提#681を含む計2件と区別する。C分類の2件を今回mergeへ足さない。公開版は取得時db9153、新mainは57afで別SHA。

|区分|件数|
|---|---:|
|今回統合済み|2|
|A 優先統合（未完Gateあり）|1|
|B 部分採用|12|
|C 代替・既存統合済み|2|
|D 研究保存|44|
|E 保留|4|
|F 終了候補|0|
|未分類|0|

対象履歴65=統合2+open63。新mainに対するahead/behind、merge-base、branch差分/直接tree差分、headごとのcheck rollupを再取得した。原inventoryの取得時刻・旧baseは書換えない。

## 3. 優先PRの変更・検証・残課題

- **#681**: dev parser advisoryとmode buttonのhitbox移動を修正、main比6file。最終head5ceでlocal11check、実servedSHA browser4件、独立QM/別provider code-doc0、[PR全18QA成功](integration-681-20261228/ci-final/WATCH-SUMMARY.md)。[merge receipt](merged-681-20261228/merge-receipt.json)。PR checkout59f24fda/head5ce/main db9153は同tree506e2…でcommitは別。新main db9153のQA/deploy/publicも確認済み、[main結果](merged-681-20261228/ci-final/WATCH-SUMMARY.md)を参照。物理#417解消・復元訓練・長期安定の証明ではない。
- **#430**: 元履歴を保全してmain db9153へ通常merge、最終71f93c17をguardedpush/Ready化。main比timer4fileのみ、MTT180ms/Cash450ms/Board380ms、actor/phase/cleanup/既存依存を維持。local13check（tier13017pass1skip）/独立code-doc0。[今回証拠](integration-430-20261228/REVIEW-PACKET.md)。新PRCI52284032696全18QA成功・初回db9153公開確認後に統合済み。[CI原結果](integration-430-20261228/ci-final/CI-WATCH-RESULT.md) / [merge receipt](merged-430-20261228/merge-receipt.json)。新main57afのCI52296620488/配備・公開は未完。計測OR条件を純粋なhero latency/改善率/実機可読性へ一般化しない。
- **#502**: 元4Pythonを実main57afへ通常mergeし、final ea4ae2daを元PRへguardedpush/Ready化。dirty元研究worktree/exporterは保持。local13check（tier13017pass1skip/MTT8local）と独立31assertions/257synthetic、別provider code/doc0。[今回証拠](integration-502-20261228/README.md)。CI52298232349進行中。既存GitHub固定4Py suiteはMTT8を選択しない。producer/入力構造例外正規化/全特徴・action mapping/正式モデル採用は未完。準備scaffoldであり、実AIが強くなったという採用ではない。
- **#284/#184**: Draft/HOLD。[モデル別来歴](integration-284-20261228/qm/provenance/PROVENANCE-FINDINGS.md)を保存。checksumと導入sourceは実学習slot契約の証明ではない。追加11worktree/archive filename探索でも対象run対応metadata未発見、Windows/WSL保存先は未確認。新実験/heldout消費0。
- **#508**: bulk mergeを採用せず、committed head/成果を研究保存。旧mainの差分値を現在値に固定せず、上記snapshotの新main比較を参照。
- **#417**: physical Safari接続はアプリnavigate前失敗、実指操作0。WebKit emulation成功や#509から解消を推定しない。

## 4. 担当機能ごとの成果・未完了

MGX Developerは実装/競合整理/guardedpush/検証、独立QMは差分/receipt/別providerとCIを確認した。Chief向け実行事実・承認receipt・日次runtime確認はCompany OS候補へ更新。役員定義/任命・全社会計/利用条件の原票はCompany OS正本に置き、新規役員/Worker/routeを作らない。顧客検証・研究/学習のMGX資料は以下を参照し、未実施を完了へ変えない。

## 5. MGX v1完成への進捗

CIを阻害したdev依存とmode選択の不安定hitboxを是正し、MTT action wait候補を現mainで検証可能にした。#123のv1/FriendAlpha、#295の限定Coach、実機/モデル/説明根拠のGateは残る。CI成功を全製品品質の認定にしない。

## 6. 研究・CEO学習・顧客検証

[研究/学習資料](mgx-research-and-learning.md)と[5人初見テスト案](mgx-customer-validation-507.md)は準備済み。D44+C456の45committed headsはbundle/隔離restoreで保全。外部/未commit全研究原本の網羅保全ではない。30万handの新評価、顧客連絡、CEO実学習時間・競技能力・事業売上の実績認定はいずれも未実施/未確認。実験・競技学習・事業指標を分ける。

## 7. 12月31日までの見込み

全件一次分類/阻害・次担当・次行動の記録は完了し、main更新後も差分を取り直した。残る優先1件は既存成果を活用して同SHA CI/独立レビューへ進めた。全PRのmain統合や未達実機/戦略Gateの年内合格を保証しない。新head/新PRがあれば既存日次で鮮度更新し、未分類0を維持する。

## 8. 2027年1月への持越し候補

来歴を回収できないactiveモデルの全slot契約、実controller/合法手/fallback、物理#417と可読性、限定Coach認定・学習効果、独立自然対戦/30万hand条件、顧客5名の実試用。技術的阻害/データ保全を理由に、未確認のまま採用しない。

## 9. CEO判断

今回の通常main統合・既存自動本番配備は**承認受領済み**で、同じ確認を繰り返さない。追加費用/設定変更/正式モデル採用の許可へ拡張しない。研究保存PRの手動close/branch削除は未実施・別の既存承認境界に従い、年内は保存分類/証拠保全までを確実にする。未達Gateの免除や中間E2EのHuman実行を求めない。

## 10. 参照

[PR681](https://github.com/Koki-Minoda/badugi-app/pull/681) / [初回main CI](https://github.com/Koki-Minoda/badugi-app/actions/runs/52282762595) / [現main CI](https://github.com/Koki-Minoda/badugi-app/actions/runs/52296620488) / [PR430](https://github.com/Koki-Minoda/badugi-app/pull/430) / [430 CI](https://github.com/Koki-Minoda/badugi-app/actions/runs/52284032696) / [#502](https://github.com/Koki-Minoda/badugi-app/pull/502) / [502 CI](https://github.com/Koki-Minoda/badugi-app/actions/runs/52298232349) / [#184](https://github.com/Koki-Minoda/badugi-app/issues/184) / [#417](https://github.com/Koki-Minoda/badugi-app/issues/417) / [#507](https://github.com/Koki-Minoda/badugi-app/issues/507) / [統括#678](https://github.com/Koki-Minoda/badugi-app/issues/678)。公開copyのhashは[初回manifest](POST-MERGE-DELIVERY-MANIFEST.json)と[2回目manifest](SECOND-MERGE-DELIVERY-MANIFEST.json)、raw財務/認証/画像/SQLite/traceは非公開保全。
