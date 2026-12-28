# PR #284 固定最終headの独立確認

対象 `467d7cb33440c3c16f9a9fc4fe5a69f41cde88d0`、base `43959429993f9d6cc7a1c6369b1b185a37852d55`。root Developerと別のQMコンテキストで実施。source/設定/CI/本番/ポート/npmを変更していない。この文書はmerge・deployment承認ではない。

## 履歴・scope・source

- 元PR head `8d1470c5de55504e9fcdaf7ba93da43791ef8699` とbaseは最終headの祖先。元audit refを維持。既存original bundleをread-onlyでverifyし、list-headsも8d1470を確認。`original-preservation-proof.json`。
- base比の差分はsecurity doc、package.json/lock、parser regression、draw schema/testの6fileのみ。`fixed-head-source-review.json`、`final-six-files.diff`。
- 先行c598f93cとの差分はsecurity doc1fileだけ。機能5filesのgit blobは完全同一。これは旧head QAを最終headへ転記できるという意味ではない。
- 修正docは元security-e939とcombined-c598のscope、歴史的3016件、旧再現reported/raw未保存、Node24の限定3casesと固定receiptを明示。元doc/先行providerレビューは履歴で保持し、当時の未実施をPASSに書き換えていない。

## 最終headでの今回の検証

- QM独立oracle: 最終worktreeへimportを変更し対象SHAを明示して一回実行。D01/D02/S01、collection前後、raise/reraise/call、次street、folded contributionを**35状態151assertions PASS**。期待値は開始chip−残stackで、source内のpot式を期待値へ流用しない。`check_draw_pot_final.mjs` / `draw-pot-final-independent-result.json`。
- rootの最終head基本QA receipt/rawを独立読取: Node22.24.0、9stepsすべてexit0。tier1 396files/3018pass/1既存skip、safety50/54/65/68、parser11pass、offline install/lint/build/ONNX/diffも完了。実行者はroot、QMの151検査と重複計上しない。`../qa/prechecks.json` とログ。
- 最終headの既存distをread-onlyで照合。release.commitは467d7cb3、CSS2filesのhashはdoc値と一致。`final-build-readonly-evidence.json`。buildを重複起動していない。

## docの全直接リンク

6URLを読取確認。Issue679はopen、元CI run52212093496はdependency-security failureを保持（他jobのfailure/cancelもあり、全CI成功とは言わない）。公式GHSA2件は修正版8.1.1/7.1.8と一致。reportとNode24 receiptは両方commit771d23b4固定URLでGitHub pluginから実取得した。`pinned-link-0.json` / `pinned-link-1.json`。

Node24 receiptはc598対象の2026-12-28 03:55 UTC、3つのparser新規casesだけのexit0で、全Node24製品認定でも最終467d7cb3のNode24実行でもない。固定reportのc598基本QA/長時間QAを最終headのQA成功へ転記しない。

## レビュー根拠の訂正を保持

前providerの「betとpotsは同時に正にならない」は誤り。collectionで同じstreetのchipをbetからpotsへ移しbetを0にする。次streetではcollected12とnew live bet2が共存し、metadataはcollectedのみなので和14が正しい。151検査と実engine/controller sourceが根拠。

「git diff --checkがCSS byte一致を証明する」も誤り。diff-checkの成功はCSS比較の証拠に使わず、実artifactのhashを使用する。元レビューを消さず補足で誤説明を訂正する。

## 別providerと残Gate

既存Claude CLI subscription OAuth / requested model claude-sonnet-4-6 / tools・MCP無効の最終レビューは、`provider-final-review.md` と `provider-final-receipt.json` に別記する。未生成時は未審査でありPASSではない。raw-private stdoutは財務等を含み得るため公開しない。

2026-12-28 07:10:06 UTC、最終providerがexit0 / is_error=falseで完了。code-blocking0/doc-blocking0、先行doc4件をresolvedと評価。最終headの6file差分と修正doc、固定engine/controller source、新151検査とroot同head基本QAを見た静的レビューであり、provider自身はテストを実行していない。初回240秒timeoutは別receiptと成功receipt内に保全。modelUsageにはCLI内部HaikuとSonnetが記録され、全内部処理がSonnetのみとは記載しない。明示body modelの自動fallbackは設定していない。

今回の範囲で新規code blocking findingは確認していない。別provider最終判定と未解除Gateはその原本に従う。QM自身はfull browser/remote CI/物理iPhoneの最終head確認を実施していない。rootが同headで開始したGitHub CI run52244822910は完了結果をその原本で追跡し、進行中をfull PASSとしない。既存c598長時間QAは別head証拠。実EV/モデル認定、公開版確認、本番配備は未実施。CEOのmain統合委任を自動deployの本番配備承認へ拡張しない。rootが承認境界を別途確認する。
