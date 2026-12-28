# doc追加reviewの補足事実（原レビューは保持）

対象SHA: `c598f93c8cc03b4907da75d8b4cff4f44414ebfe`。原provider結果 `doc-review.md` とreceiptは書き換えていない。この補足はQMによる証拠照合であり、provider指摘の正式close・release承認ではない。追加provider呼出し、QA、build、browser runは行っていない。

## 完了状態

- 既存Claude CLI subscription OAuth、要求model `claude-sonnet-4-6`、tools/MCP無効で文書限定レビューを実施。
- 初回52,470文字のパケットは240秒timeout。receiptを `doc-review-attempt1-receipt.json` に保持。
- 短縮12,934文字のパケットは2026-12-28 03:50:12〜03:52:16 UTCにexit0 / is_error=falseで完了。入力/出力hashは `doc-review-receipt.json`。modelUsageにはSonnetとCLI内部Haikuの両名が記録されており、全内部処理がSonnetのみだったとは記載しない。明示したbody modelの自動fallbackは設定していない。
- provider結果はcode-blocking0、doc-blocking2（旧再現/Node24のorigin不明）、doc曖昧2（旧test数/CSS証拠）。F03の「同時に正にならない」は明確に訂正し、正しい和の結論は維持した。

## 原review F-D04中の誤説明

`git diff --check` のexit0はdiffの空白・競合マーカー等の検査結果であり、生成CSSとbaselineのbyte-identityを証明しない。原review F-D04の「diff-check exitCode0はbyte-identityを支持する」は誤りとして採用しない。CSS同一性の証拠は実ファイルの比較/hashでなければならない。

今回は既存distファイルを読取hashし、`doc-evidence-existing-artifacts.json` に記録した（再build・再QAなし）。docの2値は、元security worktree、旧MTT preparation worktree、現在c598 worktreeの既存CSS全てと実際に一致した:

- `index-BVQ__a9u.css`: `143df11ce37c6be8881695ca8fb2a16a68c724875a77a462156a90b5c371407e`
- `ui-support-CGhC6wAc.css`: `720decf79b8e9bfb85f11fbe2af9791c17c3a940f241bd72d55b2ae911730f31`

artifact provenanceを混同しない: security worktreeのHEADはe939だがdist/release.jsonはcommit43959429（commit前build）。旧MTT側のdistは750b8ed5、現在candidateのdistはc598f93cと明示されている。750b8ed5のbase比差分は4Python filesのみでUI/CSS source変更なし。ただしHEADが今e939だから過去distがexact-head e939証明になるとはしない。この実測は記載hash値と比較対象CSSの一致を補う証拠であり、未実施CIや当時の全build provenanceを補完するものではない。

## F-D03への追加実行結果

原providerはcompact packet内のc598 tier1 exitCodeのみを見たため件数は未確定とした。既存 `qa/setup/tier1.log` を追加で読取確認した。実行metadata `qa/prechecks.json` はc598へ紐付き、raw出力は**396 files / 3018 passed / 1 skipped**。log SHA256は `ca4c22d6e3974803c7734942ef26d837368deb1de65c2262806d742c045a4de4`。

doc line46の**3016/396はe939 security単独時の記録**であり、c598結果として書き換えて解釈しない。codeの正しさとは別に、元docのorigin/scopeが分かるよう記録する必要は残る。

## F-D01/F-D02の証拠状態

旧parse5 RangeError、旧selector10秒timeout、Node24での新3casesはDeveloperの当時tool出力として報告された歴史的観測であり、今回は別rawlogを入手していない。「rawが未保存」は「事実でなかった」の証明ではない。一方、固定c598で同じ項目を実施した証明でもないので、origin e939時点のreported observationsとして限定すべきというdoc scope指摘は維持する。

c598で修正版parser-securityがPASSする事実だけでは、古い版の再現失敗を実行した証明にはならない。原review F-D01の「新headのPASSを間接支持」という表現も、その区別を越えて用いない。新しい失敗実験をこの文書照合だけのために起動していない。

## 原providerが明示的に扱わなかったscope

doc lines32〜33の「No ... source patch ... application ... change is included」はsecurity単独4filesに限定して読むなら意図と整合するが、現在c598全6filesの説明としてはdrawObservationSchemaのruntime入力変更を含むため広すぎる。docは元e939と同じblobだが、そのorigin SHA/scopeは本文で明示されていない。これは追加のscope注意であり、providerが暗黙に承認した項目として扱わない。

## F03説明の正本

前の「bet/potsは同時に正にならない」を根拠として再利用しない。ラウンド移行時に**同じstreetの既払いchip**をbetからpotsへ移してbetを0にする。次streetでは収集済み12と新live bet2が同時に存在し、metadataは収集済みのみなので和14が正しい。providerの訂正文を元reviewへの補足として添付し、元本文・過去の誤説明が存在した証拠は保持する。
