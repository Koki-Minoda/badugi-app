# PR357 固定head独立QM所見

対象d1290f8455bdbc5ae5ee9c42865b86eab3d9675b / base cf1b822ec985794ba0956112f27ca3a0518b8af1。4file26追加3削除、treeはDeveloper1335と同一、元32d+mainの通常merge履歴を確認。sourceclean。

legacy evaluator kickerはAce0/T9/J10、UI閾値はAce1/T10/J11。badugiEquity rankHand.highのみ+1でUI単位へ揃え、score/ranksによる手の順位やshowdown equity比較は変えていない。FinalDrawの宣言済みT-high仮想ベットモデルはkicker<10に修理。これを正しい実戦戦略/Coach認定/学習効果/実EVの証明にはしない。

独立Node22固定probe175 assertions PASS。8〜Kの6kicker検証＋14閾値×6rank×lead/call=168＋FinalDraw T-high pat1.5の1。remainingDraws0の決定的fixtureで、研究dataset/未使用評価/モデル推論・学習は0。probe/result/receiptを保存。

root同head12prechecks全exit0、全rawlog hashを独立read-only照合。target unit17/17、tier1 396files3019pass1既存skip、安全50/54/65/66、parser11、OSV54/0と402/0、lint0error3既存warnings、build/ONNX/diff等。QM再実行と重複計上しない。

既存OAuth Claude Sonnet4.6/toolMCP空の別provider1回は00:17:51–00:19:41 UTCでexit0/is_errorfalse、code/doc blocking0。原所見は英語のまま保存。CLI modelUsageは内部Haikuも含むため全内部処理Sonnetのみとは主張しない。原resultと末尾LF追加Markdownは別hash、実mdhashはreceiptと照合済。raw-private/stderrは金融項目を含み得るため非公開。

## 原provider所見の事実補足

唯一Low Finding3は『Q-highへのfixture変更がclose choiceの意味を弱めた/名称変更推奨』という留保。ただし現testには変更hunk直後にactions[1].loss<CLOSE_EVのassert、最終loss整合、closeChoices集計assertがそのまま残る。reviewerへ渡した差分はこの未変更部分を省略し、原所見は上限assertを数えていない。現17test成功はこの上限も満たすので、『closeを検証していない/大差になるはず』という推測を修正根拠に採用しない。追加test/provider/元所見上書きはせずfulltest抜粋をprovider-finding3-context-addendum.jsonに保存。

原Finding1の150boundaryは誤算。正確に168threshold+6kicker+1FinalDraw=175。providerが実filesystem/hashを再計算したという意味でなくQMが照合した固定packetを読んだレビュー。

未実施のremote全18QA、freshhead/base/threads/CLEAN、統合後main配備/公開確認はrootの必須工程。通常merge/既存autoprodはHuman既委任で再承認不要。#354修理と戦略認定/Coach/モデル採用/#417実機Gateを区別する。source/push/CI/GHmutationはQM0。
