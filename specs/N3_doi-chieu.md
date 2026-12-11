# Đối chiếu `specs/N3_.xlsx` với nội dung N3 của dự án

Nguồn đối chiếu: các đơn vị trong `content/units/*.json` (đã duyệt, 14 đợt phát hành) và `content/scope/*.json`.

## 1. Tổng quan file xlsx

- 1 sheet (`Sheet1`), cột: STT, Kanji (từ), Âm hán việt, Hiragana, Nghĩa, (cột Âm hán việt thứ hai luôn trống), Check.
- **880 mục từ vựng** (STT 1–880; hàng 629 không có STT chỉ là phần nối của STT 627); cột Check: `×` = từ có chữ Hán (695), `○` = từ chỉ có kana (185).
- Đây là **danh sách từ vựng** (không phải danh sách chữ Hán riêng); phần Kanji được suy ra từ các chữ Hán xuất hiện trong từ.

## 2. Từ vựng

| Kết quả | Số mục |
|---|---|
| Đã có trong từ vựng N3 của dự án | 348 |
| Đã có nhưng nằm ở từ vựng N4 của dự án | 189 |
| **Chưa có ở bất kỳ trình độ nào** | **343** |
| Tổng | 880 |

Chiều ngược lại: dự án có 2243 từ vựng N3, trong đó khoảng 1855 từ không xuất hiện trong xlsx (xlsx chỉ là bộ 880 từ, nhỏ hơn phạm vi dự án).

Cách khớp: trùng nguyên dạng chữ viết → trùng sau khi bỏ đuôi な/に/する → trùng cách đọc kana. Các mục khớp chỉ theo cách đọc đã được rà tay; những mục thực chất là từ khác đồng âm (ví dụ 年/都市, 会/回, 上る/登る) được xếp vào "chưa có".

### 2.1. Từ trong xlsx mà dự án chưa có (343)

