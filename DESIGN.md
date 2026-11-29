# MotoLog tasarım notları

## Problem

Uygulamanın ana içeriği tablolardır: motosiklet listesi, teknik bilgiler, bakım geçmişi ve maliyet toplamları. Tasarımın görevi bu verileri okunur kılmak ve aynı arayüzün farklı markalarda farklı karakter kazanmasını sağlamaktır. Marka değişince yalnızca bir renk kodunun değişmesi yeterli görülmedi; başlık yazısının ağırlığı ve eğimi, şerit bandının kurgusu ve motosikletin şematik çizim tipi de değişir.

## Referanslar

- Motosiklet atölye ve servis el kitapları: numaralı bölümler, yan görünüş çizimleri, ölçü çizgileri, açıklama okları, teknik tablo düzeni.
- Üretici broşürlerindeki teknik özellik tabloları: etiket solda, değer sağda, eşit genişlikli rakamlar.
- Motorsporu yarış tulumları ve motosiklet boyalarındaki (livery) eğik şeritler.
- İsviçre tipografisi: ızgara, sola hizalı metin, kalın ve ince çizgilerle kurulan hiyerarşi, dekorasyon yerine boşluk.

## Değerlendirilen üç yön

| Yön | Fikir | Artı | Eksi |
|---|---|---|---|
| A. Servis el kitabı | Kâğıt tonlu zemin, numaralı bölümler, teknik çizim, tablo öncelikli düzen | Verinin kendisini öne çıkarır, markalar arası tutarlı kalır, kısa sürede uygulanabilir | Dikkatli tipografi ister, aksi halde kuru görünebilir |
| B. Paddock editoryal | Büyük yarış numaraları, tam ekran livery, dergi kapağı düzeni | Güçlü ilk izlenim | Tablolarla çatışır, mobilde zorlanır, hero alanına kayar |
| C. Showroom katalog | Koyu zemin, ürün fotoğrafı odaklı vitrin | Gösterişli | Kullanım hakkı olan fotoğraf gerektirir, okunurluk ve kontrast riski |

Seçilen yön A oldu. B'den yalnızca üst kısımdaki ince eğik şerit bandı (livery) alındı. C, kullanım hakkı açık olmayan üretici fotoğrafları gerektireceği için elendi.

## Kararlar

