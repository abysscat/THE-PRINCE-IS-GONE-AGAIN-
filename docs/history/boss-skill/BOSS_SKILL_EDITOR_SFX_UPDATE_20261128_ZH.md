# Boss Skill Editor：主遊戲 JSON 與音效整合（2026-11-28）

## 本次新增

1. `boss_skill_editor.html` 每招新增音效設定：啟用／停用、音效路徑、音量及試聽。
2. 已有音效可由路徑欄位的建議清單選擇；也可輸入自訂路徑，例如 `audio/my_skill.ogg`。
3. 每招的音效資料寫入 `js/boss-skill-config.json` 的 `soundEffect` 欄位。
4. 正式主遊戲 `index.html`、全技能測試版和 Chapter 4 Runtime 都讀取同一份 JSON。
5. 主遊戲在成功施放並消耗 Boss 技能時，從共用 `BossSkillSystem.consumeEquippedSkill()` 播放一次該技能音效。
6. 音效透過 `PrinceAudioRuntime` 播放，尊重主音量、音效音量及音效開關。Audio Manager 可透過 `bossSkill_<skill id>` SFX key 覆蓋 JSON 的路徑。

## 使用方式

1. 雙擊最外層 `OPEN_SKILL_EDITOR.bat`。
2. 選擇絕招，調整音效設定，按「試聽音效」確認聲音。
3. 按「匯出 JSON」，或按「直接儲存／覆蓋 JSON」並選取遊戲檔案。
4. 將輸出的 `boss-skill-config.json` 覆蓋 `Prince_Game_Boss_Skill_Editor_20261127/new_game/js/boss-skill-config.json`。
5. 開啟正式 `index.html`（經本機 HTTP 伺服器）或測試入口，按 Ctrl+F5 載入新設定。

## JSON 範例

```json
{
  "soundEffect": {
    "enabled": true,
    "path": "audio/chapter3_boss/lightning_04.ogg",
    "volume": 0.65
  }
}
```

`path` 是相對 `new_game/` 的路徑。音效檔需要實際存在於該路徑。原有音效設定預設為停用及空路徑，不會擅自替每招選擇不確定的音效。

## 驗證

- Boss Skill Editor 內嵌 JavaScript 語法檢查通過。
- 正式與測試 Boss Skill Runtime 語法檢查通過。
- Boss Skill JSON 整合測試：9/9 通過。
- 尚未在實際瀏覽器中逐招真人聽音效；需要依你的音效喜好在 Editor 選取／試聽。
