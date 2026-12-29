# #357 current candidate 24f — source/CI evidence separated

現head 24f512877d8365de01f559d955edf7defed9dc52 / basecf1。rank単位整合と4card cache-key allocation除去だけ。local12check/target18/tier13020pass1skip/独立175assertions/別provider blocking code0/docstring0。

6,497,400の一致はcache keyの同一性を証明し、全EV/keep順の網羅証明ではない。元evaluateIds順・score・乱数・試行数・制御経路を保つこと、公開固定fixture全返値の一致も別に確認。ローカル速度差はCIの負荷再現/元timeout原因の確定ではない。

旧D129のquality 3draw5000ms実FAILは不変保全。実source修正後に旧runの残jobだけsupersededとして取消、新24fのrun52418434722を実行。同head rerun0/timeout変更0/試行数削減0/保護弱化0。quality成功は観測したが、全18QA・merge・新main配備/公開は未完であり旧headや他runから成功を転記しない。

原providerのprocess HIGH指摘は未完QAの留保としてQM報告で扱う。新24f全CIが統合前Gate、mainCIと公開照合は統合後の別段階。Low fixture結合所見は残し、戦略/Coach認定・人間学習効果とは分離する。
