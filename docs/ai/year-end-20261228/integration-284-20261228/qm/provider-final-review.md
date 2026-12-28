## 対象・スコープ・方法

**SHA** 467d7cb3 / **ベース** 43959429。6ファイル差分・IMMUTABLEソース・供給ブリーフィングファクトによる静的レビュー。コード実行・テスト・マージ承認なし。

---

## 所見

### package.json / package-lock.json

- `postcss-selector-parser` 7.1.6→7.1.8・`parse5` 8.1.1 override追加・`cssesc` 削除はGHSA両件修正版と整合。
- `entities` 9.0.0: **Node >=20.19.0 要件**（Node 18非対応）。文書化済み。重大度：既知・文書化済み変更。
- 本番54パッケージOSV 0継続、フルロック402/0。整合性に問題なし。

### scripts/ci/parser-dependency-security.test.mjs

テスト1（parse5連続低サロゲートでRangeError不発）・テスト2（jsdom CJS/ESM interop・テンプレート操作・`window.close()`はfinally節で保証）・テスト3（selector-parser 4ケース・子プロセス10s分離）の3件。子プロセス分離はrunnerブロッキング防止として適切。論理的欠陥なし。

### src/rl/drawObservationSchema.js

- **旧 `sumPot`**: `state.pot=null` → `Number(null)=0` が有限と判定しstreetBets加算をスキップ（誤動作）。
- **新**: `state.pot != null` ガード後、collected（`metadata.potAmount` またはpots配列合計）＋streetBets（プレイヤーbet合計）。controllerの`getSnapshotPot`パターン（IMMUTABLE）と整合。QMオラクル35状態/151アサーションpass（ブリーフィング確認）。
- `player?.bet ?? player?.betThisRound` 二重名前：防御的、問題なし。

### src/rl/__tests__/drawObservationSchema.test.js

D01/S01 `it.each` 追加。forced bets後 `pots=[]`・`bets=[1,2]`・`pot=3`、snapshot互換（`state.pot=3`→3）、collected＋bets（8+3=11）を検証。e939の3016＋本2件＝FINAL 3018・RL safety 66→68と整合。

### docs/security/2026-12-28-development-parser-advisories.md

先行4件のドキュメント指摘と対応：

| 先行指摘 | 対応 | 状態 |
|---|---|---|
| 旧再現にraw保持限定なし | 「original tool output; raw logs not retained; not newly reproduced」明示 | **解決** |
| Node24起源未区別 | c598+Node 24.18.0レシート明示・「not full Node24 qualification」 | **解決** |
| 3016がe939でなくc598/3018と誤記 | e939スコープに3016明示、＋2でFINAL 3018 | **解決** |
| CSSハッシュ根拠不完全 | SHA256 2値明記、ブリーフィングがFINALビルドとの一致確認 | **解決** |

追加確認：CI run 52212093496 失敗保持・#679 open・pinned771継続報告書/レシートアクセス可——いずれもブリーフィングファクトと整合。

---

## ブロッキング集計と残存ゲート

| 区分 | 件数 |
|---|---|
| コードブロッキング（新規・継続） | **0** |
| ドキュメントブロッキング | **0**（先行4件すべて解決） |

**未解除ゲート**（本PRでは変化なし）：フルブラウザQA未実施・リモートCI未完了・物理iPhone（#417）はSafariがアプリ到達前に失敗（アプリ結果ではない）・独立QMレビュー必須・CEOマージ/リリース承認必須（main委任は本番デプロイ承認と別）・Node 18非保証（entities 9.0.0でドロップ、文書化済み）・MTTコントローラー統合/モデル強度/学習契約/プロモーションゲート未解除。