| STT | Từ | Cách đọc | Nghĩa (xlsx) | Ghi chú |
|---|---|---|---|---|
| 1 | 男性 | だんせい | đàn ông | chưa có |
| 2 | 女性 | じょせい | phụ nữ | chưa có |
| 4 | 年上 | としうえ | hơn tuổi | chưa có |
| 5 | 目上 | めうえ | bề trên | chưa có |
| 9 | 相手 | あいて | người đối diện | chưa có |
| 13 | 生年月日 | せいねんがっぴ | ngày tháng năm sinh | chưa có |
| 15 | 年 | とし | năm | đồng âm với 「都市」 (từ khác) |
| 17 | 故郷 | こきょう | cố hương | chưa có |
| 21 | 進学 | しんがく | vào đại học | chưa có |
| 22 | 退学 | たいがく | bỏ học | chưa có |
| 36 | 帰宅 | きたく | về nhà | chưa có |
| 42 | 計算 | けいさん | tính toán | chưa có |
| 50 | 徹夜 | てつや | thức xuyên đêm | chưa có |
| 55 | 会 | かい | hội, tiệc | đồng âm với 「回」 (từ khác) |
| 62 | おしゃべり | おしゃべり | nói chuyện riêng | chưa có |
| 75 | 湿度 | しつど | độ ẩm | chưa có |
| 78 | かび | かび | nấm mốc | chưa có |
| 80 | 皮 | かわ | da | đồng âm với 「革」 (từ khác) |
| 81 | 缶 | かん | đồ hộp | đồng âm với 「関する」 (từ khác) |
| 89 | ごちそう | ごちそう | chiêu đãi | chưa có |
| 92 | 制服 | せいふく | đồng phục | chưa có |
| 94 | 底 | そこ | đáy | chưa có |
| 95 | 地下 | ちか | ngầm | chưa có |
| 98 | 坂 | さか | dốc | chưa có |
| 101 | 判 | はん | con dấu | chưa có |
| 102 | 名刺 | めいし | danh thiếp | chưa có |
| 103 | 免許 | めんきょ | giấy phép | chưa có |
| 104 | 多く | おおく | nhiều | chưa có |
| 105 | 前半 | ぜんはん | phần đầu | chưa có |
| 106 | 後半 | こうはん | phần cuối | chưa có |
| 117 | 方法 | ほうほう | phương pháp | chưa có |
| 120 | 生 | なま | tươi | chưa có |
| 121 | 渇く | かわく | khát | đồng âm với 「乾く」 (từ khác) |
| 122 | 嗅ぐ | かぐ | ngửi | đồng âm với 「家具」 (từ khác) |
| 126 | 抱く | だく | ôm | chưa có |
| 128 | 倒す | たおす | làm đổ | chưa có |
| 129 | 起きる | おきる | thức dậy | chưa có |
| 132 | 呼ぶ | よぶ | gọi | chưa có |
| 136 | 数える | かぞえる | đếm | chưa có |
| 141 | おごる | おごる | chiêu đãi | chưa có |
| 142 | 預かる | あずかる | chăm sóc | chưa có |
| 144 | 決まる | きまる | được quyết định | chưa có |
| 145 | 決める | きめる | quyết định | chưa có |
| 146 | 写る | うつる | chụp được | đồng âm với 「移る」 (từ khác) |
| 147 | 写す | うつす | chụp | đồng âm với 「移す」 (từ khác) |
| 149 | 教わる | おそわる | được dạy | chưa có |
| 156 | 乗る | のる | leo lên | chưa có |
| 157 | 乗せる | のせる | cho lên | chưa có |
| 158 | 降りる | おりる | xuống | chưa có |
| 159 | 降ろす | おろす | cho xuống | chưa có |
| 165 | 亡くす | なくす | mất | chưa có |
| 171 | 効く | きく | có hiệu quả | chưa có |
| 172 | はやる | はやる | phổ biến | chưa có |
| 173 | 経つ | たつ | qua | chưa có |
| 175 | 間に合わせる | まにあわせる | làm cho kịp giờ | chưa có |
| 176 | 通う | かよう | đi làm, học | chưa có |
| 178 | すれ違う | すれちがう | vượt, lướt | chưa có |
| 179 | 掛かる | かかる | được bao phủ | chưa có |
| 180 | 掛ける | かける | bao phủ | đồng âm với 「駆ける」 (từ khác) |
| 183 | 離れる | はなれる | tránh xa | chưa có |
| 184 | 離す | はなす | tách ra | chưa có |
| 185 | ぶつかる | ぶつかる | bị đâm | chưa có |
| 186 | ぶつける | ぶつける | đâm | chưa có |
| 187 | こぼれる | こぼれる | bị tràn | chưa có |
| 188 | こぼす | こぼす | tràn | chưa có |
| 190 | 片付く | かたづく | được dọn dẹp | chưa có |
| 193 | 張る | はる | dán | đồng âm với 「貼る」 (từ khác) |
| 194 | 無くなる | なくなる | bị mất | đồng âm với 「亡くなる」 (từ khác) |
| 195 | 無くす | なくす | làm mất | chưa có |
| 200 | むける | むける | bị lột, bị gọt | đồng âm với 「向ける」 (từ khác) |
| 201 | むく | むく | lột, gọt | đồng âm với 「向く」 (từ khác) |
| 203 | 積もる | つもる | được tích tụ | chưa có |
| 204 | 積む | つむ | tích tụ, chất lại | chưa có |
| 205 | 空く | あく | bị thủng | đồng âm với 「開く」 (từ khác) |
| 206 | 空ける | あける | thủng | chưa có |
| 209 | 冷える | ひえる | bị lạnh | chưa có |
| 212 | 冷ます | さます | làm nguội | chưa có |
| 215 | 沸く | わく | sôi | chưa có |
| 217 | 鳴る | なる | kêu | đồng âm với 「成る」 (từ khác) |
| 218 | 鳴らす | ならす | làm kêu | chưa có |
| 219 | 役立つ | やくたつ | hữu ích | chưa có |
| 220 | 役立てる | やくたてる | được sử dụng | chưa có |
| 221 | 飾り | かざり | đồ trang trí | chưa có |
| 223 | 集まり | あつまり | sự tập hợp | chưa có |
| 224 | 教え | おしえ | việc dạy | chưa có |
| 225 | 踊り | おどり | việc nhảy múa | chưa có |
| 226 | 思い | おもい | suy nghĩ, cảm giác | chưa có |
| 228 | 片づけ | かたづけ | việc dọn dẹp, việc thu xếp | chưa có |
| 229 | 手伝い | てつだい | sự giúp đỡ | chưa có |
| 230 | 働き | はたらき | sự hoạt động | chưa có |
| 232 | 騒ぎ | さわぎ | sự ồn ào, vụ náo động | chưa có |
| 233 | 知らせ | しらせ | tin tức, thông báo | chưa có |
| 234 | 頼み | たのみ | việc nhờ vả | chưa có |
| 238 | 続き | つづき | sự tiếp tục, sự duy trì | chưa có |
| 239 | 暮れ | くれ | cuối năm | chưa có |
| 240 | 行き | いき | lúc đi, điểm đến | chưa có |
| 241 | 帰り | かえり | lúc về, nơi về | chưa có |
| 242 | 急ぎ | いそぎ | sự vội vã, gấp gáp | chưa có |
| 243 | 遅れ | おくれ | sự chậm trễ | chưa có |
| 244 | 貸し | かし | sự cho mượn, vay | đồng âm với 「菓子」 (từ khác) |
| 245 | 借り | かり | sự mượn, việc đi vay | chưa có |
| 246 | 勝ち | かち | sự chiến thắng | đồng âm với 「価値」 (từ khác) |
| 247 | 負け | まけ | sự thua cuộc | chưa có |
| 248 | 迎え | むかえ | sự đón tiếp | chưa có |
| 249 | 始まり | はじまり | sự bắt đầu | chưa có |
| 250 | 終わり | おわり | sự kết thúc | chưa có |
| 251 | 戻り | もどり | sự quay lại | chưa có |
| 252 | 別れ | わかれ | sự chia ly | chưa có |
| 255 | 笑い | わらい | cười | chưa có |
| 259 | 幸せな | しあわせな | hạnh phúc | chưa có |
| 260 | 得意な | とくいな | mạnh, giỏi | chưa có |
| 261 | 苦手な | にがてな | yếu, kém | chưa có |
| 267 | 平気な | へいきな | bình thản | chưa có |
| 272 | 我慢強い | がまんづよい | chịu đựng giỏi | chưa có |
| 274 | けちな | けちな | kẹt xỉ | chưa có |
| 283 | 不注意な | ふちゅういな | không chú ý | chưa có |
| 284 | 楽な | らくな | thoải mái | chưa có |
| 287 | 当然な | とうぜんな | đương nhiên | chưa có |
| 288 | 意外な | いがいな | không ngờ đến | đồng âm với 「以外」 (từ khác) |
| 292 | おしゃれな | おしゃれな | thời trang, mốt | chưa có |
| 293 | 変な | へんな | lạ | chưa có |
| 295 | ましな | ましな | tốt lên | chưa có |
| 298 | 不自由な | ふじゆうな | tàn tật, không tự do | chưa có |
| 299 | 温まる | あたたまる | trở nên ấm hơn | chưa có |
| 301 | 高まる | たかまる | cao lên, tăng lên | chưa có |
| 302 | 高める | たかめる | làm cho cao lên, tăng lên | chưa có |
| 303 | 強まる | つよまる | mạnh lên, khỏe lên | chưa có |
| 304 | 強める | つよめる | làm mạnh lên, tăng cường | chưa có |
| 305 | 弱まる | よわまる | yếu đi | chưa có |
| 306 | 弱める | よわめる | làm suy yếu, làm suy giảm | chưa có |
| 308 | 広める | ひろめる | làm lan ra, làm rộng ra | chưa có |
| 309 | 深まる | ふかまる | sâu hơn | chưa có |
| 310 | 深める | ふかめる | làm sâu thêm | chưa có |
| 316 | お詫び | おわび | xin lỗi | chưa có |
| 317 | おじぎ | おじぎ | cúi chào | chưa có |
| 318 | 握手 | あくしゅ | bắt tay | chưa có |
| 319 | いじわる | いじわる | xấu bụng | chưa có |
| 320 | いたずら | いたずら | nghịch ngợm | chưa có |
| 329 | 出場 | しゅつじょう | tham dự | chưa có |
| 330 | 活躍 | かつやく | hoạt động | chưa có |
| 346 | 録画 | ろくが | ghi lại | chưa có |
| 355 | 停電 | ていでん | mất điện | chưa có |
| 356 | 調子 | ちょうし | trạng thái | chưa có |
| 358 | 自身 | じしん | tự tin | đồng âm với 「自信」 (từ khác) |
| 359 | 自慢 | じまん | tự mãn | chưa có |
| 375 | 発明 | はつめい | phát minh | chưa có |
| 382 | 題名 | だいめい | tiêu đề | chưa có |
| 387 | くじ | くじ | xổ số, rút thăm | chưa có |
| 388 | 近道 | ちかみち | đường tắt | chưa có |
| 390 | 辺り | あたり | gần, lân cận | chưa có |
| 392 | 穴 | あな | lỗ | chưa có |
| 393 | 列 | れつ | hàng | chưa có |
| 399 | 普通 | ふつう | bình thường | chưa có |
| 401 | 偽 | にせ | giả | chưa có |
| 413 | かく | かく | gãi | đồng âm với 「各」 (từ khác) |
| 414 | つかむ | つかむ | tóm, chộp | chưa có |
| 415 | 握る | にぎる | nắm chặt | chưa có |
| 416 | 抑える | おさえる | giữ | đồng âm với 「押さえる」 (từ khác) |
| 418 | 近づける | ちかづける | mang đến gần | chưa có |
| 419 | 合う | あう | gặp | chưa có |
| 420 | 合わせる | あわせる | tập hợp, hiệp lực | chưa có |
| 422 | 当てる | あてる | đánh | chưa có |
| 425 | 似る | にる | giống | đồng âm với 「煮る」 (từ khác) |
| 426 | 似せる | にせる | bắt chước | chưa có |
| 427 | 分かれる | わかれる | được chia ra | đồng âm với 「別れる」 (từ khác) |
| 428 | 分ける | わける | chia | chưa có |
| 429 | 足す | たす | cộng, thêm vào | chưa có |
| 430 | 引く | ひく | kéo, trừ | chưa có |
| 432 | 増やす | ふやす | làm tăng lên | chưa có |
| 434 | 減らす | へらす | làm giảm xuống | chưa có |
| 437 | 代わる・替わる・換わる | かわる | thay | đồng âm với 「変わる」 (từ khác) |
| 438 | 代える・替える・換える | かえる | đổi | đồng âm với 「変える」 (từ khác) |
| 439 | 返る | かえる | được trả lại | đồng âm với 「変える」 (từ khác) |
| 440 | 返す | かえす | trả lại | chưa có |
| 444 | いじめる | いじめる | bắt nạt | chưa có |
| 445 | だます | だます | lừa | chưa có |
| 447 | 刺さる | ささる | bị đâm | chưa có |
| 448 | 刺す | さす | đâm | đồng âm với 「差す」 (từ khác) |
| 449 | 殺す | ころす | giết | chưa có |
| 453 | 埋める | うめる | chôn | chưa có |
| 454 | 囲む | かこむ | vây quanh | chưa có |
| 455 | 詰まる | つまる | đầy, chặt | chưa có |
| 456 | 詰める | つめる | đóng gói | chưa có |
| 458 | 閉じる | とじる | dđóng | chưa có |
| 462 | めくる | めくる | lật lên | chưa có |
| 467 | 訳す | やくす | dịch | chưa có |
| 469 | 間違う | まちがう | bị sai | chưa có |
| 473 | 慣らす | ならす | khởi động, làm cho quen | chưa có |
| 474 | 立つ | たつ | đứng | chưa có |
| 475 | 立てる | たてる | dựng lên | chưa có |
| 476 | 建つ | たつ | được xây | chưa có |
| 477 | 建てる | たてる | xây | chưa có |
| 478 | 育つ | そだつ | được nuôi dạy | chưa có |
| 481 | 生やす | はやす | nuôi (râu) | chưa có |
| 483 | 汚す | よごす | làm bẩn | chưa có |
| 490 | 破れる | やぶれる | bị rách | đồng âm với 「敗れる」 (từ khác) |
| 491 | 破る | やぶる | xé rách | chưa có |
| 492 | 曲がる | まがる | gập, cong | chưa có |
| 494 | 外れる | はずれる | bị rời ra | chưa có |
| 495 | 外す | はずす | tách ra | chưa có |
| 497 | 揺らす | ゆらす | đung đưa | chưa có |
| 499 | 流す | ながす | cho chảy | chưa có |
| 500 | 濡れる | ぬれる | bị ướt | chưa có |
| 501 | 濡らす | ぬらす | làm ướt | chưa có |
| 505 | 覚める | さめる | mở mắt, tỉnh ngủ | đồng âm với 「冷める」 (từ khác) |
| 506 | 覚ます | さます | đánh thức, làm cho tỉnh | chưa có |
| 511 | クラスメート | クラスメート | bạn cùng lớp | chưa có |
| 514 | プロフェッショナル | プロフェッショナル | chuyên nghiệp | chưa có |
| 515 | アマチュア | アマチュア | nghiệp dư | chưa có |
| 517 | マッサージ | マッサージ | mát xa | chưa có |
| 518 | アドバイス | アドバイス | khuyên | chưa có |
| 520 | トップ | トップ | nhất, đầu, đỉnh | chưa có |
| 522 | ラッシュ | ラッシュ | giờ cao điểm, ách tắc | chưa có |
| 523 | バイク | バイク | xe máy | chưa có |
| 524 | ヘルメット | ヘルメット | mũ bảo hiểm | chưa có |
| 525 | コンタクトレンズ | コンタクトレンズ | kính áp tròng | chưa có |
| 528 | ベランダ | ベランダ | ban công | chưa có |
| 530 | ベンチ | ベンチ | ghế dài | chưa có |
| 531 | デザイン | デザイン | thiết kế | chưa có |
| 532 | バーゲンセール | バーゲンセール | sale | chưa có |
| 534 | コンビニエンスストア・コンビニ | コンビニエンスストア | cửa hàng tiện ích | chưa có |
| 536 | レシート | レシート | hóa đơn | chưa có |
| 538 | ファストフード | ファストフード | đồ ăn nhanh | chưa có |
| 539 | フルーツ | フルーツ | trái cây | chưa có |
| 540 | デザート | デザート | tráng miệng | chưa có |
| 542 | チャイム | チャイム | chuông | chưa có |
| 543 | アナウンス | アナウンス | thông báo | chưa có |
| 555 | おかしい | おかしい | lạ | chưa có |
| 556 | かっこいい | かっこいい | bảnh bao | chưa có |
| 563 | ぬるい | ぬるい | nguội | chưa có |
| 564 | まぶしい | まぶしい | chói | chưa có |
| 565 | 蒸し暑い | むしあつい | nóng ẩm | chưa có |
| 567 | 新鮮な | しんせんな | tươi | chưa có |
| 578 | そっくりな | そっくりな | giống | chưa có |
| 584 | 様々な | さまざまな | đa dạng | chưa có |
| 587 | 基本的な | きほんてきな | cơ bản | chưa có |
| 588 | 国際的な | こくさいてきな | tính quốc tế | chưa có |
| 590 | ぼろぼろな | ぼろぼろな | rách nát, te tua | chưa có |
| 599 | もっと | もっと | hơn, nữa | chưa có |
| 601 | いっぱい | いっぱい | đầy | chưa có |
| 604 | たいてい | たいてい | đại thể, thường | chưa có |
| 606 | 前もって | まえもって | trước | chưa có |
| 607 | すぐに | すぐに | ngay lập tức | chưa có |
| 608 | もうすぐ | もうすぐ | sắp | chưa có |
| 610 | あっという間に | あっというまに | loáng một cái | chưa có |
| 618 | やっと | やっと | cuối cùng, vừa đủ | chưa có |
| 619 | とうとう | とうとう | sau cùng, cuối cùng, sau tất cả | chưa có |
| 620 | ついに | ついに | cuối cùng, sau cùng | chưa có |
| 621 | もちろん | もちろん | tất nhiên | chưa có |
| 622 | やはり | やはり | như dự tính | chưa có |
| 624 | ぜひ | ぜひ | bằng mọi giá, rất (muốn) | chưa có |
| 625 | なるべく | なるべく | càng nhiều càng tốt | chưa có |
| 626 | 案外 | あんがい | không ngờ đến | chưa có |
| 627 | もしかすると・もしかしたら・ | もしかすると・もしかしたら・もしかして | có lẽ | chưa có |
| 628 | まさか | まさか | không thể ngờ, không | chưa có |
| 630 | つい | つい | vô ý, buột | chưa có |
| 631 | 思わず | おもわず | không ngờ đến | chưa có |
| 636 | 読書 | どくしょ | đọc viết | chưa có |
| 640 | 血液 | けつえき | máu | chưa có |
| 651 | 訳 | わけ | lý do | chưa có |
| 653 | 癖 | くせ | thói quen | chưa có |
| 656 | 表情 | ひょうじょう | biểu lộ, biểu thị | chưa có |
| 657 | 表面 | ひょうめん | bề mặt | chưa có |
| 658 | 禁煙 | きんえん | cấm hút thuốc | chưa có |
| 666 | 出来事 | できごと | sự kiện | chưa có |
| 669 | 距離 | きょり | khoảng cách | chưa có |
| 671 | やり取り | やりとり | trao đổi, làm việc | chưa có |
| 679 | 印 | しるし | dấu, dấu hiệu | chưa có |
| 680 | 合図 | あいず | ám hiệu, dấu hiệu | chưa có |
| 682 | 強調 | きょうちょう | nhấn mạnh | chưa có |
| 683 | 省略 | しょうりゃく | lược bớt | chưa có |
| 685 | やる気 | やるき | động lực | chưa có |
| 689 | 本人 | ほんにん | người được nói đến | chưa có |
| 702 | 質 | しつ | chất lượng | chưa có |
| 703 | 型 | かた | mẫu | chưa có |
| 710 | 世紀 | せいき | thế kỷ | chưa có |
| 716 | 上る | のぼる | leo lên | đồng âm với 「登る」 (từ khác) |
| 717 | 下る | くだる | đi xuống | chưa có |
| 721 | 通す | とおす | làm xuyên qua, thông qua | chưa có |
| 724 | 過ごす | すごす | sử dụng (thời gian) | chưa có |
| 727 | 連れる | つれる | dẫn đi | chưa có |
| 728 | 寄る | よる | ghé sát, lại gần | chưa có |
| 729 | 寄せる | よせる | ghé vào | chưa có |
| 739 | 望む | のぞむ | ước | chưa có |
| 741 | 通じる | つうじる | hiểu, thông qua | chưa có |
| 742 | 飽きる | あきる | chán, ngấy | chưa có |
| 744 | 思いやる | おもいやる | quan tâm, thông cảm | chưa có |
| 747 | 巻く | まく | quấn, quàng | chưa có |
| 749 | 済む | すむ | kết thúc | chưa có |
| 750 | 済ませる・済ます | すませる・済ます | hoàn tất | chưa có |
| 751 | 出来る | できる | có thể, được xây dựng | chưa có |
| 752 | 切れる | きれる | cắt, hết hạn | chưa có |
| 753 | 切らす | きらす | hết | chưa có |
| 758 | つながる | つながる | được kết nối, được mở rộng, thông qua | chưa có |
| 759 | つなぐ | つなぐ | được kết nối, tham gia | chưa có |
| 760 | つなげる | つなげる | kết nối, làm chặt thêm | chưa có |
| 763 | 延びる | のびる | bị trì hoãn, bị kéo dài | đồng âm với 「伸びる」 (từ khác) |
| 764 | 延ばす | のばす | trì hoãn, kéo dài | đồng âm với 「伸ばす」 (từ khác) |
| 765 | 重なる | かさなる | bị xung đột, được xếp chồng | chưa có |
| 766 | 重ねる | かさねる | chồng lên, tích trữ | chưa có |
| 769 | 載る | のる | vừa, được công bố | chưa có |
| 770 | 載せる | のせる | cho vào, cho lên, công bố | chưa có |
| 773 | まとまる | まとまる | được thống nhất, được tổ chức, được sắp xếp | chưa có |
| 774 | まとめる | まとめる | tập hợp, sàng lọc, hợp nhất, tổ chức | chưa có |
| 777 | たまる | たまる | được tiết kiệm | chưa có |
| 779 | 交じる・混じる | まじる | giao vào, lẫn vào | chưa có |
| 783 | 解く・溶く | とく | giải quyết, nóng chảy | đồng âm với 「得」 (từ khác) |
| 790 | 表れる | あらわれる | biểu hiện (trên mặt) | đồng âm với 「現れる」 (từ khác) |
| 792 | 散る | ちる | bị tàn, rụng | chưa có |
| 793 | 散らす | ちらす | tàn | chưa có |
| 794 | 明ける | あける | (đêm) đến, (năm mới) bắt đầu, (mùa mưa) kết thúc | chưa có |
| 796 | パートナー | パートナー | đối tác | chưa có |
| 801 | ショック | ショック | shock, choáng | chưa có |
| 805 | アップ | アップ | tăng lên | chưa có |
| 806 | ダウン | ダウン | giảm xuống | chưa có |
| 810 | コンテスト | コンテスト | cuộc thi | chưa có |
| 812 | プライバシー | プライバシー | cá nhân, riêng tư | chưa có |
| 820 | ストーリー | ストーリー | câu chuyện | chưa có |
| 821 | ヒット | ヒット | nổi tiếng, đỉnh cao | chưa có |
| 823 | レンタル | レンタル | thuê | chưa có |
| 825 | ラベル | ラベル | nhãn | chưa có |
| 828 | セット | セット | cài đặt, set | chưa có |
| 833 | マイク | マイク | microphone, ghi âm | chưa có |
| 834 | ブレーキ | ブレーキ | phanh | chưa có |
| 835 | ペンキ | ペンキ | sơn | chưa có |
| 836 | 炊ける | たける | được nấu | chưa có |
| 838 | 煮える | にえる | được nấu, được ninh | chưa có |
| 841 | 焼ける | やける | được nấu, được nướng | chưa có |
| 845 | 蒸す | むす | hấp | chưa có |
| 852 | 別々に | べつべつに | riêng biệt | chưa có |
| 853 | それぞれ | それぞれ | lần lượt, tương ứng | chưa có |
| 855 | 直接 | ちょくせつ | trực tiếp | chưa có |
| 856 | 本当に | ほんとうに | thật lòng, kỳ thực | chưa có |
| 860 | ただ | ただ | chỉ | chưa có |
| 864 | ちっとも | ちっとも | (không) tí gì | chưa có |
| 866 | とても | とても | rất | chưa có |
| 867 | どんなに | どんなに | thế nào, bao nhiêu | chưa có |
| 868 | どうしても | どうしても | kiểu gì cũng | chưa có |
| 870 | 一体 | いったい | cái quái gì | chưa có |
| 872 | たった | たった | chỉ | chưa có |
| 873 | ほんの | ほんの | một chút | chưa có |
| 876 | そのうえ | そのうえ | hơn nữa | chưa có |
| 879 | それとも | それとも | hoặc | chưa có |

