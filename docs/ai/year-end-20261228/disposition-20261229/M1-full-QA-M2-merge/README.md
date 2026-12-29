# 公開M1 full QA成立と、350の実M2通常統合

2026-12-29。**5merged /58closed-unmerged /open2（300/304）/未分類0**。公開identity確認は前段4件、新M2の公開はこの記録では未確認。件数は12:57:54 JSTの全65snapshotに、06:05:49Zの350通常mergeだけを差分反映した値（後続のfresh open一覧でも300/304のみを確認）。全65件の最終再取得は未実施で、全head/品質を現在時刻へ更新した記録ではない。65件＝最初の64件＋前提修正681。主分類は統合5/B部分採用2/C代替3/D研究保存28/F不採用27、重複0。原branch/研究/未commit原本の物理削除0。

## 今回成立したM1の本番品質Gate

公開M1 **b63837e23060b2e42651a873c44a4a01853e9d39** に対し、既存[full Nightly52444792584](https://github.com/Koki-Minoda/badugi-app/actions/runs/52444792584)を1回だけ実行。6QA定義のtelemetry2matrixを含む7actual QA＋notifyの全8jobがsuccess、06:01:33Zに終端を観測した。Desktop/Android70、WebKit35＋cold3、Chinese12、tournament2×3、product6＋5＋1、telemetry各1の実結果を別単位で保存し、重複precheckをユニーク件数へ合算しない。

- [実source/件数/時刻](case-counts-and-source-metadata.json)、[監視まとめ](M1-WATCH-SUMMARY.md)、[終端後公開確認](final-source-public-check.json)。全208観測点でmain/public=M1、追加dispatch0。
- [独立最終受入](FINAL-LIMITED-ACCEPTANCE.md)/[receipt](FINAL-LIMITED-ACCEPTANCE.json)。最後の70実ログ、全8終端、公開M1、#291回復closeを独立GETで確認した。
- [291への当run通知作用](291-recovery-notification-effect.json)。新Issue作成0、既存291をbotが06:01:21Zにcompleted close。

旧mixed-source/public run52434230698の実FAILは保存。M1の新PASSは、旧API502の根本原因・当時POST保存・旧cleanup独立成功の証明ではない。#296の恒久排他、物理#417、戦略/Coach認定は未完を維持する。

## 必要7ファイルの採用

独立M1full受入後、rootがfresh head/base/main、PR全18QA、独立sourceレビュー、strict保護、未解決thread0、active配備/Nightly0、公開M1/healthを再確認し、[PR350](https://github.com/Koki-Minoda/badugi-app/pull/350)を**06:05:49Z**に通常expected-head mergeした。

実M2 **9d6053b04220d2755ed8e3c204c9d9558df94b94**、parents[M1b638,source9779]、tree **d6fbeddd038a09e69380abb9053c655409b041a9**。[実identity](M2-main-identity.json)と[独立対応確認](M2-SOURCE-AND-DONE-BOUNDARY.md)/[receipt](M2-SOURCE-IDENTITY-RECEIPT.json)で、レビュー済み9779のtree/全7blobと同一、backend/schema/lock/workflow/model等の追加差分0を確認した。元300/304のhead全体が祖先またはbyte採用されたと書かない。

- #300の必要QA意図は、overlay自身のcanonical IDと同HAND_END保存を要求する14回帰へ強化代替。通常active経路を保持する。
- #304はAppのcanonical履歴参照1行のみ。旧modal/sheet/focus/autoNext UIは採用せず、302のHuman B選択と未完仕様を残す。
- #350のReplay安全2fileと既存history CIへのNode回帰接続1行。旧table/Practice置換は不採用。認識済other種目の既存推定を今回認定しない。

固定9779のlocal17/別provider code-design blocking0/独立QM/[PR18CI](https://github.com/Koki-Minoda/badugi-app/actions/runs/52430747292)/限定3×100handは前段で成立。旧終了時framework1FAILを保全し是正3PASSと別に数える。[固定source証拠](../350-final-9779/README.md)、[限定100hand独立受入](../milestone-1258/browser100-QM-LIMITED-ACCEPTANCE.json)。Node14は14テストという意味でNode.js v14ではない。

## 新M2でこれから確認するGate

[新main自身の18QA/auto配備52461532929](https://github.com/Koki-Minoda/badugi-app/actions/runs/52461532929)は進行中。M2 own18→検証済backup（実直前公開M1→実M2）/配備→rootのrelease/HTML/health→公開M2 full7＋notify全8終端、#291状態を別に記録する。**M1のPASSや9779で実施したQAをM2再実行へ転記しない。** 配備前の公表M1は正常な待機状態であり、M2公開済みとは記載しない。

原300/304は必要部分の採用公開証拠後に理由付きで整理。299の限定Done判断は上記M2 Gate成立後。302/123/295/417/184等は別の未完課題を維持。source/公開SHA変化や実FAILがあればblockして調査、盲目的rerun/未完Gate免除をしない。ソースrollbackは実M2親を確認するrevertの通常review/CI/配備経路であり、feature9779へ無条件-m1やDB無断restoreをしない。

これはMGXの技術実行証拠。会社全体の役員報告・費用・本人学習の記録はCompany OSの内部候補で扱い、財務/認証/DB/画像/trace/研究payloadをこの公開copyへ含めない。元の時刻付きreport/manifestは不変、新結果は別の証拠へ追加する。

原文内の内部参照対応: all-job-log-metadata.json/SNAPSHOT-MANIFEST.jsonなどの内部hash台帳はこの選択copyへ同梱していない。M2原文が挙げるSOURCE-IDENTITY-RECEIPT.jsonは、ここではM2-SOURCE-IDENTITY-RECEIPT.json。その他の非同梱原証拠は内部で保全し、この11ファイルのDELIVERY一覧を公開範囲の正本とする。
