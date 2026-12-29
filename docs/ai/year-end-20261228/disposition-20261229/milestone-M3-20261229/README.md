# M3公開確認と限定QA — 2026-12-29

M3 `e78fc3fb0c2dab01dc848ca5aa00c90fa0fb1040`、tree `58c72bd3470ce3e9af40cf4ea4e9781f4e758455` について、main自身のCI・配備、公開監査、通常経路の公開UI18件を別々に確認しました。#302の4Doneは17:06 UTC頃の実行担当報告でchecked／done／closed(completed)へ更新済みです。親v1全体、実機、Coach認定の完了ではありません。

詳細の機械可読値・時刻・限定QM結果とproof hashは [public-state.json](public-state.json)、[scoped-qa.json](scoped-qa.json) を参照してください。生ログ・認証情報・画像・個別識別子は本projectionに含めません。

## 同一M3で確認した範囲

| 証拠 | 観測UTC | 結果・範囲 |
|---|---|---|
| main自身CI／配備 | QM確認16:58:57 | [52552630944](https://github.com/Koki-Minoda/badugi-app/actions/runs/52552630944)：独立QA17＋集約1＋deploy1＝実終端19件success。19独立QAという意味ではありません。 |
| verified backup／health | backup16:51:20、配備job終端後QM確認 | 旧公開M2→M3のbackup検証PASS、preflight・配備・healthを確認。新たな復元実行の証明ではありません。 |
| 公開release audit | 16:56:21 | 公開SHA=M3、43 HTTP要求／画像asset20点、health/db ok。 |
| 通常公開UI | 16:59:16–17:00:13、QM17:01:32 | 18PASS、skip/flaky/unexpected/testretry各0。前後release/HTMLともM3、18 own QAaccountの削除・古token401を確認。server追加起動0。 |

CIの数字はjob結論です。quality suiteには既存skip1があり、公開18のskip0と混同しません。CI・backup・公開監査・公開browser・独立確認はそれぞれの根拠に束縛しています。

## #302の4Doneと証拠

| 元Doneの範囲 | 今回使う証拠 |
|---|---|
| desktop/mobileで開閉、長い履歴、空履歴 | 同じtreeのcomponent回帰・source reviewとM3 quality CI。公開18はone-tap表示／geometry／focusを観測。長・空履歴のcomponent検証と公開の長文scroll gestureは分けます。 |
| Escape／focus trap／focus復帰、自動actionを送らない | component/layout契約、公開focus・Escape・auto-next保護。readonly fixtureをlive手番変化の戦略評価とは扱いません。 |
| hand identity切替で混同せず、Action／金額dispatchを保全 | 同tree独立review、identity/layout回帰、M3 history契約32 Vitest＋16 Node、公開Cash／auto-next観測。 |
| component／layout／safety／lint／build／browserをPRへ記録 | M3自身の全CI終端・配備・公開監査・公開18の限定QM受入。[PR304への公開結果](https://github.com/Koki-Minoda/badugi-app/pull/304#issuecomment-8193330016)。 |

公開18の内訳は**synthetic readonly MTT表示15件**（NLH／Stud8／2-7 TD ×5 device/layout profiles）、**Cash NLHの記録表示1件**、**Cash NLH forced settlementのauto-next保護2件**です。fixtureは実際にtournament-mtt表示へ切り替わるため、15 Cash対局や実MTT route／controller／engine／賞金／戦略の成功とは称しません。WebKit/iPhone相当はエミュレーションで、物理の指操作ではありません。

[302](https://github.com/Koki-Minoda/badugi-app/issues/302)の完了境界と、[293](https://github.com/Koki-Minoda/badugi-app/issues/293)全体visual、[417](https://github.com/Koki-Minoda/badugi-app/issues/417)原症状／実指、[507](https://github.com/Koki-Minoda/badugi-app/issues/507)初見評価、[123](https://github.com/Koki-Minoda/badugi-app/issues/123)親v1は分けて管理します。状態更新は実行担当報告であり、このprojection作成で新API取得やIssue操作は行っていません。

## #303：別指標のlocal4件

M3の分離local環境で、4つの別bankroll回帰が成功し、限定QM確認を得ました。公開対局や連続100hand認定ではありません。

| game／環境 | bust前のsettled hands | cashout net | 新卓の記録stack | 新卓Hero actions |
|---|---:|---:|---:|---:|
| PLO／desktop Chromium | 23 | -500 | 500 | 4 |
| 2-7 SD／Android相当 | 20 | -500 | 495 | 4 |
| 2-7 SD／iPhone相当WebKit | 20 | -500 | 495 | 4 |
| 2-7 SD／desktop、別公開unit seed | 17 | -500 | 495 | 4 |

S01の495はbuy-in500から強制blind後の記録値です。「新卓stackは全件500」と丸めません。4つの分離DBはいずれも15tables全0／integrity okを確認しました。先行local UI18の15tables0／integrityと後片付けも別metricとしてJSONへ記録し、即時port確認falseと後続の両port free確認を別時刻のまま保存しています。

coverage consumerの**合成report70件**はゲーム実行70PASSではありません。43 Hero actionsのreportを100hand認定に使えないこと、短いrejoin reportをcontinuous100という名前へ変えても拒否することを負例で確認しました。新game runは0です。#303は17:06報告時点ではこのconsumer検査の独立確認・別終了判断を待つopen状態です。

後発追補：実行担当の報告では#303は17:16:23 UTCに3Done／Status done／closed(completed)へ更新しfresh GET一致を確認。限定child scopeの完了であり、親#294の長期QAは未完です。

認証helperのoffline failure検査13件も別です。13 assertionの成功により観測したlifecycleは**PASS_SCOPED3／BLOCK9／未完1**であり、公開の故障注入・実postcrash account削除・host power-loss耐久性を証明していません。PASS_SCOPED3にはDELETE応答喪失や確認GETのtransport後成功も含まれ、全て無障害の通常経路という意味ではありません。

## PR整理と残るGate

17:07:34 UTC取得のsnapshotでは元65件cohortは**6 merged／59 closed-unmerged／未分類0**。元65件は全件包含（missing0）で照合しました。PR recordのbaseを現mainの正本とは扱わず、M3のmain/publicは別証拠です。整理後の必要差分 [PR682](https://github.com/Koki-Minoda/badugi-app/pull/682) は別1件openです。head `0a8448e0ad746e0c7560f6b1e0829d5d308523e8` の [CI52557618856](https://github.com/Koki-Minoda/badugi-app/actions/runs/52557618856) と新Replay4件は未完／HOLD、新しいDesignの有効な判断待ちとして区別します。**これは17:07:34 UTC snapshot時点の状態で、後発CI・検証結果を含みません。** M3の成功を候補へ移しません。

物理iPhone原症状、初見試用、全Core長期／連続品質、正式Coach0/4、モデル採用・強度・学習効果、親v1の残Gateは未完です。将来の定期実行成功も本書から保証しません。
