# #681 head5cefb5e0 PR CI最終観測 — 2026-12-28 18:52 JST

run [52259102181](https://github.com/Koki-Minoda/badugi-app/actions/runs/52259102181) は **success**。18:52:28 JST（09:52:28 UTC）にterminalを観測し、監視を終了した。対象PR681/head `5cefb5e0205063f6ad04119f22d1be9cc7054de2` / event `pull_request` / attempt1を全snapshotで束縛した。**全18QA成功、deploy skipped**。PR eventの配備skipを本番配備成功としない。旧runのSUCCESSやFAILを新runへ引き継いでいない。

quality job161608323871は17:48:23 JSTに成功。完了raw logではNode v22.24.0/npm10.9.9、tier1 396files/3016passed/1skipped。旧headで失敗したBadugi rangeの2timeoutはこのattemptで再発しなかったが、原因解明・性能改善の証明ではない。mobile-webkit job161608323959も18:08:16 JSTに成功。

実checkoutは `refs/pull/681/merge` の `59f24fda08256bce40fd970ff83ba4046e39cf1b`。quality logとGitHub commit objectでparent main43959429/head5cefb5e0、tree双方 `506e2f81502ddd613ed44507006ae66635142ed0` 一致を確認した。head commit/PR merge checkout/将来main merge/public releaseは異なる。tree一致はsource一致で、品質・モデル採用の認定ではない。

core5 android/desktopおよびmobileの完了ログもprivate-rawへ保全し、公開向けに使える限定抜粋とSHA256 receiptを作成した。 core5は各106pass＋public cash35pass、mobileは57＋6＋14pass。実Node patchはquality22.24.0に対しcore5両方/mobile22.23.5であり、全jobを同patchとしない。artifactは `stop-artifact-metadata.json` にID/name/bytes/digest/期限を保存し、本体を全件downloadしたとはしない。

本監視の変更操作0。CI rerun/cancel/merge/deploy/GitHub投稿/設定変更は行っていない。main merge後の新SHA QA、承認された配備、backup/preflight、公開版・物理iPhone確認はこのPR CIの成果に含まれない。
