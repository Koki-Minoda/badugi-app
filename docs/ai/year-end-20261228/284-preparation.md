# #284 current-main separation — 2026-12-28

既存#184/#284の2fileだけをmain43959429へ分離しbc52b855を作成。D01/S01 engine forced bets1/2のポットを観測0としていた既存2caseを先に再現（2fail/5pass）。元PR差分を変更せず適用後7pass。explicit snapshot potの二重加算回避、metadata collected pot+street betsを維持。モデル/registry/公開を変更しない。

同head local safetyはknown50/onehand54/EV65/RL68、build、lint0error3existingwarning。初回は共用node_modules symlinkのWASM importがVite境界でDenied IDとなりsuiteがtests0で停止。旧ログを保全し、worktree内offline npm ci後に同じsafetyを完走した。実装不具合を隠した再試行ではなく依存配置の修正である。

独立QMは正規engine-state範囲の35状態/151assertionsとschema/TDcontroller36tests成功。sameSHA CI/securityは未実施で別Gate。main共通dev advisories2件はこのbranchにも残るため#679fixとの組合せ検証が必要。実controller EV、未知相手、D01学習契約、S01のNL/FL差異はこの2fileでは解消しない。モデル正式採用・merge/deployなし。rollbackは候補不採用、将来統合なら同commitのrevertを承認経路で行う。
