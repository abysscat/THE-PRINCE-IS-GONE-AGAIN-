# V1.4.1 第四章玩家受擊閃爍修正

## 修正原因
V1.4.0 已設定受擊閃爍，但 drawWorld() 在呼叫 drawImageFit() 前設定 ctx.globalAlpha；drawImageFit() 內部又將 globalAlpha 設為傳入 alpha（預設 1），因此角色透明度閃爍被覆蓋。

## 修正內容
- 改為計算 heroDrawAlpha，直接作為 drawImageFit() 的 alpha 參數。
- 閃爍週期為亮／暗／亮／暗，每 80ms 切換一次，總長 320ms（兩個週期）。
- 閃爍後剩餘無敵時間維持 0.72 透明度。
- 衝刺殘影透明度亦會乘上受擊透明度。
- 不修改敵人攻擊判定、擊退、620ms 操作鎖、900ms 無敵時間。
- 保留 platform_fixed_05.webp 原始透明素材，不作替換。

## 驗證
- js/chapter4-stage-runtime.js 通過 node --check。
- ZIP 內 js 目錄全部 16 個 JavaScript 檔案通過 node --check。
- platform_fixed_05.webp 存在，RGBA Alpha extrema=(0,0)，即全透明；保留原檔。

本次未宣稱完成瀏覽器內完整實戰驗證。
