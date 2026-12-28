## レビュースコープ

**head** `5cefb5e0` / **base** `43959429` / **prior candidate** `c52e787f`

差分ファイル6件：
| ファイル | head blob | c52 blob | 変化 |
|---|---|---|---|
| `docs/security/…advisories.md` | `757f3e1b` | `757f3e1b` | 同一 |
| `package-lock.json` | `fc48cedd` | `fc48cedd` | 同一 |
| `package.json` | `93d2b845` | `93d2b845` | 同一 |
| `scripts/ci/parser-dependency-security.test.mjs` | `2f517a5d` | `2f517a5d` | 同一 |
| `src/ui/screens/MainMenuScreen.jsx` | `abd32dd2` | `abd32dd2` | 同一 |
| `tests/e2e/mobile-cash-mtt-crosscheck.spec.ts` | `56555ccb` | `1b08a181` | **2行追加のみ** |

c52からの唯一の変更は `mobile-cash-mtt-crosscheck.spec.ts` のblob更新。追加2行の内容：
- **追加行1**（`document.fonts.ready`）：initialrect計測前のフォント完了待機
- **追加行2**（`samples.some(rect => rect.hover)`）：boundcheck前のhoverアサーション

---

## 番号付き所見

**F1 [INFO] `fonts.ready`のawaitパターン**
証拠：
```typescript
await page.evaluate(() => document.fonts.ready.then(() => undefined));
```
Promiseを返すためPlaywrightが待機する動作は正しい。`.then(() => undefined)` は `await page.evaluate(() => document.fonts.ready)` と等価であり冗長だが機能的問題なし。

**F2 [LOW] 0.1px閾値とDPRサブピクセル丸め**
証拠：
```typescript
expect(largestShift).toBeLessThanOrEqual(0.1);
```
Pixel 7・iPhone 13エミュレーション（DPR=2.625/3）では `getBoundingClientRect()` がCSSピクセル空間で返るが、内部レイアウト精度はデバイス解像度依存。transform除去後の静的ボタンでは0pxに収束する期待があるものの、このheadの実ブラウザ結果は未確認。

**F3 [MEDIUM] headless WebKitにおける`:hover`検出の信頼性**
証拠：
```typescript
hover: element.matches(":hover")                         // evaluate内サンプル
expect(samples.some(rect => rect.hover), "edge pointer must hover the mode target").toBe(true);  // 新追加行2
```
c1の同一UIブロブでhovertrueサンプルが9/30・9/30・18/30の観測があり、`some()`（1件以上）なら通過見込み。ただし：(a) それらはthisheadのブラウザ結果ではない；(b) headless WebKitでは合成マウスイベントからCSS`:hover`更新が遅延/欠落する既知リスクがある；(c) `retries:0` のためflaky判定でリトライなし。Developer最終ブラウザ実行未完了のため確定不可。

**F4 [LOW] c1FAIL3の13.44pxシフト原因の未特定**
証拠（入力エビデンスより）：c1FAIL3でmaxgeometryshift=13.44px / hovertrue=9/30。priorfixed8345でshift=0px。
新追加の`document.fonts.ready`はフォント起因レイアウト再計算を防ぐ設計だが、シフト原因がTailwindのbase-styles遅延適用・カスタムプロパティ等にある場合は不十分。実ブラウザ検証のみで確定可。

**F5 [INFO] `entities@9.0.0` Node>=20.19.0エンジン要件**
証拠：
```json
"node": ">=20.19.0"   // package-lock.json node_modules/entities
```
CI Node 22.24.0は満足。ドキュメントにNode 18非対応を明記。開発環境がNode 20.18.x以下ではinstall失敗するが、CI範囲内では問題なし。

**F6 [INFO] セキュリティドキュメントのスコープ表記**
証拠：
```markdown
Its historical tier1/safety counts below do not certify the combined candidate.
The historical CSS hashes and test counts in this note certify the isolated
security preparation, not the combined UI change.
```
PR #681のUIフィックスを明示し、過去の数値が孤立セキュリティ準備にのみ適用されることを正確に記述。

**F7 [INFO] selectorテストの子プロセス分離**
証拠：
```javascript
execFileSync(process.execPath, ['--input-type=commonjs', '-e', `...`],
  { timeout: 10000, stdio: 'pipe' })
```
暴走selectorが親テストランナーをブロックしないよう子プロセス分離。タイムアウト10秒は設計意図と整合。

---

## コード/ドキュメント ブロッキング数

| 分類 | 数 |
|---|---|
| コードブロッキング所見 | **0** |
| ドキュメントブロッキング所見 | **0** |

F3はMEDIUM指摘だが、このheadの実ブラウザ実行が未完了のためブロッキング確定は判断権限外。ブロッキング判定権限はQMおよびHuman CEO。

---

## 制限と残余ゲート

**このレビューの制限：**
- 供給された不変ソースとエビデンスのみ。ツール・実行なし
- c1品質・mobileFAILを継承するが、自動PASS転送はしない
- originalCI 15秒clickタイムアウトの再現を主張しない
- emulatedモバイルは実タッチ/物理iPhoneではない
- browserstrength・physicalqualityPASSを主張しない

**残余ゲート（全て未クリア）：**

| ゲート | 状態 |
|---|---|
| リモートCI / フルブラウザスイート | 入力作成時点で未完了 |
| Developer/root最終ブラウザ実行（thishead） | 未完了 |
| mobileFAIL継続（c1継承）+ F3 WebKit hoverリスク | 未解消 |
| #284 ドメインHOLD | 継続 |
| #417 物理iPhoneゲート | 継続 |
| Independent QM review | このドキュメントは代替不可 |
| Human CEO merge/release承認 | 未取得 |

このレビュアーにはrelease/merge/Human acceptance権限はない。
