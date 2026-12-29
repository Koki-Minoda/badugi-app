# #357 性能修正最終候補 — 独立QM

対象24f512877d8365de01f559d955edf7defed9dc52、base実main固定cf1b822ec985794ba0956112f27ca3a0518b8af1、parent D129。main比4fileのみ。rank単位修正と、同じcache keyを作る局所最適化＋公開permutation回帰。元D129 CI52416045196の3draw5000ms timeoutは実FAILのまま保持し、新headへQA/レビューを転記しない。

## 独立static同値性

5比較は(a,b),(c,d),(a,c),(b,d),(b,c)。最初に2pairを整列、次2比較で全体min/maxを外側へ置き、最後に中央pairを整列する。旧4枚sortと同じa<=b<=c<=dになる。4桁base52 keyの式は不変、値は52^4未満でNumber安全整数域内。元cards配列をmutationせず、evaluateIds(cards)に渡す順も不変。同じkeyで同じ初回評価をcacheするので、同強度subset/tieの初回決定順も変えない。

rankHandの全呼出を確認。prepareは2hand各4枚と有効ID0〜51/重複無しを検証する。exactShowdownはcalculatePreparedの条件により、元4枚またはkept3+1。simulateは4枚以下のkeptをwhileで4枚に補充した後にだけ呼ぶ。任意長の外部inputをこのprivate関数へ通す新経路はない。したがって可変長sortの一般化を失う問題は現在call-siteで発生しない。

試行数/deal生成/seed/乱数進行/early exit/score/keep/Mapは未変更。source変更にcacheの新追加や戦略policy変更を含まない。rootの6497400順序全数key同一証拠とpublic3draw全出力SHA428abdf...不変をレビューし、QMはその全数計測を再実行していない。

## 同headの確認

既存175rank境界probeを今回24fへ再束縛しPASS。remainingDraws0の決定的公開fixtureで8〜K×0〜13のlead/call境界とlegacy kicker、FinalDraw T-high pat算術だけを検証。戦略認定/研究評価/holdout消費ではない。

root今回12prechecksを対象SHAと全log hashまで独立照合。target18/18（576permutation組を含む新1test）、tier1 396files3020pass/1既存skip、安全50/54/65/66、parser11、prodOSV54/0/all402/0、lint0err3既存warning、build/ONNX/diff等。これをQM実行と重複計上しない。

rootの順序反転2pair local old1142–1194ms/new約762msは局所性能の証拠。元CI負荷/timeout原因の再現や一般速度保証ではない。旧standalone基準1.22秒も5秒CI timeoutのflake解消証明ではない。timeout/trials/手数/断言は削減していない。新同headの全remote CIが必須。

## 別providerと公開表現

固定24f/maincf1の4file全diff、call-site前提、network代数、root全数/局所比較receipt、今回12QA/175probe、full close-choice test（既存CLOSE_EV上限assert含む）を既存OAuth Claude Sonnet4.6/toolsMCP空へ1回渡し、00:37:43–00:40:50 UTCにexit0/is_errorfalseで完了。code/docstring blocking0、Low F5（practice由来fixtureとclose-choice検証の結合の残留留保）と既存lint、未完process Gateを所見として受領。原D129レビューと新所見は分離する。要求modelはSonnet4.6、CLI内modelUsageにHaikuも含まれ全処理Sonnetのみとは主張しない。

### 原providerへの事実・工程補足（原本未変更）

- F5は既存のloss<CLOSE_EV上限とloss整合assertが保持され、単にtestを弱めたものではない点を今回reviewerも確認。practice由来の当該ケースとの直接結合は変わったという非blocking留保は残す。hypothetical modelの局所テストで、実戦最適性の証明にはしない。
- F7 HIGHの旧D129 CI FAILは歴史原本として不変に保持する。新24fでの必要local/remote QAが現在の採用Gateであり、旧headの再実行やFAIL→PASS書換えを要求しない。新最適化でCI負荷原因を完全再現した/flake解消と判断したわけでもない。
- F8 HIGHのremote18QAは統合前の必須工程。fresh head/base/review threads/保護確認もrootが行う。main push CI/配備/public確認は統合**後**の必須完遂工程なので、原結論の「すべてmerge前完了」という読み方は時系列上採用しない。通常mergeと既存autoprodはHuman既委任、QA免除とは別であり、再承認を要求しない。
- 原summaryの6497400順序の「permutation invariance」は**cache keyの同値性**に限定。全手札の全EV/keep順をその6百万回で検証したと拡張しない。576組公開回帰と175境界probe、全3draw返値同一は別の限定証拠。元cards順をevaluateIdsへ渡し同key/同first-miss順を保つというstatic根拠が、subset tieの選択順を勝手に変えないことを支える。evaluatorの全出力が任意順序で常に同一と一般化しない。
- ツール無しreviewerは供給固定source/receiptを読んだもので、QMと独立にfilesystem hashや6百万ケースを実実行したという意味ではない。原process所見を新code欠陥数へ混ぜず、未完の新CIをPASSにはしない。

原provider result文字列と末尾LF追加Markdownは別hash。Markdownの行末spaceを含む原bytesは変更しない。root公開curationで.gz原本/normalized copyを使う場合は変換と各bytes hashを別管理し、normalized hashを原receiptのhashと混同しない。raw-private/stderrの金融/認証情報は公開しない。

通常merge/既存autoprodはHuman既委任で再承認不要。remote CI、freshbase/head/threads、統合後main QA/配備/publicは未完の別必須工程。rank算術修理は仮想EVモデルの単位整合であり、Coach/戦略/強さ/学習効果/物理#417認定を含まない。source/GH/CI操作0。
