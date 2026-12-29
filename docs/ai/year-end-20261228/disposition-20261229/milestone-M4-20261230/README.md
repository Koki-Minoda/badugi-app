# MGX M4：年末PR整理とv1残課題（2026-12-30 JST）

これは日時付きの技術実行記録です。ChiefのClaude日報、全v1品質合格、人間のFinal Acceptanceではありません。

## 20:00 UTCの全件状態（12月30日05:00 JST）

[全68件のlive metadata](inventory68.json)を2026-12-29T20:00:43Zに取得。既存対象65件（当初64＋前提修正681）と、追加の必要PR682/683/684を分け、68件＝統合7／closed-unmerged59／open2、未分類0です。旧65件だけなら統合6／closed59です。

各PRの目的・機能・依存・要否理由・担当役割・元hunkの処置は、[固定06d08011に保存した旧65件の詳細行台帳](https://github.com/Koki-Minoda/badugi-app/blob/06d080116b964b4b47e358be66249bb2369f9c1d/docs/ai/year-end-20261228/disposition-20261229/final-20261229/overlay.json)と[要否根拠](https://github.com/Koki-Minoda/badugi-app/blob/06d080116b964b4b47e358be66249bb2369f9c1d/docs/ai/year-end-20261228/disposition-20261229/NECESSITY-REGISTER.json)をnumberで参照します。これは10:02 UTC（19:02 JST）時点の詳細証拠であり、現在のhead/base/main差分・PR状態は今回の68行を使います。304の変更はM3公開履歴Sheetの限定証拠、追加682/683/684の目的・品質・次担当は下記とscoped-statusへ接続し、同じ情報を再作成しません。

| 排他的な処置区分 | 件数 | 範囲 |
|---|---:|---|
| 統合済み | 7 | 681/430/502/357/350/304/682 |
| A 優先統合 | 1 | open684 |
| B 部分採用 | 2 | closed300の必要部分採用＋open683 |
| C 代替・統合済み | 3 | 元提案closed、後継・代替の根拠保持 |
| D 研究保存 | 28 | 元PRはclosed、研究成果・原headを保全 |
| E 保留 | 0 | PRの主分類。未解決Issue/Gateが0という意味ではない |
| F 終了候補から不採用整理済み | 27 | 研究保全の副属性をDへ重複計上しない |
| 未分類 | 0 | 68件の一意性照合済み |

[現M4との全68件差分](current-M4-comparisons68.json)も20:07ZにGit metadataだけで再計算、未計算0。head/base/main、ahead/behind、merge-base、proposal file数と全tree差分数を分けました。旧10:02 UTC時点のM2比較を現在値には扱いません。ancestryやproposal差分0だけで、元hunk全採用とは判定しません。

- #502：現headはmainに対し0 ahead／28 behind、元baseとの差分4ファイル。採用は未接続Python scaffold4ファイルの範囲で、モデル正式採用・公開controller接続・強度認定ではありません。
- #508：現mainに82 ahead／123 behind、merge-baseからproposal93ファイル、全head treeはmainと341ファイル差。主分類Fで元提案は不採用close、研究証拠の保全は副属性です。一括統合しません。

## M4公開と次の順序

GitHub mainは `134be68955a0a2981bdf61f33748d69da2e2cb68`、tree `b7055ad87154ca81504bfc017e48a19d0bcfa918`。19:41:05Zにmain/releaseのSHA=M4とhealth prod/db okを別々に取得、公開HTMLは19:26監査由来です。旧canonical checkoutやミラーを現在のmainの正本へ置き換えていません。

[M4自身CI52573852754](https://github.com/Koki-Minoda/badugi-app/actions/runs/52573852754)はattempt2の最終19SUCCESS。初回mobileは環境依存取得90分timeoutで製品QA未到達。既存機能による当該jobの1回回復後、実新規はmobile＋deployで、17成功は原start/stepsを持つ継承です。全19再実行とは数えません。backup/配備/43HTTP・20画像・10資産・issues0監査を独立確認。restoreは未実行です。intentはPOST前保存、fsyncはPOST後という耐久性制約も保持しました。

既存19:40UTCのProduction Nightlyは20:09:54Zのroot取得でもM4 scheduled run未観測、理由未確認です。QMの19:49読取transport停止を、GitHub障害・認証失効・CI失敗には置換していません。rootの後続live readとは別記します。重複dispatch/設定変更0、監視を継続中とは主張しません。

1. 同M4で既存定期7QA＋notify全8の実終端を確認。
2. 同M4の固定Replay機能4を別に1回、固有QAaccount cleanupとsource前後一致を確認。現在公開run0。
3. [PR684](https://github.com/Koki-Minoda/badugi-app/pull/684)は[同head CI52584924027](https://github.com/Koki-Minoda/badugi-app/actions/runs/52584924027)の17QA＋aggregate成功／PR配備skipと独立CodeGate0/0受入済み。fresh refs/checks後に通常統合し、実新mainの自身CI/backup/配備/audit/typed公開2を別に行う。現在未統合。
4. [PR683](https://github.com/Koki-Minoda/badugi-app/pull/683)は[旧head CI52577097987](https://github.com/Koki-Minoda/badugi-app/actions/runs/52577097987)と独立CodeGate0/0受入済み。実次mainへ通常追従し、既存の60case席数vectorだけ追加採用。必要2fileの新headでQA/独立review/CIを行い、先行公開受入後に統合判断する。旧2CLIは研究QA証拠として保全、余分なmain PRや重複100kを作らない。

固定機能DesignのproductionQA非重複条件を維持し、未知のschedule開始とのraceを同SHAだけで安全と読み替えません。

## 子課題の限定完了と未完Gate

- #292：旧台帳320行の意味と証拠を[固定06d08011](https://github.com/Koki-Minoda/badugi-app/blob/06d080116b964b4b47e358be66249bb2369f9c1d/docs/ai/year-end-20261228/disposition-20261229/v1-current-gates/README.md)へ保全。316未確認／4partial／PASS0。全v1品質ではありません。
- #293：必要7設計source [cd55b706](https://github.com/Koki-Minoda/badugi-app/commit/cd55b706d781b958660ecfd06bf8f03610834785)で新規72/72、独立CodeGate0/0・公開5fileの別scope/privacy照合。[7a24ae53の記録](https://github.com/Koki-Minoda/badugi-app/blob/7a24ae5346fbe831a2a2560c908fe67b425ea956/docs/design/evidence-20261229/summary.json)を配送し19:49:33Z限定close。画像は要素cropで、縦無scroll・実機・初見・contrast・G4全体は未認定です。
- #507：公開M4を基準に内部草案を更新し、既存5人5段階計画を再利用。19:58:09Z、準備成果物だけを限定close。内部Candidate、連絡・試用・顧客価値・売上の実績ではありません。
- #302/#303：M3での限定Doneを保持。18公開UI、4local自然bust再参加の実施範囲を、現M4の実機・連続100hand・全MTTへ広げません。
- #417：19:22:49Zの端末inventoryは物理online0/offline1、実指0。元freezeの原因・解消は未確認。
- #295正式Coachは0/4候補。#501正式producer、独立戦略・研究来歴、本人の学習/成績、顧客実試用、全G0〜G7は未完です。

年内の全件分類・要否・処置方針は完了しています。残る2候補は外部の検証起動と新headの必須確認に依存し、12月31日までの無条件統合・全v1完成は約束しません。新しい費用・顧客連絡・本番設定・正式モデル採用の判断要求は、具体的な証拠と担当が揃った時点だけに限定します。現時点の追加CEO判断依頼は0です。

[現状のIssue正本 #123](https://github.com/Koki-Minoda/badugi-app/issues/123)と[範囲・残Gate](scoped-status.json)を参照してください。原head・branch・研究・未使用評価dataの削除0です。
