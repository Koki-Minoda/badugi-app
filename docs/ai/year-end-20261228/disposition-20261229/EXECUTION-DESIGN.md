# PR要否・部分採用・不採用整理の実行設計 — 2026-12-29

既存#678の継続。Human CEOの[明示指示](cleanup-delegation-receipt.json)を受領。通常merge/既存自動deployの前回委任も有効。新規規約・役員・Worker・routeは作らない。

## 1. 状態と許可遷移

|対象|現在|条件|次状態|実行者|
|---|---|---|---|---|
|既存PR|open|head同一・全差分を判定・不要/不採用/代替採用・保存復元証拠・依存確認・独立確認|closed（unmerged）|root Developer|
|既存PR|open|必要な部分がある|独立候補へ必要差分だけ抽出、元PRは証跡と採用先を紐付け|Developer|
|採用候補|local|同SHA必要検証・別provider独立review・全既存PRCI成功・freshbase/head|main通常merge|root|
|新main|QA中|全18QA成功|既存deploy→公開SHA/health確認|既存workflow/root観測|
|closed PR|closed|close途中にhead変更/依存の新証拠を発見|reopenしてblock理由を記録|root|

mergeのCI/quality skip・直接mainpush・force・未達GateのPASS化は禁止。単にmerge可能でないことだけを不要判定にしない。

## 2. 停止点と再開

comment直前/直後、close直前/直後、receipt保存前/後をjournalへ記録。各外部作用は独立でGitHub全体のtransactionではない。再開時は現在state/headとcommentIDをreadし、同じ通知を重複送信しない。comment失敗ならcloseを開始せずblock。close成功後のreceipt欠落は現在state/timelineからreconcileし、盲目的な再送をしない。head不一致・読取/認証/権限の永続失敗ではblock。sourceを書き換えて閉じない。

## 3. 権限

Human CEO:必要/不要整理と既存merge/deployを明示委任。root:GitHub mutations・記録・採用判断の技術実行。Developer:担当差分の抽出と検証。QM:別context/providerによる独立確認。研究担当:既存研究の凍結/実行契約を保持。Chief:事実の集約のみ。各agentが同じファイルやGitHub状態を並行更新しない。

## 4. 原子性の限界

Git commitはtree単位。CI/reviewはimmutableSHAへ束縛。PRコメント・close・ローカルjournal間には原子性がないため、作用前後の実API state/headを照合する。branch/checkpoint/研究dataは不変に保持し、closeで成果を消さない。GitHubmetadataの同時更新はfresh照合と必要時reopenで扱い、APIにないCASをあると主張しない。

## 5. 冪等性・禁止される再送

key=repository/PR/head/整理理由hash。既に同じ整理済みなら作用0でreceipt参照。同key異head/異判定はblockして再評価。validation/authentication/authorization/persistent errorはretryしない。研究run・評価データ消費は起動しない。

## 6. 復旧

closed PRは枝を残してreopen可能。採用差分のrollbackは対象mergeのrevertを既存配備規約で扱い、今回closeから実行しない。読取失敗は原因を特定し許容条件がある場合のみresume。研究のactive source/dirtyworktreeは変更しない。

## 7. 受入証拠

全62PRの必要/不要/不採用/後継/既存採用、対象files/hunks、現main、依存/現担当、保存head/bundle/fsck/restore、次の採用先、独立QM、実close前後を記録する。必要差分は意味ある回帰・現SHAのlocalQA・別providerreview・既存18CI・新main配備/公開確認を別に保存。閉じた件数を統合件数へ加算しない。Evidenceや研究結果の棄却はcode削除と区別し、GOVERNANCE Asset Lifecycleの永続記録を維持する。
