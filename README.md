# AI 人像提示詞

正式網址：https://todo168.org/stone-portrait-prompts/

## 新增一款人像（給石頭哥或任何 AI）

1. 把示範照片放進 `img/`：`名稱.webp`（直式 4:5，寬 1122，300 KB 以內）與 `名稱-share.jpg`（1200×630，分享縮圖）。
2. 在 `prompts.json` 複製一整筆資料來改。`id` 用英文小寫，會變成網址。
3. 執行 `python3 build.py`。要替換的英文字如果在提示詞裡找不到，它會停下來告訴你。
4. 把改動推上 `main`。
5. 到 `whocare-lab/todo168`，把 `stone-portrait-prompts/headshot/` 整個資料夾複製成新的 `id`，並改裡面的標題、說明、網址與 `id`。

## 不要做的事

- 不要直接改 `index.html`、`headshot/`、`chibi/`，它們由 `build.py` 產生，下次會被蓋掉。版面改 `src/style.css`，按鈕行為改 `src/app.js`。
- 圖片不要改用相對路徑，todo168.org 會讀不到。
- 示範照片要標明 AI 生成；使用真人照片前先取得同意。

## 首頁與作品頁的兩種使用方式

每張作品卡都有完整版、精簡版獨立複製按鈕與原文預覽；進階頁保留背景、造型等客製化選項。每個主題在 `prompts.json` 的 `相簿` 陣列可附加多張作品照片（對應 `img/gallery/`）。輪播每 5.5 秒換圖，讀者也可暫停、上一張／下一張。新照片請先確認公開授權、避免含定位等不必要中繼資料，再更新 JSON 及重新執行 build.py。兩個分享網址均載入相同版本。
