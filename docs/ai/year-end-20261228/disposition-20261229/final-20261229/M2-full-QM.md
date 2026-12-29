# 公開M2 full Nightly・最終独立受入

**今回の公開M2 full runに限定して受入成立。** [52473624266](https://github.com/Koki-Minoda/badugi-app/actions/runs/52473624266) はworkflow344312706/main/workflow_dispatch/attempt1/source `9d6053b04220d2755ed8e3c204c9d9558df94b94`。独立GitHub GETでrun終端SUCCESSと、全7QA＋通知の8job終端success、各job metadata sourceM2を確認した。M1の部分/全成功や9779のlocal100から補完していない。

保存済み全8rawログのhashを独立照合し、7QAの実checkout全M2・実Node22.23.5/npm10.9.9を確認した。実件数はDesktop/Android70、iPhoneWebKit35＋cold3、Chinese12、tournament3コマンド各2、product6＋5＋1、telemetry各1。公開scope precheckの2＋15は重複する別単位で、ブラウザー件数へ合算しない。product公開auditもsource/publicM2一致でPASS。実hand/card/account/DB/trace/artifact本文は取得していない。

通知jobもsuccess。09:40:27Zの実noticeは「Production QM passed; no open incident remains.」。#291は開始前から既にclosedで、独立GETでもclosed/completed・comments5・updated/closed_at06:01:21Zを維持し、当M2runコメントは0。今回通知は正常なno-open-incident動作であり、M1のRecoveredコメントをM2の新規close/commentと偽らない。通知jobにはcheckout/Node出力が無く、他jobから補完しない。

09:44:05Zの独立HTTPS GETでrelease.json=M2、HTML mgx-release=M2、healthHTTP200/statusok/envprod/dbok。続く09:44以降の独立main GETもM2一致。run source・main・公開版を別時刻付きで束縛した。長期将来の安定を固定保証しない。

この実受入により、rootが毎effect前fresh条件と固定head/branch、30分hash-bound承認を確認して300/304部分採用整理・299限定Doneへ進む前提は成立する。最終65件のstate/main/head/journal/body参照・privacy照合は別工程で省略しない。

旧52434230698混在FAIL/502原因/当時POST保存不明を保持する。物理417・実指、#184モデル来歴/#501専門モデル、全controller合法性/weight/強度、Coach0of4、#302全UI、backupの実restoreは本受入で解除しない。CIのbrowser/emulatorと人間実機を区別する。

QMの新QA/dispatch/provider/source/GitHub操作0。全rawはExecutive private原本を読取、公開用は件数・metadata・hashに限定。独立readerが通知文を当初言い換えで照合したfalse stopは実sourceのtimestampednoticeへ訂正した記録で、実run失敗/再実行ではない。全根拠hash・closehelper要求fieldはFINAL-LIMITED-ACCEPTANCE.json。