- **Tipografi:** Başlıklarda dar kesimli bir yazı (macOS'ta Avenir Next Condensed, diğer sistemlerde Arial Narrow), metinde Helvetica Neue, sayılarda eşit genişlikli bir mono yazı (SF Mono / Menlo). Yazı dosyası projeye eklenmedi; sistem yazıları kullanıldı, böylece lisans sorunu oluşmaz.
- **Izgara:** Solda sabit genişlikli "01 Garaj" sütunu, sağda aktif motosiklet. Bölümler 01–05 olarak numaralandı ve her bölüm 2 px'lik koyu bir çizgiyle başlar.
- **Biçim:** Kare köşeler, gölge yok, kart yok. Ayrımlar 1 px ince çizgilerle yapılır.
- **Renk:** Zemin sıcak kâğıt tonu (#F2F0EA), metin neredeyse siyah (#141414). Marka rengi yalnızca vurgu olarak kullanılır: şerit bandı, depo dolgusu, bölüm numaraları, birincil düğmenin alt çizgisi, kategori etiketinin sol çizgisi.
- **Şematik çizim (2. sürüm):** Her markaya bir gövde tipi atanır (naked, spor, adventure, enduro, klasik). Çizim `drawing.js` içinde parametrik SVG olarak üretilir ve motosikletin sol yanını gösterir (zincir bu taraftadır). Gövde tipine göre değişen parçalar: şasi (trellis, kiriş, çift beşik), motor (sıralı, paralel ikili, boxer, tek silindir, hava soğutmalı klasik) ve kanatçıklar, ön çatal (ters veya klasik) ve maşalar, arka amortisör (tek veya çift, yay marka renginde), jant (döküm Y kollu veya telli), fren diski (delikli, papatya, düz) ve kaliper, zincir ve dişliler, egzoz manifoldu ve susturucu, depo kapağı ve diz girintisi. Eksen çizgileri, aks mesafesi ölçü çizgisi ve motor hacmi ile kilometreyi gösteren açıklama okları korunur. Altında «gerçek modeli temsil etmez» notu yazar.
- **Plaka yerleşimi:** Motosiklet bilgileri solda, çizim sağdadır. Çizimin en büyük genişliği 760 px'ten 570 px'e indirildi (yaklaşık %25); böylece bakım özeti masaüstünde ilk ekrana girer. 1240 px altında çizim bilgilerin altına, 640 px altında tek sütuna geçer.
- **Kullanıcı verisi notu:** Bilgi tablosunun altında «Değerler kullanıcı tarafından girilmiştir; üretici teknik verisi değildir» yazar.
- **Marka adı:** Logo kullanılmaz. Marka adı düz metin olarak, temaya göre harf aralığı ve eğimi değişen büyük başlıkla yazılır. Türkçe büyük harf kuralı "Triumph"ı "TRİUMPH" yapacağı için marka adı İngilizce dil etiketiyle büyütülür; "Diğer" Türkçe kalır.
- **MotoLog işareti:** Altıgen cıvata başı içinde servis defteri satırları. Tüm temalarda aynı kalır.

## Tema sistemi

Tüm marka ayarları `src/main/resources/static/js/themes.js` dosyasındaki tek bir nesnede tutulur. `applyTheme()` bu değerleri CSS değişkenlerine (`--accent`, `--on-accent`, `--accent-text`, `--brand-tracking`, `--brand-style`) yazar ve şerit bandını çizer.

| Marka | Vurgu | Şerit kurgusu | Çizim tipi |
|---|---|---|---|
| KTM | turuncu, siyah | geniş turuncu + siyah | naked |
| Yamaha | mavi, lacivert | mavi + ince beyaz + lacivert | spor |
| Honda | kırmızı, lacivert | kırmızı + beyaz + lacivert | spor |
| Kawasaki | açık yeşil, siyah | yeşil/siyah tekrar | naked |
| Ducati | koyu kırmızı | kırmızı + krem + grafit | spor |
| BMW Motorrad | mavi | açık mavi + mavi + kırmızı + lacivert | adventure |
| Suzuki | koyu mavi, sarı | mavi + ince sarı | spor |
| Husqvarna | lacivert, sarı | beyaz + lacivert + sarı | enduro |
| Triumph | grafit, altın | grafit + çift altın çizgi | klasik |
| Diğer | arduvaz grisi, kehribar | gri + kehribar | naked |

Renkler markalardan esinlenmiştir; resmî kurumsal renk kodu olduğu iddia edilmez.

## Erişilebilirlik ve okunurluk

Kontrast oranları WCAG 2.x formülüyle küçük bir betikle ölçüldü. Tüm temalarda vurgu rengi üzerindeki yazı ve kâğıt zemin üzerindeki vurgu yazısı AA eşiğinin (4.5:1) üzerindedir.

| Marka | Vurgu üzerindeki yazı | Kâğıt üzerindeki vurgu yazısı |
|---|---|---|
| KTM | 6.39 | 5.31 |
| Yamaha | 7.06 | 6.20 |
| Honda | 5.67 | 6.07 |
| Kawasaki | 8.23 | 5.49 |
| Ducati | 6.86 | 6.93 |
| BMW Motorrad | 5.22 | 6.09 |
| Suzuki | 9.86 | 8.65 |
| Husqvarna | 13.93 | 12.22 |
| Triumph | 12.14 | 12.42 |
| Diğer | 6.31 | 6.76 |

Sabit renkler: ana metin / kâğıt 16.17, ikincil metin / kâğıt 7.90, hata rengi / kâğıt 6.22. Formlarda her alanın görünür etiketi vardır; hatalar alanın altında metin olarak verilir, yalnızca renge dayanmaz. Garaj satırları klavyeyle (Tab, Enter) seçilebilir.

Mobilde (480 px altı) tek sütuna geçilir, aktif motosiklet üstte gösterilir, servis geçmişi tablosu kendi kutusu içinde yatay kayar; sayfanın kendisi yatay kaymaz.

## Araçlar

- Arayüz HTML, CSS ve SVG ile elle yazıldı; çizimler `drawing.js` içinde parametrik olarak üretilir. Beş gövde tipi bağımsız SVG olarak da `docs/cizim-*.svg` dosyalarına aktarıldı ve Adobe Illustrator'da açılarak kontrol edildi.
- Logo SVG olarak çizildi ve Adobe Illustrator'da açılarak kontrol edildi. İlk sürüm yazı tipi adlarına bağlı olduğu için Illustrator yazı tipini değiştirdi ve harfler üst üste bindi; bu yüzden ikinci sürümde harfler doğrudan vektör şekil olarak çizildi (`src/main/resources/static/img/motolog-logo.svg`).
- Photoshop, InDesign ve Canva kullanılmadı.

## Kaçınılanlar

Mor-mavi gradyanlar, cam efekti, yuvarlak kart yığınları, büyük boş hero alanları, rastgele ikon setleri ve üretici logoları kullanılmadı.
