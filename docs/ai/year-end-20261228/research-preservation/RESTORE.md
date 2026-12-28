# D44＋C#456のcommit済source保全・復元

2026-12-28取得の64PR snapshotから、研究保存D44件とC#456の45headを保全した。**45headのcommit済Git source**が対象であり、未commit/ignoreされた研究成果、外部checkpoint/配札/評価データ全体の完全バックアップではない。新しい研究run・評価・モデル採用は行っていない。

保全範囲は重複なく次のとおり。

| bundle | 対象head | bytes | SHA256 |
|---|---:|---:|---|
| 既存 `../pr508-relative-to-main.bundle`（再生成せず再利用） | #508自身＋祖先D33件＝D34件 | 218362 | `fe9643dba1779fc38f904e27d8f169f2542483269e4cb99385a48e8ac00acdd4` |
| 追加 `additional-D10-C456-relative-to-main-and-pr508.bundle` | 残D10件＋C#456＝11件 | 362040 | `a06ad3c8d133bb39af8802c9022dbae2f9d18296eed3bbedddf3d81be4cfb032` |

共通前提mainは `43959429993f9d6cc7a1c6369b1b185a37852d55`。bundle headerは境界の祖先commitをprerequisiteとして記録するため、headerのSHAがmainそのものとは限らない。追加bundleはmainに加え既存#508 bundleから供給される履歴も前提とする。**main→既存508→追加bundle**の順を変えない。両bundleは単独の完全cloneではない。

## 実施済みの検証

元sharedgitの45headが全て存在し、ネットワークfetch不要だった。束ねる前の追加オブジェクト概算は369254bytesで100MiB未満。mainのみを既存ローカルrepoから独立bare repoへfetchし、source alternatesのない状態で既存508、追加bundleを順にverify/importした。

復元後は45head/45全tree、元snapshotの442file参照・194unique blobのSHA/bytes/SHA256が一致。`git fsck --full --no-dangling` はexit0。元main ref、元dirty状態、元64snapshot SHA、既存508bundleは不変。実装テスト、製品品質、戦略認定のPASSではない。

対象45head treeを `git lfs ls-files --long --json <head>` とmode160000走査で確認し、LFS pointerのあるhead0、submoduleのあるhead0。これは選択headのメタデータ走査であり、全過去履歴や外部研究資産の実体を保証しない。LFS fetch/pull、外部データのdownload、未使用評価データの開封はしていない。

## 復元手順

このディレクトリを既存 `pr508-relative-to-main.bundle` と `pr-inventory.json` の一つ下に配置する。source repoのbranch/remoteを変更せず、新規の復元先だけを使う。既存mainの全祖先履歴が必要であり、shallow cloneやWorkflow Engine repoは前提を満たさない。

環境変数は利用者が実在するローカルパスへ設定する。`MGX_SOURCE` は既存mainの履歴を持つ信頼済みMGX repo、`RESTORE_DIR` は未作成の新規bare repo、`PRESERVATION_DIR` はこのディレクトリ。

```sh
git init --bare "$RESTORE_DIR"
git -C "$RESTORE_DIR" fetch --no-tags --no-write-fetch-head "$MGX_SOURCE" \
  43959429993f9d6cc7a1c6369b1b185a37852d55:refs/research/yearend-20261228/main

git -C "$RESTORE_DIR" bundle verify "$PRESERVATION_DIR/../pr508-relative-to-main.bundle"
git -C "$RESTORE_DIR" fetch --no-tags --no-write-fetch-head \
  "$PRESERVATION_DIR/../pr508-relative-to-main.bundle" \
  refs/audit/yearend-20261228/pr/508:refs/research/yearend-20261228/pr/508

git -C "$RESTORE_DIR" bundle verify \
  "$PRESERVATION_DIR/additional-D10-C456-relative-to-main-and-pr508.bundle"
git -C "$RESTORE_DIR" fetch --no-tags --no-write-fetch-head \
  "$PRESERVATION_DIR/additional-D10-C456-relative-to-main-and-pr508.bundle" \
  'refs/heads/preserved-pr-*:refs/research/yearend-20261228/pr/*'

python3 "$PRESERVATION_DIR/verify_preserved_sources.py" \
  --repository "$RESTORE_DIR" --manifest "$PRESERVATION_DIR/preservation-manifest.json"
```

最終コマンドはread-onlyで、bundleのbytes/SHA256、45commit/tree、442参照/194blob、fsckを再検証する。snapshot内のfile削除はheadBlob=nullとして検証する。変更を適用したりモデルを実行したりしない。

祖先D33件は#508履歴から復元できる。復元先に全PRの保全refも必要なら、次を追加する。この操作は指定した新規復元repoの `refs/research/yearend-20261228/pr/` だけにrefを作り、元repoのmain/branch/remoteを変更しない。

```sh
python3 - "$RESTORE_DIR" "$PRESERVATION_DIR/preservation-manifest.json" <<'PY'
import json,subprocess,sys
repo,manifest=sys.argv[1:]
for row in json.load(open(manifest))['prs']:
    subprocess.run(['git','-C',repo,'cat-file','-e',row['head']+'^{commit}'],check=True)
    subprocess.run(['git','-C',repo,'update-ref',
      'refs/research/yearend-20261228/pr/'+str(row['pr']),row['head']],check=True)
PY
```

mainや既存508が欠けてverifyに失敗する場合は、sourceや品質Gateを変更せず、欠けたprerequisiteを正規の既存保全物から取得する。この手順だけではPRのclose/削除/統合を承認しない。

## 保存物

- `preservation-manifest.json`: 元64snapshot SHA、選定45head、分類、bundle境界、head/tree/blob SHA・bytes/SHA256、復元結果。
- `verification-results.json`: 元snapshotとの45件一意性、D44/C456一致、独立復元検査結果。
- `lfs-submodule-scan.json`: 選択45headのLFS pointer/submoduleの読取走査結果。
- `PUBLIC-DELIVERY-MANIFEST.json`: この採録用派生物のSHA/bytes。

この採録用派生物には個人のローカル絶対パス、財務情報、メール、credentialを含めない。元の実行記録・独立bare検証repoはローカルに保全し、公開用へ混入しない。
