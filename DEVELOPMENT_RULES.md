# 永久開發與部署準則

本文件是本專案的強制開發規範。任何程式碼代理、維護者或自動化流程均須遵守。

## 唯一開發與部署路徑

- GitHub 僅以 `main` 作為開發、版本整合與正式部署分支。不得建立 feature、development、staging 或其他分支。
- 沿用既有 Cloudflare Worker `product-social-network` 與固定網址 `https://product-social-network.kdusec.workers.dev`。Cloudflare 正式建置只追蹤 GitHub `main`，命令為 `npm run build` 與 `npx wrangler deploy`。
- 不建立預覽 Worker、測試 Worker、第二個固定網址或其他雲端資源；不更改既有部署路徑。
- 程式碼優化直接整合到 `main`。使用 Git Commit、SemVer 版本號與 Git Tag 留存版本及回滾點。

## 資料與環境保護

- 保留既有 Cloudflare Worker、固定網址、Secrets、環境變數、測試帳號、D1 資料庫、附件與儲存綁定。部署前比對設定；不得重設登入、換綁資料庫、搬遷或清空資料。
- `wrangler.jsonc` 必須保留正式 D1 綁定 `product-social-network-db`。不得把預覽或其他資料庫識別碼帶入正式設定。
- `keep_vars` 必須維持啟用。不得在程式碼、Commit、測試記錄或對話中寫入密碼、Secrets 或真實個資。
- 未經 Tino 明確授權，不新增、刪除、重建或改綁任何雲端資源，也不得執行破壞性資料庫操作。
- 未經明確授權不得新增資料庫遷移。需要遷移時，先提供影響範圍、向前與回復方案及資料相容性證據。

## 每次更新的必要步驟

1. 記錄目前 `main` Commit、正式 Worker 部署版本、D1 狀態與現行環境綁定；保留既有 Commit 作為程式碼回滾點。
2. 一般 UI、CSS、JavaScript、翻譯及報告匯出功能的修正，如不涉及資料庫結構、資料遷移或破壞性資料操作，不強制執行資料庫匯出備份。涉及上述資料庫變更或操作時，先對正式 D1 建立並記錄 Cloudflare Time Travel 書籤，並確認可驗證的資料匯出備份可取得後才繼續。
3. 在本機執行 `npm test`、`npm run build` 與 `git diff --check`；任何一項失敗即停止，不部署。
4. 檢視資料庫遷移、`wrangler.jsonc`、Secrets 保留設定與附件儲存綁定的差異。確認沒有非預期變更。
5. 更新 `main`，由既有 Cloudflare 自動建置機制部署至原有 Worker / 固定網址；記錄 Commit 與部署結果。涉及資料庫變更時另記錄資料庫回復書籤。
6. 部署後驗證固定網址、測試帳號登入、主要資料讀取、貼文與附件讀取，以及版本號；若有回歸，立即以先前 Commit 回滾程式碼，資料庫依書籤還原流程處理。

## 回滾與紀錄

- 每個可部署版本均建立不可變的版本 Tag，例如 `v1.1.0-rc.1`；不得覆寫既有 Tag。
- 回滾優先使用前一個已驗證 Commit/Tag。程式碼回滾不會自動回滾資料；若資料或 schema 有變，依已驗證的 D1 備份及書籤程序處理。
- 在 Commit 或部署紀錄中保留：版本、Commit SHA、測試結果、正式 Worker 及部署驗證結果；涉及資料庫變更時另記錄 D1 備份書籤。不得記錄 Secrets 值。

## Golden Rule

No Regression. 保留既有資料、功能、帳號、操作流程、固定網址與雲端設定；任何未驗證或可能造成回歸的變更都不得部署。
