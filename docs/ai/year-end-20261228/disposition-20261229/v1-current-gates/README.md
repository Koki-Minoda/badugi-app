# #292：10 Core × mode × Release Gate台帳の限定公開案

既存320行の公開用projectionです。**4 partial／316 not_verified／PASS0／N-A0**をそのまま保持しています。台帳整備の成果であり、全Gate合格・v1完成・新たな320件の開発義務を宣言する資料ではありません。公開採録と#292限定Doneの判断は別工程です。

[ledger.json](ledger.json)／[scope-and-gates.json](scope-and-gates.json)／[evidence-index.json](evidence-index.json) を一組として参照してください。各rowのkey・stateは元台帳と同一で、内部参照だけを同梱要約へ接続しています。別の管理台帳を新規生成したものではありません。

## source・versionと時点

- source M3 `e78fc3fb0c2dab01dc848ca5aa00c90fa0fb1040`、tree `58c72bd3470ce3e9af40cf4ea4e9781f4e758455`。
- version `M3-local302-QAObserved-through-20261229T162902Z`。元preparedAt `2026-12-29T16:37:03.942740+00:00`、local証拠through `2026-12-29T16:29:02.775426+00:00`。
- 元台帳のremote/public cutoffは16:16 UTC。元16:16版は320未確認で凍結し、後発local18から4rowだけpartialへ更新した履歴をevidence-indexのHISTORY-1616へ残しました。
- 後発のM3自身CI／backup／配備／公開監査／公開UI18と302・303の限定完了は、[既存固定milestone資料](https://github.com/Koki-Minoda/badugi-app/blob/31f23bbd449a7d99132f179c26777c3bbb62e78f/docs/ai/year-end-20261228/disposition-20261229/milestone-M3-20261229/README.md)で別観測として参照します。その資料のPR snapshotは17:07:34 UTCで、682当時openを現在へ転記しません。
- root保存checkpoint17:53 UTC（依頼名17:55）ではM4 main `134be68955a0a2981bdf61f33748d69da2e2cb68`、[M4 CI](https://github.com/Koki-Minoda/badugi-app/actions/runs/52573852754)進行中、公開最終17:30:02 UTCはM3でした。[Issue123](https://github.com/Koki-Minoda/badugi-app/issues/123)は管理参照であり、可変本文をこの固定snapshotへ遡及しません。
- 後発の別source `c76fd4e698d16f21d3bf67e18c601b8e2002bbcf` のQA60／100kは、このM3 rowへ加点していません。旧成功・後発成功・CI一般合格を全320枠へ配賦しません。

## #292の限定Doneとの対応

[Issue292](https://github.com/Koki-Minoda/badugi-app/issues/292)のDoneは、台帳と証拠参照、全難度RL／追加ゲームのPost-v1分離、未確認PASS禁止、SHA／条件／結果／失敗・未確認の記録です。全GateのPASSはDone条件ではありません。本4fileの独立scope／privacy確認、実在する公開参照・commit binding、既存Issueへの記録が揃った後に限定Doneを判断できます。現在このprojection自体でcheckboxやIssue状態を変えていません。

旧PR298保存head `d5103943efe2ab5975d225298d23c43f3cbe3071` の形式・契約を再利用しました。旧254未確認／10partial／56N-A・sampled結果・exposureは自動転記していません。出典とhashはevidence-indexのHISTORY-298を参照してください。全難度RL・追加ゲーム・大規模拡張はPost-v1です。

## modeの扱い

10Core × cash／tournament／mix／p2p × G0〜G7で320枠です。mode表はsource上のcatalog／menu／preset／allowlistの宣言であり、実提供・対局品質の証明ではありません。P2Pはsource上3種許可・7種拒否ですが、これだけで全GateをN-Aにしません。Career selector5種から他種のgeneric MTT不可能も断定しません。未提供／未確認のmodeを新しいv1必須開発へ変えません。

<a id="E12"></a>
## E12：元時点のlocal18と4 partial

実行16:27:38.289282〜16:28:19.694532 UTC、M3の分離local production build。18expected、unexpected／skip／flaky／testretry各0、成熟度QAObserved、**当時の最終独立QMはPENDING**です。この旧時点を後発公開受入で書き換えません。

| row | 限定観測 | 未証明 |
|---|---|---|
| NLH／cash／G3 | live記録表示1＋forced auto-next保護2 | 全Play UI、自然100hand、物理・初見・戦略 |
| NLH／tournament／G3 | readonly表示geometry5 | 実MTT route／controller／engine／賞金・戦略 |
| Stud8／tournament／G3 | 同5 | 同上 |
| 2-7 TD／tournament／G3 | 同5 | 同上 |

15geometryは固定App sourceがtournament-mttへ切り替えるsynthetic表示で、URLのcash表記を実modeに使いません。E12には元proof hashと同梱scope要約だけを置き、raw証拠は同梱しません。直後のprocess cleanup未確定と別時刻の完了観測も分けて保持しています。

## Gateごとの残課題と次の有限作業

以下の担当・次行動はGate全体の引受／合格ではありません。元台帳のwholeGatePassは全てfalseです。

<a id="G0"></a>
### G0 — Critical Stability

担当scope：統合／運用担当・QM。次の有限作業：公開P0／重大P1の現況、417の物理原症状、296の恒久排他を既存Issueで追跡する。一般CIやM3限定公開受入だけで全G0合格としない。

<a id="G1"></a>
### G1 — Core Game Quality

担当scope：既存Core QA担当・QM。次の有限作業：294の固定source／実行条件／停止条件と勝敗・合法手・chip/card oracleを揃える。旧sampled／旧100k／局所unitを全Core長期合格へ移さない。

<a id="G2"></a>
### G2 — Tournament

担当scope：既存Tournament担当・QM。次の有限作業：対応するconfig／variantの来歴を固定し、bust／table merge／resume／Next Hand／完走を既存501／303の範囲から分けて検証する。未提供組合せを新規開発要求にしない。

<a id="G3"></a>
### G3 — UI / UX

担当scope：既存UI担当・QM、実機／初見の実施担当は未確定。次の有限作業：本台帳の4partialは上記E12の局所観測に限定。後発302公開受入は別参照とし、物理417・初見507・その他UIは残す。

<a id="G4"></a>
### G4 — Visual Design

担当scope：既存UI担当・独立視覚review担当は未確定。次の有限作業：293の優先6画面と状態を固定し、局所geometryと全体の視覚的一貫性を分けて確認する。

<a id="G5"></a>
### G5 — Learning Loop

担当scope：既存学習UI担当・独立学習評価担当は未確定。次の有限作業：根拠ある認定局面からScore→Why→Leak→Drill→Replay→成長を検証する。Replay機能の存在やルール問題を学習効果へ転記しない。

<a id="G6"></a>
### G6 — Coach Quality

担当scope：既存Coach担当・QM、独立戦略review担当は未確定。次の有限作業：NLH／PLO／2-7 TD／Badugiの4候補は正式認定0/4。baseline・未見評価・confidence校正・独立戦略reviewと保留を確認する。guard修正を戦略認定にしない。

<a id="G7"></a>
### G7 — Release Operations

担当scope：既存統合／配備担当・QM。次の有限作業：同一SHAのCI・backup・deploy・公開監査・対象QAを別証拠で束縛し、物理・全製品受入の未確認を維持する。未来の定期実行成功は保証しない。

物理iPhone原症状、初見評価、全Core長期品質、正式Coach、学習効果、正式モデル採用は未完です。局所UI／単体／CIの成功と混同しません。新たなQA・研究・データ使用はこのprojectionでは実行していません。
