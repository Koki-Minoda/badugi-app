# 未統合PRの要否整理・必要部分の採用結果

2026-12-29。最終metadata取得期間は10:02:15〜10:02:24 UTC（19:02 JST）。対象は元64件＋前提修正681の65件で、歴史的全PR件数ではない。現main／公開版は `9d6053b04220d2755ed8e3c204c9d9558df94b94`。

**5件を統合・公開、60件を理由付きでクローズ。現在open0、未分類0。** クローズは統合件数へ加算しない。必要部分を分離して採用し、不要・旧設計・今回採用不可の提案はキューから整理した。研究成果・元ブランチ・無関係な未コミット原本の物理削除0。

| 一意の主分類 | 件数 | 現状態 |
|---|---:|---|
| 統合済み | 5 | 681／430／502／357／350 |
| A 優先統合候補 | 0 | 残候補なし |
| B 部分採用 | 2 | 原300／304はclosed-unmerged、必要部分を350へ採用 |
| C 代替・統合済み | 3 | 原PRはclosed-unmerged、代替根拠あり |
| D 研究保存 | 28 | closed-unmerged、保存参照を維持 |
| E 保留 | 0 | 未決PRは残さず必要な阻害課題を既存Issueで追跡 |
| F 終了 | 27 | 不要／旧計画／今回採用不可の理由付きclosed-unmerged |
| 未分類 | 0 | 65件を重複計上しない |

[全65件JSON](overlay.json)・[閲覧表](overlay.md)・[CSV](overlay.csv)に、目的／機能、head／base／現mainの差分、更新／Draft／競合状態、依存と文字参照の区別、CI／レビュー、採用・不採用範囲、価値、担当役割、残Gate、次行動、12/31見込みを収録。未採用の想定価値を実公開機能と混同しない。閉鎖済みPRのmergeable UNKNOWNやrollup欠測は原値・未確認のまま扱う。

CSV表現：renderer原本はCRLF（SHA256 `cc87b9593e993f03c5466cc57cc66878f50d141667ec89b3f71900333a51c7cf`）、同梱公開版はLF（`62fc124459f8341b8856587ca084242b57995b06da66699480964f5bca69267f`）。改行だけを変換し、header＋65行の全field一致を照合した。`render-source-receipt.json`のCSV hashは元表現を指し、元byteは内部に保全する。公開byteのhashは本packetのDELIVERY-MANIFESTで別に束縛する。

## 実際に採用した部分