### 2.2. Nghi vấn trong chính file xlsx

- STT 580: `敵とな` / `てきとうな` — chữ Hán gõ sai, đúng phải là **適当な**.
- STT 627: từ bị tách làm hai hàng (`もしかすると・もしかしたら・` rồi một hàng STT trống `もしかして`); nên gộp lại.
- Từ `しっかり` xuất hiện **2 lần** trong xlsx.
- STT 783 `解く・溶く` gộp hai chữ Hán khác nghĩa cho một cách đọc `とく`.

## 3. Kanji

Xlsx chứa **561 chữ Hán khác nhau**. So với thư viện chữ Hán của dự án:

| Nhóm | Số chữ |
|---|---|
| Có bài Kanji **N3** | 202 |
| Có bài Kanji N4 | 83 |
| Có bài Kanji N5 | 5 |
| Chỉ nằm trong tham chiếu N5 (`n5-kanji.ref.json`, không có bài) | 38 |
| **Chưa có trong bất kỳ bài/danh mục Kanji nào** | **233** |

Chiều ngược lại: dự án có 359 chữ Kanji N3, trong đó **157 chữ không xuất hiện** trong từ vựng của xlsx.

### 3.1. Chữ Hán trong xlsx mà dự án chưa có (233)

Các chữ này không thuộc `scope/n3-kanji.json` (359) lẫn `scope/n4-kanji.json` (170); là chữ ngoài phạm vi N3/N4 theo danh mục của dự án (nhiều chữ có vẻ thuộc N2, chưa đối chiếu với danh sách JLPT chính thức). Kèm từ ví dụ trong xlsx.

