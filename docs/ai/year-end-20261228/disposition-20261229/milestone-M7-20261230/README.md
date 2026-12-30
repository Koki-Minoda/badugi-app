# MGX M7：全69PRの最終状態と限定公開受入（2026-12-30）

**追跡69件は10統合／59 closed-unmerged／open 0／未分類0。現在のGitHub mainと公開版はM7 `90571543ebe898708af8427ef53cefc45a9e59c5`です。** PR整理と今回の保守公開の受入であり、全v1・実機・Coach・モデル強度の認定ではありません。

## 一度の取得と現在main

[全69件metadata](inventory69.json)とglobal openを **2026-12-30 08:58:12.535〜08:58:21.051 UTC（17:58:12.535〜17:58:21.051 JST）** に一度のGitHub読取で取得。global open 0、追加ページなし、予期しない再open・main変更0でした。元65件は6 merged／59 closedのまま、追加の必要PR682／683／684／685を別計上します。

M7 treeは `120e6fd6a698b75f549e70dbfcf9ecc60c85d3cf`、parentsはM6 `5b399bebde15a944ea784a3e0476881ab95078f5` とreviewed683 head `68130a6758463a822249fdc2bdb51c3626af7649`。PR APIのbaseRefOidはPR記録の参照値で、現在の `refs/heads/main` の正本とは別です。local mirror HEADもmainの根拠には使いません。

| 排他的主分類 | 件数 | 意味 |
|---|---:|---|
| MERGED | 10 | 実mergeを確認。全提案hunkや全製品品質の採用ではない。 |
| A 優先統合候補 | 0 | 現open候補0。 |
| B 部分採用 | 1 | closed300の必要部分を後継へ採用。 |
| C 代替・統合済み | 3 | 元提案はclosed、代替根拠を保持。 |
| D 研究保存 | 28 | 元提案はclosed、研究成果と参照を保全。 |
| E 保留 | 0 | PR主分類。未解決Issue／Gateが0という意味ではない。 |
| F 不採用整理済み | 27 | 理由付きclosed。508の研究保全は副属性でDへ重複計上しない。 |
| 未分類 | 0 | 69件の一意性・件数を照合。 |

