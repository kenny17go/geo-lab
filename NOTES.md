# GeoLab 地理研習院 V1.0

從 main 根目錄發布靜態網站。也可在本機執行 `python -m http.server` 後開啟 localhost。透過 HTTPS 或 localhost 首次連線並等到「可離線」後才能離線重開。每次更新須變更 sw.js 的版本。歷史成績限最近 30 回，錯題與分類答對率存於 localStorage。

## 地理資料

- [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) accessed 2026-12-22. © Mapzen contributors, including SRTM, GMTED and ETOPO1. [Source attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Terrarium zoom 9, x 424–430, y 217–224. 高程分層設色及坡面陰影為本站製作，Web Mercator。圖上為概略尺度，非測量用途。
- 經濟部水利署 [河川支流](https://data.gov.tw/dataset/25780) 與 [河川河道](https://data.gov.tw/dataset/25781)，依[政府資料開放授權條款第 1 版](https://data.gov.tw/license)再利用。來源標示統計年度 2000。RIVERLIN 和 RIVERPOLY 取同名線段及河岸，部分同名異地依區域篩選，TWD97 TM2 121，長度小於 1.6 公里略去，簡化容差 420 公尺，轉 WGS84 再投影為底圖像素。不是完整河網，可能缺段或含同名支流。
- 其他地名依教學範圍人工選點，山脈、平原以代表點出題，縣市以政府駐地附近出題。未逐筆核定，待對照圖資複核。原課本照片未納入發布檔案。
- 測驗中只有找位置模式可點選，圓點優先，河道以線段容差選取。重疊時請放大或使用代號。輸入題可用「台」或「臺」。
- 圖示為本站設計的向量山景。沒有外部追蹤、付費 API 或伺服器資料庫。