| Chữ | Từ ví dụ trong xlsx |
|---|---|
| 齢 | 高齢 |
| 輩 | 先輩、後輩 |
| 司 | 上司 |
| 仲 | 仲 |
| 誕 | 誕生 |
| 身 | 出身、身長、自身 |
| 故 | 故郷、事故、故障 |
| 郷 | 故郷 |
| 就 | 就職 |
| 勤 | 通勤 |
| 接 | 面接、直接 |
| 憩 | 休憩 |
| 省 | 帰省、反省、省略 |
| 欠 | 欠席 |
| 遅 | 遅刻、遅れ |
| 刻 | 遅刻 |
| 粧 | 化粧 |
| 算 | 計算 |
| 功 | 成功 |
| 整 | 整理 |
| 徹 | 徹夜 |
| 越 | 引っ越し、超える・越える |
| 趣 | 趣味 |
| 冗 | 冗談 |
| 束 | 約束 |
| 遠 | 遠慮 |
| 慮 | 遠慮 |
| 我 | 我慢、我慢強い、我がままな |
| 慢 | 我慢、我慢強い、自慢 |
| 惑 | 迷惑 |
| 希 | 希望 |
| 陽 | 太陽 |
| 温 | 温度、温まる、温める |
| 湿 | 湿度、湿気 |
| 梅 | 梅雨 |
| 暖 | 暖房 |
| 房 | 暖房 |
| 缶 | 缶 |
| 洗 | 洗剤 |
| 剤 | 洗剤 |
| 底 | 底 |
| 寺 | 寺 |
| 坂 | 坂 |
| 煙 | 煙、禁煙 |
| 灰 | 灰 |
| 刺 | 名刺、刺さる、刺す |
| 免 | 免許 |
| 許 | 免許、許す |
| 類 | 種類、書類 |
| 順 | 順番 |
| 製 | 製品 |
| 渇 | 渇く |
| 嗅 | 嗅ぐ |
| 叩 | 叩く |
| 殴 | 殴る |
| 抱 | 抱く |
| 倒 | 倒れる、倒す、面倒な |
| 尋 | 尋ねる |
| 叫 | 叫ぶ |
| 黙 | 黙る |
| 飼 | 飼う |
| 乾 | 乾く、乾かす |
| 畳 | 畳む |
| 誘 | 誘う |
| 込 | 申し込む、込む |
| 亡 | 亡くなる、亡くす、死亡 |
| 効 | 効く、効果 |
| 掛 | 掛かる、掛ける |
| 離 | 離れる、離す、距離 |
| 片 | 片付く、片付ける、片づけ |
| 包 | 包む |
| 張 | 張る、緊張 |
| 無 | 無くなる、無くす、無理な |
| 腐 | 腐る |
| 滑 | 滑る |
| 冷 | 冷える、冷やす、冷める |
| 燃 | 燃える、燃やす |
| 沸 | 沸く、沸かす |
| 鳴 | 鳴る、鳴らす |
| 飾 | 飾り |
| 遊 | 遊び |
| 踊 | 踊り |
| 騒 | 騒ぎ |
| 頼 | 頼み |
| 暮 | 暮れ、暮らす |
| 迎 | 迎え |
| 戻 | 戻り |
| 喜 | 喜び |
| 驚 | 驚き |
| 熱 | 熱心な、熱中する |
| 屈 | 退屈な |
| 健 | 健康な |
| 康 | 健康な |
| 悔 | 悔しい、後悔 |
| 極 | 積極的な、消極的な |
| 礼 | 失礼な、お礼、礼儀 |
| 結 | 結構な、結果、結ぶ |
| 弱 | 弱まる、弱める |
| 庭 | 家庭 |
| 協 | 協力 |
| 謝 | 感謝 |
| 詫 | お詫び |
| 握 | 握手、握る |
| 節 | 節約 |
| 躍 | 活躍 |
| 競 | 競争 |
| 援 | 応援 |
| 拍 | 拍手 |
| 換 | 交換、代わる・替わる・換わる、代える・替える・換える |
| 宣 | 宣伝 |
| 訳 | 通訳、翻訳、訳す |
| 翻 | 翻訳 |
| 渋 | 渋滞 |
| 滞 | 渋滞 |
| 衝 | 衝突 |
| 被 | 被害 |
| 障 | 故障 |
| 修 | 修理 |
| 緊 | 緊張 |
| 奮 | 興奮 |
| 専 | 専門 |
| 門 | 専門 |
| 査 | 調査、検査 |
| 因 | 原因 |
| 団 | 団体 |
| 挙 | 選挙 |
| 税 | 税金 |
| 締 | 締め切り |
| 辺 | 辺り |
| 穴 | 穴 |
| 列 | 列 |
| 幅 | 幅 |
| 範 | 範囲 |
| 囲 | 範囲、囲む |
| 徴 | 特徴 |
| 普 | 普通 |
| 偽 | 偽 |
| 籍 | 国籍 |
| 宗 | 宗教 |
| 愛 | 愛 |
| 届 | 届く、届ける |
| 抑 | 抑える |
| 似 | 似合う、似る、似せる |
| 替 | 代わる・替わる・換わる、代える・替える・換える |
| 返 | 返る、返す、繰り返す |
| 譲 | 譲る |
| 盗 | 盗む |
| 隠 | 隠れる、隠す |
| 埋 | 埋まる、埋める |
| 詰 | 詰まる、詰める |
| 閉 | 閉じる |
| 振 | 振る |
| 繰 | 繰り返す |
| 慣 | 慣れる、慣らす |
| 汚 | 汚れる、汚す |
| 壊 | 壊れる、壊す |
| 折 | 折れる、折る |
| 曲 | 曲がる、曲げる |
| 揺 | 揺れる、揺らす |
| 濡 | 濡れる、濡らす |
| 悩 | 悩む |
| 慌 | 慌てる |
| 祈 | 祈る |
| 祝 | 祝う |
| 濃 | 濃い |
| 薄 | 薄い |
| 酸 | 酸っぱい |
| 臭 | 臭い |
| 詳 | 詳しい |
| 浅 | 浅い |
| 固 | 固い・硬い |
| 硬 | 固い・硬い |
| 蒸 | 蒸し暑い、蒸す |
| 暑 | 蒸し暑い |
| 清 | 清潔な |
| 潔 | 清潔な |
| 鮮 | 新鮮な |
| 豊 | 豊かな |
| 激 | 激しい |
| 敵 | 敵とな |
| 盛 | 盛んな |
| 々 | 様々な、次々に、別々に |
| 可 | 可能な、不可能な |
| 基 | 基本的な、基本 |
| 奏 | 演奏 |
| 芸 | 芸術 |
| 血 | 血液 |
| 療 | 治療 |
| 症 | 症状 |
| 栄 | 栄養 |
| 養 | 栄養 |
| 誤 | 誤解 |
| 態 | 態度、状態 |
| 癖 | 癖 |
| 儀 | 礼儀 |
| 句 | 文句 |
| 禁 | 禁煙、禁止 |
| 距 | 距離 |
| 影 | 影響 |
| 響 | 影響 |
| 挑 | 挑戦 |
| 勇 | 勇気 |
| 請 | 申請 |
| 契 | 契約 |
| 更 | 変更 |
| 護 | 保護 |
| 環 | 環境 |
| 源 | 資源 |
| 均 | 平均 |
| 型 | 型 |
| 価 | 物価 |
| 携 | 携帯 |
| 帯 | 携帯 |
| 紀 | 世紀 |
| 移 | 移る、移す |
| 寄 | 寄る、寄せる |
| 勧 | 勧める |
| 薦 | 薦める |
| 飽 | 飽きる |
| 巻 | 巻く |
| 伸 | 伸びる、伸ばす |
| 延 | 延びる、延ばす |
| 載 | 載る、載せる |
| 溶 | 解ける・溶ける、解く・溶く |
| 含 | 含む、含める |
| 抜 | 抜ける、抜く |
| 散 | 散る、散らす |
| 炊 | 炊ける、炊く |
| 煮 | 煮える、煮る |
| 炒 | 炒める |
| 焼 | 焼ける、焼く |
| 揚 | 揚げる |
| 互 | 互いに |

### 3.2. Chữ Kanji N3 của dự án không xuất hiện trong xlsx (157)

両久他位余供候側優党再処労務単危収受号各否善回園在墓声夫好婦官定客宿局居展属岩岸島布師座弁式形徒復志念恋打承投招指採損支改放政敬易昨暗暴末材板権横武歯歳毒毛民氷永求池波泣泳渡港湖湯灯災点版率留疑痛登県眼石砂示神福科程管米納総編織罪置美背胸脳腹良若落葉街複規説論講谷財貧貨販賞軍輸述追逆速適部配銅限除険階難雪雲領頭骨

## 4. Lưu ý

- Đối chiếu chỉ so sánh **tư cách thành viên danh sách** (từ/chữ có hay không), không so nghĩa hay ví dụ.
- Chưa sửa gì trong `content/`. Muốn bổ sung phải theo quy trình đợt phát hành spec 008 (draft → duyệt → release).