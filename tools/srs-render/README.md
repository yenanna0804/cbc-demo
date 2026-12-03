# Xuất ảnh sơ đồ SRS

Vẽ mọi trang của `srs/CBC_SRS_so-do.drawio` ra PNG bằng mxgraph (npm) + Playwright, không cần mở draw.io.

```
cd tools/srs-render && npm install mxgraph@4.2.2 && node render.js
```
Ảnh ra `p<i>-<id trang>.png` trong thư mục hiện tại; chép sang `srs/img/` (h1-kien-truc.png … h10-module-quan-tri.png).
