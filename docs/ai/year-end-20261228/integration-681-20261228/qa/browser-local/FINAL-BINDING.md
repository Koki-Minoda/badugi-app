# Final 5ce — 局所browser4件の実SHA束縛

担当Developer（Codex）。対象 **5cefb5e0205063f6ad04119f22d1be9cc7054de2**。2026-12-28 **08:40:58–08:41:58 UTC / 17:40:58–17:41:58 JST**に実行。rootの同head prechecks11件全exit0完了後に起動し、sourceを編集せず、同headを実際にserveして検証した。

| 同headで実行した局所scope | 結果 |
|---|---|
| Desktop Chromium geometry | PASS、30 samplesすべてhover=true、最大hitbox変動0 CSSpx |
| Android Chromium geometry | PASS、30 samplesすべてhover=true、最大hitbox変動0 CSSpx |
| iPhone WebKit geometry | PASS、30 samplesすべてhover=true、最大hitbox変動0 CSSpx |
| 元iPhone WebKit draw/resume case | PASS、44.5秒 |

geometry3件は計9.8秒。font-ready待ちとhover成立の追加assertionも実行済み。全4traceの実ページ `mgx-release` metaが**5cefb5e0…**に一致することを抽出検証した。source/served SHAを同一blobという推論だけで置き換えていない。

新headと8345の差分はsecurity説明doc13行とE2Eの強化2行。UI実装blobは8345と同一で、source-binding.jsonとstronger-regression-delta.patchへ記録した。元8345の回帰/元draw結果は別の履歴証拠として保全。c52のbrowserは一度も起動していない。旧c1のgeometry3FAILと元CI実FAILは保全したままで、繰り返していない。

実行は元project/device/viewport/15000ms action timeout/240000ms test timeout/既存fixture/全assertを維持した局所filterであり、14case mobile matrix全体ではない。Desktopはmouse、Android/iPhoneはtouch emulation context上のPlaywright mouse pointer/Locator.click。物理fingerやtouch `tap`、#417実機品質、model強さは検証していない。元CI15秒timeoutそのものはlocal再現しておらず、この束縛だけでremote CIのFAILを解除しない。

全リクエストはlocalhost限定proxy（非local接続のblock記録なし）、使い捨てSQLite/既存QA account fixturesを使用した。own backend/frontend/proxyだけを終了し、3000/8000/18089は全free。root worktreeはHEAD5ce・tracked clean、source編集0。push/CI/merge/deployなし。

現在の結果の入口はfinal-browser-summary.json。prepared-not-started.jsonは開始前の状態記録であり、現在の未実行状態ではない。root prechecksは../prechecks.jsonの参照/hashとして残し、Developerの独立再実行として数えていない。

- final-browser-summary.json / geometry-results.json / served-sha-observations.json
- fixed-regression-run-receipt.json / fixed-draw-run-receipt.json
- source-binding.json / stronger-regression-delta.patch
- config/runnerはrepo外。private-raw/内のauth/SQLite/画像/trace/logは非公開で保持し、GitHubへ転記する場合はこのsummaryとhashだけを使う。

残Gate：最終headの全Tier1/全14mobile matrix/全18QA/security/独立QM/provider review/branch protection/main merge・本番外部作用の承認管理はrootが原本で確認する。local4件を全workflow PASS・配備成功・実機PASSへ一般化しない。
