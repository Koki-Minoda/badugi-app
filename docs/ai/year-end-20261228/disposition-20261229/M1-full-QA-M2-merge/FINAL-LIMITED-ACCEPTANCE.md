# M1 full Production Nightly 最終独立受入

**今回のM1 full runに限定して受入成立。** [run52444792584](https://github.com/Koki-Minoda/badugi-app/actions/runs/52444792584) は attempt1、source `b63837e23060b2e42651a873c44a4a01853e9d39`。GitHubへの独立GETでrun終端SUCCESS、7実QA＋通知の全8ジョブが終端success、各job metadata headがM1であることを確認した。先行6所見は変更していない。

残っていた [public-cash-qm](https://github.com/Koki-Minoda/badugi-app/actions/runs/52444792584/job/162236349692) の実ログは **Running70→70passed / skip0**（06:01:07Z）、実checkout M1、Node22.23.5/npm10.9.9。固定workflowと公開matrixの35ring×Desktop/Androidに対応する。ログのVitest2＋15件は別単位で、70ブラウザー件数へ加算しない。先行WebKit35＋cold3、専用12、MTT2×3、product6＋5＋1、telemetry各1と併せて既存full matrixを確認した。新テストは実行していない。

[通知job](https://github.com/Koki-Minoda/badugi-app/actions/runs/52444792584/job/162289319110) も実success。GitHub実状態の [#291](https://github.com/Koki-Minoda/badugi-app/issues/291) は06:01:21Z completed close、[Recoveredコメント8176155271](https://github.com/Koki-Minoda/badugi-app/issues/291#issuecomment-8176155271) が当runとM1を明記している。通知jobにはcheckoutやNode出力がなく、そのバージョンを他jobから補完していない。

06:03:18〜06:03:28Zの独立GETで main ref=M1、公開release=M1、HTML `mgx-release`=M1、health HTTP200/status ok/env prod/db okを確認した。最初のHTML抽出はcommit/sha文字列を探してタグを拾わなかったため、原記録を保全し、実tag名mgx-releaseの別抽出で補足した。

この受入により、rootが別途fresh expectedhead9779/base M1・保護・未解決thread・CIなどを確認して通常統合へ進む前提は満たした。将来M2のQA18・配備・検証済backup・公開identity/health・M2 source/publicに束縛したfull Nightly7QA＋notifyの全8終端は別Gateとして残る。

**旧run52434230698のFAILは保全。** 新しい公開M1のfull passは旧API502の根本原因解明やPOST受理/DB保存成功の証明ではない。旧混在runの部分PASSを流用していない。#296の排他改善、物理iPhone #417、戦略・Coach認定等をこの受入で完了扱いにしない。

独立作業はGitHub/公開endpointの読取と保存済みログhash照合のみ。source編集、provider、新テスト、GitHub更新は0。raw-privateは公開しない。根拠ファイルとSHA256は FINAL-LIMITED-ACCEPTANCE.json を参照。
