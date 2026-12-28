# PR #430 最終main追従head — 独立QM確認

対象 `71f93c17c9d45d313fbd7fe952aa47ea2e1a51c0`、base実main固定参照 `db9153a95e150a6fccb86037a982032bd942e0fd`。2026-12-28 UTC、実checkout `mgx-pr430-final-main-20261228`。parentsは既存候補a514と実main db9153の通常mergeで、元PR履歴を保全。確認時clean。GitHub mainの将来最新状態やremote CIの完了を主張するものではない。

## 独立に確認した差分・仕様

- base比4ファイル／89追加3削除。全4blobは既存timer準備dd9と同一、4ファイル以外のtreeはmainと同一。保留Draw pot・モデル・registry・依存・workflow変更を含まない。
- App全体は変更importとdelay式を元に戻すとbase sourceと完全一致する。actor／合法手／phase／controller同期／既存fallbackの本体を変更していない。
- helperはMTT一般NPCを180ms、Cash一般NPCを450msとし、Board専用BET分岐は従来380ms。`isTournament` はApp482行で `mode === "tournament-mtt"` と定義され、同effect依存配列13451行に既に含まれる。mode依存追加欠落という新バグはない。
- all-in NPC DRAW即時経路とhero除外は維持。一般timer13431行はこのselectorを使用し、13433行のcleanupはclearTimeout。pending timerの取り消しと、既に開始してawait中のasync callbackの取り消しは別であり、後者をclearTimeoutだけで保証しない。
- async controllerの復帰後にcontroller/state/phaseの同一性、ONNX復帰後にhand/phase/turn/player/betのguardが既存sourceにある。今回そのguardは無変更。Cash↔MTT実機in-flight競合を完全排除した証拠とは扱わない。
- 測定scriptは未指定時 `http://127.0.0.1:3000/dev/` を使用し、明示MGX_APP_URL overrideを保持する。旧provider F1のpublic URL既定値は除去済み。通常アプリ実行から自動でこのscriptを呼ぶ差分はない。

## 同head局所QAの照合

Developer今回13steps全exit0。receiptのheadと各raw log hashをQMがread-only照合した。Node22.24.0、offline install、timer unit5、lint0errors/3既存warnings、build、ONNX build、tier1 396files/3017pass/1既存skip、安全50/54/65/66、parser11、OSV prod54/0／all402/0、measure script Node syntax、diff check。これらをQM再実行の件数としては計上しない。npm実行ファイルの保存directoryはNode24配下だがtask PATHはNode22を優先し、runtime22.24 receiptがある。remoteのexact runtime patch／全Node24製品保証を補完しない。

## 品質上の限界

新unitはselector true/falseを直接確認する一方、既存 `scheduleLikeNpcAutoEffect` は450ms固定である。5unit成功は実AppのMTT180msタイマー境界、mode切替時のReact cleanup、進行中async競合の直接検証ではない。単にtest helperへisTournamentを追加して実Appの挙動を検証したと誤認しない。

測定scriptの `heroTurnMs` は `turn===0 OR phase===HAND_RESULT` で成立するため、heroの実行機会を必ず意味しない。単一NPCのdelay単体指標ではなく、乱数・model load・複数NPC actor順を含み得る。旧69headの単発720msを今回headの実測／paired改善率へ転記しない。今回headの新しい時間計測・実指操作・180ms可読性評価は未実施。人間が複数CPU actionを読めることや#417フリーズ解消をこのPRから断定しない。

#417物理iPhoneやFriendAlpha／MGX v1全体のGateは別に維持する。別Gateが未達というだけでこの4ファイルに新code defectがあるとは計上しない。一方、当差分に新たなmaterialな可読性／安全性の根拠が見つかった場合は別途blockingとして報告する。

## 別providerレビュー・権限

同headの4file全diff、固定App隣接source、今回13QA、上述の限界を渡して既存OAuth Claude Sonnet4.6／tools/MCP空の別providerレビューを1回実行。11:16:29–11:17:49 UTC、exit0/is_error=false。code blocking 0／doc blocking 0、新規materialなコード安全性・可読性問題は未検出との所見を受領した。旧69コンポーネント所見のPASS転記ではない。raw JSON／stderrに含み得る金融項目は公開しない。要求modelはSonnet4.6だがCLI modelUsageには内部Haikuもあるため内部処理全部がSonnetのみとは主張しない。

provider原本のINFO／LOWはMTT180とBoard基数の数値一致、measure configの将来シリアライズ前提、Cash450固定unit helperのcoverage限界。いずれもblocking0という所見を原本のまま保持する。後者のcoverage限界や180ms実機可読性を、今回実行済みの証拠へ書き換えない。

### 原provider所見の適用範囲補足

- 原[8]の「全ローカルCI」はDeveloper今回local13QAのことであり、GitHubの同head remote CIではない。原表がremote CI等を「後続フェーズの質的限界」と一括した部分を、必要CI／releaseチェックの免除として採用しない。rootが同headの必要CIとrelease／公開確認を行い、その実結果まで統合Gate判定を完了しない。
- 原[6]のguard無変更はソース同一性の所見。タイマー短縮で実行時の競合機会が変わらないことや、全in-flight race不存在まで証明しない。clearTimeoutの保証はpending timerに限る。
- 原[2]の将来config拡張リスクは仮定であり、現configに関数／循環参照を発見した結果ではない。追加read-only source確認では `tournamentStages.js:173–175` がrepositoryへ委譲し、`tournamentRepository.js:17–58,145–149` が現stage／blind-sheet値からplain objectを構築する。今回configを評価／browser実行していない。Playwrightのシリアライズを単純なJSON.stringifyだけと断定する必要もなく、現時点の新欠陥として数えない。
- 原[3]が定数を単体で担保とした点も限定する。unitはselector戻り値と既存定数の比較・450より短いことを確認し、180msの正確値は今回固定helper sourceからも照合した。実Appタイマーの180ms境界はunitで未検証のまま。
- providerの各PASSは渡したcomponent証拠に対する所見であり、#417／FriendAlpha／MGX v1／モデル採用の認定ではない。別Gateを当PRの新code failureへ混同せず、当PRの必要CI／品質確認も省略しない。

Human CEOは通常main統合および既存の自動本番配備を明示委任済み。この範囲の再承認は不要。新しい設定／支出／契約／モデル正式採用／#417解消の承認へ広げない。今回headのremote CI、必要なrelease/public確認は別作業であり、未実施をPASSにしない。

source・npm・port・push・CI・mergeはQMから変更していない。独立性は実装担当と別のQM文脈＋供給sourceを読んだ別providerレビューの範囲であり、実機試用や第三者人間の認定を捏造しない。

## 証拠

- `four-blob-source-rebind.json`／`four-file.diff`: actual main比4file、全tree差分とApp2編集のみの証明。
- `same-head-qa-readonly-summary.json`: 今回13stepsとraw log hash／件数。
- `../prechecks.json`: Developer今回実行receipt。
- `provider-final-review.md`／`provider-final-receipt.json`: 完了後の別provider所見。raw result文字列と末尾LF追加後の実Markdown bytesは別hash欄で記録する。