- [681](https://github.com/Koki-Minoda/badugi-app/pull/681)：開発parser依存2件とmode選択のhover幾何不安定。製品runtime依存graphを変更したという意味ではない。
- [430](https://github.com/Koki-Minoda/badugi-app/pull/430)：MTTの所定待ち180ms。Cash450ms／Board380ms等の既存条件は維持。
- [502](https://github.com/Koki-Minoda/badugi-app/pull/502)：未接続Badugi MTT契約／warmstartの4Pythonファイルだけ。専用local8と独立31assertions／257合成を、GitHub固定Python suiteと区別。モデル正式採用・live controller接続なし。
- [357](https://github.com/Koki-Minoda/badugi-app/pull/357)：仮定練習／比較toolのT/J数値単位と同一cache key生成。実対局controller修理やCoach認定ではない。
- [350](https://github.com/Koki-Minoda/badugi-app/pull/350)：必要7ファイル。300のQA意図をoverlay新canonical ID＋同保存HAND_ENDへ強化代替、304のApp参照1行、未認定Badugi／未知・競合labelのlegacy自動助言抑制と履歴回帰入口。

原[300](https://github.com/Koki-Minoda/badugi-app/pull/300)／[304](https://github.com/Koki-Minoda/badugi-app/pull/304)は元head・branchを保全して終了。全modal／focus／autoNext・新table／Practice置換を一括採用していない。Issue299の限定QA3条件のみ完了し、302のB Decision First全UIは未完。

[508](https://github.com/Koki-Minoda/badugi-app/pull/508)はhead `34fc767b9fd454e5c13ebe0cefc58c1bbd107756`、現mainに82ahead／108behind、merge-base由来93ファイル。主分類は**F終了**で、研究source保全は副属性。Dにも重複計上しない。一括導入する根拠がない累積proposalを終了し、再利用時は既存Issueで必要hunkだけを再査定する。

## 同一公開版の確認と限界

[実main自身のrun52461532929](https://github.com/Koki-Minoda/badugi-app/actions/runs/52461532929)は18QA＋deploy全19成功。検証backup、配備、release／HTMLのSHA、health status ok／env prod／db okを別確認。backup整合をrestore演習とは呼ばない。

[配備後full Nightly52473624266](https://github.com/Koki-Minoda/badugi-app/actions/runs/52473624266)はsource／main／public M2・attempt1、7actual QA＋通知全8成功を独立QMが今回run限定で受入。[限定受入](M2-full-QM.json)と[実件数](M2-cases.json)を参照。Cash70、WebKit35＋cold3、Chinese12、Tournament3段階×各2、product6＋5＋1、telemetry standard／pro各1を別計上した。291は開始前から閉鎖済み、今回通知は正常な変更なし。

PR合成checkoutのtree一致、実main CI、配備、公開QAは別の証拠。旧M1混在runの実FAIL／API502原因・当時POST保存不明、旧357 timeout、初回local100 framework1FAILは保全。是正後限定3×100hand成功を、物理iPhone・全Core／10seed／soak・学習効果へ転記しない。

## 必要な残課題と次の順序

1. [296](https://github.com/Koki-Minoda/badugi-app/issues/296)：本番配備とQAの恒久排他。現候補は保存、非本番実scheduler契約・構文／必須CI未完。新本番設定は具体検証packetが揃ってから判断。
2. [417](https://github.com/Koki-Minoda/badugi-app/issues/417)：物理iPhone通常profileの実指操作・元freeze症状と原因。WebKit自動操作、物理Safari scripted DOM、実指を別行で記録。509の診断保持を原因修理と断定しない。
3. [294](https://github.com/Koki-Minoda/badugi-app/issues/294)／[302](https://github.com/Koki-Minoda/badugi-app/issues/302)：Core長時間、B Decision First全UI・実機／初見評価。
4. [295](https://github.com/Koki-Minoda/badugi-app/issues/295)：Coach正式認定0/4。解説根拠・未知局面・confidence・独立戦略評価。認識済み他種目のmixed-index等の既存リスクも残る。
5. [184](https://github.com/Koki-Minoda/badugi-app/issues/184)／[501](https://github.com/Koki-Minoda/badugi-app/issues/501)：来歴、実controller／合法手／fallback／weight hash、MTT専門モデル接続・独立評価。
6. [507](https://github.com/Koki-Minoda/badugi-app/issues/507)：公開版基準の5名試用資料。準備済みと実顧客連絡・需要／継続／売上の測定を分ける。

[123のG0〜G7](https://github.com/Koki-Minoda/badugi-app/issues/123)は未完を維持し、v1完成を宣言しない。役割別の今回引受と、将来の実機・顧客・研究担当の受諾未確認も分ける。全PRの要否整理と必要差分の今回統合は12/29に実施。12/30〜31の既存日次点検や未来の担当完了を、現在PASSとは記載しない。

通常検証済み統合・既存自動配備・理由付き終了の再承認は不要。新設定、正式モデル採用、支出／契約、顧客連絡は既存境界で具体化して判断する。未完AI GateをHuman中間debugやGate免除依頼へ転換しない。

このpacketはMGXの技術・製品管理metadataに限定する。raw本文・provider／認証raw・財務／個人記録・DB／trace・画像・教師／未使用評価データ・weightsを含めない。全社報告・役員本文の管理はprivate Company OS CANDIDATEの別工程で扱う。
