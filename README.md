# 電磁作用互動實驗室 V2.0

[開啟網站](https://prayer168.github.io/blackbear-electromagnetism-lab/)　[圖文與物理查核](https://prayer168.github.io/blackbear-electromagnetism-lab/verification.html)

六上自然第四單元，原課程設計為陳賢宗（黑熊老師）。下載整個專案並解壓後，直接開啟 index.html 即可離線使用。外部參考文獻須連網。公開網站不收集學生答案，重新整理前請匯出資料。

## 三節課，每節 40 分鐘

1. 第 1 節先預測，再用磁鐵、磁針與漂浮磁鐵觀察地磁。實驗 1 依序改變直導線位置和電流方向。
2. 第 2 節在實驗 2～4 組裝線圈、抽換棒材、用兩支指北針判極。實驗 5～6 分組探究電池組合或圈數。實驗 7 在 36 組設定中選定基準做公平測試。
3. 第 3 節在實驗 8 分開整理實測和模擬，輸入三次數據、檢視圖表、寫出主張與證據並匯出 CSV。接著操作起重機、馬達、磁浮列車，完成六題離堂挑戰。

各實驗按「對照簡報」跳轉，左右鍵換頁，Esc 關閉。可下載 [簡報](lesson.pptx)、[投影 PDF](lesson.pdf)、[學習單](worksheet.pdf) 和 [Word 版](worksheet.docx)。

## 教師提醒

組裝、通電、串並聯採虛擬示意。實作前由教師預檢並試做低壓限流教具。換線先斷電、短暫通電、發熱立即停用。吸附枚數採未校準的示例規則。課本第 107～119 頁採 30、90 圈比較，本課增列 60 圈。網站使用自行繪製的 SVG 和 AI 情境封面，未內嵌出版社 PDF。

## 重跑查核

需要 Python 3.10 以上、Playwright 與 Chrome。於專案根目錄執行下列命令。

```powershell
node --check script.js
node --check instruments.js
python check_physics.py
python check_physics.py "https://prayer168.github.io/blackbear-electromagnetism-lab/"
```

check_physics.py 會在瀏覽器檢查 144 組通斷電、方向、材料、圈數及電源狀態，再依動畫時間抽樣。另附 Verify Content 3.0 用的 physics-audit.json。在已安裝該技能和 Playwright Chromium 的電腦上，以下命令會將 30 項驗證及截圖寫到新的資料夾。

```powershell
python "$HOME/.codex/skills/verify-content/scripts/audit.py" physics-audit.json ../em-verify --target index.html
```

數值比對驗證程式是否遵守模型，不能代替實物測量。詳見 [模型假設、查核結果與文獻](verification.html)。

## 導線位置與方向標示複驗

[物理規格表及科學參考圖](wire-spec.md)列出預期方向與角度。用 Chrome 執行以下測試，輸出資料夾須尚未存在。

```powershell
python check_wire.py ../wire-screenshots
```

| 檢查 | 預期 | 初測 | 修正後 |
|---|---|---|---|
| 兩個方向 × 兩種位置 × 三個距離 × 三種尺寸 | 36 組角度符合規格 | 36 組符合 | 36 組符合 |
| 導線與 N、S 文字及針盤 | 邊界間距大於零 | 文字被導線遮擋，近距離端視圖重疊 | 36 組通過 |
| 每種尺寸連切 20 次，再重設 | 先維持通電，再回到斷電和中距離 | 通過 | 通過 |

端視圖保留導線半徑和針盤厚度所需空間，磁場箭頭移到右側，俯視圖的方向字樣避開導線。截圖按「寬度_電流符號_下方旗標_間距.png」命名。尺寸為 1280×800、768×1024、375×812，均為瀏覽器模擬。
