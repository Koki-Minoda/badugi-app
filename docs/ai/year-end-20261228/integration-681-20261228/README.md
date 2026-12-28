# PR #681 — source5ceの局所検証・独立レビュー（初期snapshot）

対象head **5cefb5e0205063f6ad04119f22d1be9cc7054de2**、main固定参照43959429。[PR #681](https://github.com/Koki-Minoda/badugi-app/pull/681)、[新CI52259102181](https://github.com/Koki-Minoda/badugi-app/actions/runs/52259102181)。mainへの統合・全CI・配備・公開・実機の完了宣言ではない。

6fileの差分で、開発用parser advisory2件とmode選択buttonのhoverによるhitbox移動を修正した。engine/controller/model/registry/backend/workflow/production依存は変更しない。旧c1 CIのquality/mobile実FAILは保存し、source更新により旧runを取消した。旧13QA成功や取消由来core5 aggregateFAILを新headのPASSへ転記しない。計算test timeoutの原因をUI修正で解明・解消したとは主張しない。

- [独立QM総括](qm/QM-FINAL-REVIEW.md): 今回source/same-head QA/hash照合、provider所見の限定・現況補足。
- [別provider原文](qm/provider-final-review.md): code/document blocking0。未実施だった最終browserの前提は後着4PASSで補足し、原文自体は変更しない。
- [provider receipt](qm/provider-final-receipt.json)のpublic_output hashはresult本文5463bytesのもの。[表現receipt](qm/provider-output-representation-receipt.json)に、Markdown保存で末尾LF1byteを追加し5464bytesになる変換と両hashを記録。Markdown末尾LFを1byte除けば元result hashを再検証できる。
- [局所QA11項目](qa/prechecks.json)と[独立読取集計](qm/same-head-qa-readonly-summary.json): Node22.24/tier1 3016pass1skip/safety50,54,65,66/parser11/audit0/lint-build-ONNX。原logはlocal Artifactsに保全し、このpublic資料にはコマンド・時刻・exit・hash・安全な件数抜粋を含める。
- [同served SHA browser4件](qa/browser-local/FINAL-BINDING.md): 3device geometry＋既存iPhone WebKit draw1件。全geometry30samples hovertrue/0px。14case mobile matrix全体、物理タッチ、#417解消、元15s CI timeout全体の再現ではない。

[公開copyのmanifest](PUBLIC-DELIVERY-MANIFEST.json)はこのcopy時点のbytes/hashを記録する。raw provider JSON/stderr、認証/SQLite/画像/trace/生ログは公開せずlocal保全。過去source/今回source/CI checkout/main/public releaseのSHAを混同しない。

通常main統合はHuman CEOから委任済み。既存main-push自動本番配備の範囲のみ確認待ち。全remote QA/保護checks、expected-head、独立review、既存backup/preflight/new-main/public確認を省略しない。#184/#284モデル入力HOLD、#417実機はv1/モデル採用の別Gateとして継続する。

## 後着の承認・統合・配備結果

上記は初期snapshot。Human CEOは通常main連動の既存自動本番配備も承認済み。PR18QAとmain db9153の18QA＋実deployが成功、backup/preflight成功、root独立GETで公開release/HTML同SHA・health正常を確認した。[main結果](../merged-681-20261228/ci-final/WATCH-SUMMARY.md)と[公開確認](../merged-681-20261228/root-public-verification.json)、[最新実行進捗](../MERGE-PROGRESS-20261228.md)を優先する。原QA/review/receiptの時点とhashは保持し、未回答/CI進行という過去状態を現在へ固定しない。
