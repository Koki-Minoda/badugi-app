# #299 限定100hand QA — 是正試行3/3成功

**固定source977959822a8effe935ad4ec64a3ea28f5d718bddで、指定の3ケースがframework含め成功。** 初回の1FAILはそのまま保存し、是正後の結果と別に数える。新規source変更、timeout延長、断言削減、同attempt再実行、研究/teacher/holdout使用、モデル/production操作は0。

| profile | browser engine | 実hand | 履歴 | Nextボタンの自動click | replay/cashout | framework | 所要秒 |
|---|---|---:|---:|---:|---|---|---:|
| Badugi desktop | Chromium | 100 | 100 | 99 | PASS | exit0/1expected | 1087.57 |
| 2-7 Triple Draw Android相当 | Chromium | 100 | 100 | 99 | PASS | exit0/1expected | 395.56 |
| 2-7 Triple Draw iPhone相当 | WebKit | 100 | 100 | 99 | PASS | exit0/1expected | 405.78 |

各caseはunexpected/skipped/flaky0、workers1/retries0。sourceCommitと実servedCommitは全て9779、公開Issue299の再利用許可済みQA seed120261102。各別SQLite/既存testfixtureのみで、通常user/productiondataは使っていない。成功した新試行は300hands/保存履歴300/Next297、各UIはPlaywrightの実ボタン自動操作であり物理finger操作ではない。

開始02:49:15Z、終了03:20台Z（正確時刻FINAL-SUMMARY/cleanupを参照）、全体約32分で65分上限内。原spec20分、project30秒、原assertionを維持。追加globaltrace:on keyだけを除き、原config/project値を継承した。強制offを新設したりsourceを変更して通したものではない。2runnerは初回とbyte同一、変更したのは許可済みartifactpathbindingと追加録画propertyだけ。QM/rootの新固定plan承認を受けて1回実行した。

## 初回FAILと是正結果を区別

初回Badugiはゲーム100hand/履歴/replay/cashoutを記録したが、Playwrightの終了時30000ms timeoutで**FAIL**。後続2caseは未実行。その原log/JSON/SQLite/1.3GB未完成zipを削除・上書きせず、保存SHA256一致を再確認（OLD-FAILURE-PRESERVATION.json）。累積は**初回1FAIL＋是正3PASS、計4case-attempt**で、初回を0へ書き換えていない。

trace集約30秒枠に整合する元診断はbrowser-100/TIMEOUT-FINDINGS.md。是正後3case成功は記録設定が関係した仮説を支持するが、traceが唯一原因と確定したとは断定しない。原stackは無く、その限界も保持する。

## cleanupと証拠

自分のbackend/preview/proxy processgroupだけをfinally停止した。ports3000/8000/18089は全free、終了時HEAD9779/clean。非local拒否は事前canary1件だけで、実走中追加0。認証/production環境変数を継承しない既存allowlistを使い、新installは0。

status.json、cleanup-receipt.json、FINAL-SUMMARY.jsonが公開可能な集約。account/SQLite/生log/JSON/trace等はprivate-raw配下に保持し、公開要約へ混入していない。private integrity manifestは同private領域だけに置いた。元17localQA/差分/親/treeは350-integration-final/candidate.json、qa/checks.jsonとREPORTを参照。

## Gateへの適用範囲

M1旧sourceでNode14は8PASS/6FAIL、Replay15は1PASS/14FAILを保存し、9779ではNode14/Replay15＋既存3/history32＋Node14/tier1/safety等を再実行した。これに加えて今回の指定100hand3caseの実行証拠を揃えた。[#299](https://github.com/Koki-Minoda/badugi-app/issues/299)の必要な限定QAをroot/QMが判断するための成果であり、Issue/PRのclose/mainmerge/公開処理をDeveloperが行ったものではない。

#294の全Core100hand、物理iPhone #417、#302の新modal/sheet/focus/autoNext、Coach/AIstrategyの認定や人間の学習成果は未完・別scope。この300handをCEOの学習時間、AIの強さ、人間相手の勝率へ読み替えない。rootは別途既存全18CI/独立review/M1公開条件を確認して次の統合判断を行う。