目的・機能・依存・元hunkの処置・担当役割・次手・保存根拠は、[固定旧65件詳細](https://github.com/Koki-Minoda/badugi-app/blob/06d080116b964b4b47e358be66249bb2369f9c1d/docs/ai/year-end-20261228/disposition-20261229/final-20261229/overlay.json)と[要否台帳](https://github.com/Koki-Minoda/badugi-app/blob/06d080116b964b4b47e358be66249bb2369f9c1d/docs/ai/year-end-20261228/disposition-20261229/NECESSITY-REGISTER.json)をPR番号で参照します。そこにある10:02 UTCの古いhead・base・状態を今回の現在値にしません。追加4件と変更された採用範囲は今回inventory／[限定証拠](scoped-status.json)へ接続しました。

## 全head／base記録／M7との差分

[全69比較](current-main-comparisons69.json)は、同じ一回取得のOIDとGitHubからexplicit SHAで取得したM7を使い、Gitのcommit／tree／file数だけで再計算しました。69 unique／未計算0。headのahead／behind、merge-baseからの提案差分、全head tree差分、PR記録baseとの差分、現在mainへのancestryを分けています。ancestryだけで元hunk全採用とは判定しません。

- #502：現在mainに0 ahead／43 behind、元base記録との差分4ファイル。採用は未接続Python scaffold4ファイル。専門モデルの正式採用・公開controller接続・強度認定ではありません。
- #508：82 ahead／138 behind、merge-baseからの提案93ファイル、全head treeはM7と344ファイル差。主分類F、研究保全副属性を保持し、一括統合していません。
- #683：現在headはM7の祖先、全tree差分0。元の05f候補から68130aへ通常追従した履歴と、そのheadの実検証を区別します。

古い研究headのCI成功を現在のsecurity・製品・戦略認定へ移していません。今回closed研究の再実験・再auditは0です。branch・研究・未使用評価dataの物理削除0を維持します。

## code head → PR CI → actual main → own CI → 公開

| 対象 | 実際の経路・結果 |
|---|---|
| [684](https://github.com/Koki-Minoda/badugi-app/pull/684) | c102のCodeGateと[PR CI52584924027](https://github.com/Koki-Minoda/badugi-app/actions/runs/52584924027)後にM5へ通常merge。M5自身[52668501212](https://github.com/Koki-Minoda/badugi-app/actions/runs/52668501212)はsecurity実FAILで公開せず、成功扱いにしなかった。 |
| [685](https://github.com/Koki-Minoda/badugi-app/pull/685) | 旧0dcの[52672160418](https://github.com/Koki-Minoda/badugi-app/actions/runs/52672160418)でA-5 TD Android Hand10が実FAIL。旧結果を保全し36014へ是正、[新PR CI52681589864](https://github.com/Koki-Minoda/badugi-app/actions/runs/52681589864)を受入後、actual M6へ通常merge。[M6自身CI52691743228](https://github.com/Koki-Minoda/badugi-app/actions/runs/52691743228)・実公開M4→M6 backup／配備／auditを受入。Git親M5は公開されていない。 |
| [683](https://github.com/Koki-Minoda/badugi-app/pull/683) | M6追従head68130aのCodeGate・[PR CI52693686006](https://github.com/Koki-Minoda/badugi-app/actions/runs/52693686006)後、actual M7へ通常merge。[M7自身CI52704502182](https://github.com/Koki-Minoda/badugi-app/actions/runs/52704502182)はattempt1／push、独立QA17＋集約1＋deploy1の全19success。 |

M7はM6比QA2ファイルだけで、他の全tracked paths・App17 sources・対象import closureは同一です。受入済みchange-scoped planに従い、M7の新functional公開QA／新Nightlyは実行0。実typed公開2は**M6**で07:27:33から17.267秒、2PASSの観測です。M7で再実行した証拠にはしません。

M7のverified backupは**実公開M6→M7**、status PASS・hash確認済み。preflight／deploy／health成功、08:53:23.569 UTCのfull release auditは43 HTTP／画像20／assets10／issues0。08:53:40台の独立確認でもmain／release／HTML=M7、health prod／DB okでした。verified backupはrestore rehearsalではありません。

## 原FAIL・WARNと残Gate

元0dcのAndroidは11PASS／1FAIL／23未実施。ループmarkerだけで実新handとは認めず、cash開始拒否時の結果保持・正規精算／再参加・実canonical hand識別へ最小修正しました。資金policy／engine／MTT／timeoutを変えていません。semantic v2のbefore19PASS14FAIL→after33PASS、限定A5／PLO再参加はそれぞれのsourceに束縛しています。旧loader失敗はsemantic未到達、初回cleanup BLOCKは保存し、後続cleanup確認と分けました。元null seedやflagsの因果を特定したとは報告しません。

CodeGateのblocking0/0はWARN／INFO0ではありません。mode/ref・汎用rollback／stale async・全JSON／cache等の限界を保全しました。PLOの別bankroll再参加を連続10／100handやA-5 TD原失敗の完全再現へ数えません。

M4の既存[schedule52650215381](https://github.com/Koki-Minoda/badugi-app/actions/runs/52650215381)は予定からrun生成まで5:16:45遅れ、生成2秒後に最初のQA job開始、全7QA＋notify成功。その後、同M4の別公開Replay4も成功しました。個別GitHub内部理由・定刻保証・恒久修理は未確認。今回の遅延に対する重複dispatch／設定変更0です。

今回08:58取得で#503と#303は限定Doneのclosed、#123／#294／#295／#417はopenです。#303の元M3限定成功・reopen・新scopeの完了を履歴として保持。全v1 GOは宣言しません。

07:53取得の操作可能接続端末は0、実機／touch試験0、元freeze原因Gateは未認定です。正式Coach0/4候補、全Core長期／対応MTT／独立勝敗、#501実producer／正式モデル・強度、学習効果、restoreの残Gateは[scoped-status](scoped-status.json)と[Issue123](https://github.com/Koki-Minoda/badugi-app/issues/123)へ接続します。

全PRの状態・対応方針・残課題を明確にし、必要差分の通常統合と今回の保守公開確認まで進めました。未採用・研究保存を無条件にmainへ統合した成果ではありません。
