# #430 current-main separation — 2026-12-28

既存PRの4fileをmain43959429へ分離、69ab348dを作成。MTT ordinary CPU beat180ms、Cash450/Board380ms維持、all-in fastpath/actor/controller/cleanup/effect依存の変更なし。独立16assertionsとunit5成功、safety50/54/65/66、build/lint0err3既存warning。元Appのimport/delay2箇所以外はbaseと完全一致をQM確認。

同headのproduction buildを作り直し、local preview `--base /` で127.0.0.1:4381/gameだけを操作。release.jsonが69ab348d一致。45entrant local-stage開始callback2.7ms/firsthand12ms/firstHero720ms、pageErrors0。単発のheadlessChromiumであり現mainとの同条件before/after速度比較ではなく、物理iPhoneや長時間readabilityの証明でもない。devserverでも単発firstHero718ms。

最初のpreviewは既定serve base/devとproduction assetsの不整合でhelper待ち60秒timeout。原stderrを保持し、build head identityを固定・preview base/を明示して成功した。公開URLへ測定scriptを実行していない。scriptの既定URLがpublicである点はQM記録に残し、今回の環境変数は常にlocalhostを明示した。

sameSHA CI/security、#679修正との組合せ、実機の読みやすさ/反復切替は未完。Actions無料枠を確認できないためremoteCI追加なし。merge/deploy/モデル変更/研究run/未使用holdout消費なし。候補を採用しなければ現公開版影響なし、将来統合後のrollbackは対象commitを既存承認経路でrevert。
