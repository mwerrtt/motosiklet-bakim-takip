<p align="center"><img src="docs/kapak.svg" width="100%" alt="MotoLog: Motosikletinin servis defteri / A service log built with Spring Boot"></p>

<p align="center">
  <img src="https://img.shields.io/badge/Java_21-0a0f24?style=flat-square&logo=openjdk&logoColor=white" alt="Java 21">
  <img src="https://img.shields.io/badge/Spring_Boot_4.2-0a0f24?style=flat-square&logo=springboot&logoColor=white" alt="Spring Boot 4.2">
  <img src="https://img.shields.io/badge/H2-0a0f24?style=flat-square&logo=h2database&logoColor=white" alt="H2">
  <img src="https://img.shields.io/badge/JavaScript-0a0f24?style=flat-square&logo=javascript&logoColor=white" alt="JavaScript">
  <img src="https://img.shields.io/badge/JUnit_6-0a0f24?style=flat-square&logo=junit5&logoColor=white" alt="JUnit 6">
</p>

<p align="center">
  <a href="#özellikler">Özellikler</a> · <a href="#ekran-görüntüleri">Ekran görüntüleri</a> · <a href="#çalıştırma">Çalıştırma</a> · <a href="#rest-api">REST API</a> · <a href="#mimari">Mimari</a> · <a href="#testler">Testler</a>
</p>

**MotoLog, Motosiklet Bakım ve Servis Takip Sistemi.** Spring Boot ile geliştirilmiş motosiklet bakım ve servis takip uygulaması. İzmir Ekonomi Üniversitesi Bilgisayar Programcılığı programındaki Spring Boot ödevi için hazırlanmış bir öğrenci projesidir.

Uygulamada garajdaki motosikletler kaydedilir, her motosiklet için bakım geçmişi tutulur ve bakım sayısı, toplam maliyet, son bakım tarihi ile son bakım kilometresi kayıtlardan hesaplanır. Veriler dosya tabanlı H2 veritabanında saklandığı için uygulama kapatılıp açıldığında kaybolmaz.

![MotoLog ana ekranı](docs/ekran-goruntuleri/ana-ekran-ktm.jpg)

## Özellikler

- Motosiklet ekleme, listeleme, seçme, güncelleme (API) ve silme
- Seçili motosiklete bakım kaydı ekleme, okuma, düzenleme ve silme
- Kategoriler: yağ değişimi, filtre, zincir, dişli, fren, lastik, genel servis
- Gerçek kayıtlardan hesaplanan özet: bakım sayısı, toplam maliyet, son bakım, son bakım kilometresi
- Girdi doğrulama: negatif kilometre ve maliyet, boş model, ileri tarihli bakım ve gelecekteki model yılı reddedilir; hatalar Türkçe gösterilir
- Seçilen motosikletin markasına göre değişen tema (renk, şerit bandı, başlık yazısı) ve gövde tipine göre değişen ayrıntılı şematik çizim (motor, şasi, süspansiyon, jant, fren diski, zincir, egzoz)
- Silme işlemleri için onay penceresi
- Seçim tarayıcıda hatırlanır; `/?motosiklet=3` adresiyle doğrudan bir motosiklet açılabilir
- Arayüz ve REST API aynı veri kaynağını kullanır

## Ekran görüntüleri

<table>
<tr>
<td width="72%" valign="top"><img src="docs/ekran-goruntuleri/tema-bmw.jpg" width="100%" alt="BMW teması"><br><b>Marka teması</b> (BMW Motorrad, adventure)<br><br><img src="docs/ekran-goruntuleri/tema-husqvarna.jpg" width="100%" alt="Husqvarna teması"><br><b>Marka teması</b> (Husqvarna, enduro)</td>
<td width="28%" valign="top"><img src="docs/ekran-goruntuleri/mobil-ducati.png" width="100%" alt="Mobil"><br><b>Mobil</b> (390 px)</td>
</tr>
</table>

BMW Motorrad ve Husqvarna görüntülerindeki kayıtlar «Örnek kayıt» adıyla girilmiş örnek verilerdir. Motor hacmi ve kilometre değerleri kullanıcı girişidir, üretici teknik verisi değildir.

Şematik çizimler (beş gövde tipi): [naked](docs/cizim-naked.svg) · [spor](docs/cizim-sport.svg) · [adventure](docs/cizim-adventure.svg) · [enduro](docs/cizim-enduro.svg) · [klasik](docs/cizim-classic.svg)

Veri akışı: [docs/veri-akisi.svg](docs/veri-akisi.svg) · Veritabanı tabloları: [docs/er-diyagrami.svg](docs/er-diyagrami.svg)

## Kurulum

Gerekenler: JDK 21. Maven kurmak gerekmez; proje Maven Wrapper (`mvnw`) ile gelir.

macOS (Homebrew) üzerinde JDK 21 kurulumu:

```bash
brew install openjdk@21
export JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home
export PATH="$JAVA_HOME/bin:$PATH"
java -version
```

Windows veya Linux için ücretsiz bir OpenJDK 21 dağıtımı (ör. Eclipse Temurin) kurulabilir.

## Çalıştırma

```bash
git clone https://github.com/mwerrtt/motosiklet-bakim-takip.git
cd motosiklet-bakim-takip
./mvnw clean test
./mvnw spring-boot:run
```

Windows'ta `./mvnw` yerine `mvnw.cmd` kullanılır.

Uygulama açıldıktan sonra tarayıcıda: <http://localhost:8080>

Sunucu yalnızca `127.0.0.1` adresini dinler. Uygulamada kimlik doğrulaması olmadığı için internete açılması için tasarlanmamıştır.

Veritabanı dosyası `data/motolog.mv.db` olarak proje klasöründe oluşur ve depoya eklenmez. Tabloları incelemek için H2 konsolu: <http://localhost:8080/h2-console> (JDBC URL: `jdbc:h2:file:./data/motolog`, kullanıcı: `sa`, parola boş).

## REST API

| Yöntem | Adres | Açıklama |
|---|---|---|
| GET | `/api/motorcycles` | Motosikletleri listeler |
| POST | `/api/motorcycles` | Motosiklet ekler (201) |
| GET | `/api/motorcycles/{id}` | Tek motosiklet |
| PUT | `/api/motorcycles/{id}` | Motosikleti günceller |
| DELETE | `/api/motorcycles/{id}` | Motosikleti ve bakım kayıtlarını siler (204) |
| GET | `/api/motorcycles/{id}/summary` | Bakım özeti |
| GET | `/api/motorcycles/{id}/maintenance` | Bakım kayıtları (en yeni önce) |
| POST | `/api/motorcycles/{id}/maintenance` | Bakım kaydı ekler (201) |
| GET / PUT / DELETE | `/api/maintenance/{id}` | Tek bakım kaydını okur, günceller, siler |
| GET | `/api/meta/brands`, `/api/meta/categories` | Açılır liste seçenekleri |

Örnek istek:

```bash
curl -X POST localhost:8080/api/motorcycles \
  -H "Content-Type: application/json" \
  -d '{"brand":"KTM","model":"390 Duke","modelYear":2023,"engineCc":373,"currentKm":8450}'
```

Geçersiz istekte `400` ve alan bazlı Türkçe hata mesajları, olmayan kayıtta `404` döner.

## Mimari

```
Tarayıcı (index.html, app.js)
        │  HTTP / JSON
        ▼
Controller   MotorcycleController, MaintenanceController, MetaController
        │  DTO (record) + @Valid doğrulama
        ▼
Service      MotorcycleService, MaintenanceService   (iş kuralları, @Transactional)
        │
        ▼
Repository   MotorcycleRepository, MaintenanceRecordRepository   (Spring Data JPA)
        │  Hibernate
        ▼
H2           data/motolog.mv.db
```

Hatalar `GlobalExceptionHandler` içinde ortak bir JSON gövdesine (`ApiError`) çevrilir.

<details>
<summary><b>Paketler</b></summary>

- `model`: JPA varlıkları (`Motorcycle`, `MaintenanceRecord`) ve enumlar (`Brand`, `MaintenanceCategory`)
- `dto`: istek ve yanıt kayıtları; varlıklar doğrudan dışarı verilmez
- `repository`: veri erişimi
- `service`: iş kuralları
- `controller`: REST uç noktaları
- `exception`: özel istisnalar ve merkezi hata yönetimi

</details>

## Teknolojiler

| Bileşen | Sürüm |
|---|---|
| Java (OpenJDK) | 21 |
| Spring Boot | 4.2.0 |
| Spring Framework | 7.1.0 |
| Spring Web MVC + gömülü Tomcat | Tomcat 11.0.27 |
| Spring Data JPA + Hibernate | Hibernate 7.4.15 |
| H2 Database (dosya modu) | 2.5.252 |
| Bean Validation (Hibernate Validator) | 9.1.6 |
| Maven Wrapper | Maven 3.10.2 |
| Arayüz | HTML, CSS, Vanilla JavaScript |
| Test | JUnit 6, Spring Boot Test, MockMvc |

Sürümler `./mvnw dependency:tree` çıktısından alınmıştır.

## Testler

```bash
./mvnw clean test
```

17 test vardır ve testler bellek içi ayrı bir H2 veritabanı kullanır (`application-test.properties`); gerçek uygulama verisine dokunmaz.

- `MotorcycleApiTest`: ekleme, listeleme, güncelleme, silme, geçersiz girdi, 404
- `MaintenanceApiTest`: bakım ekleme/okuma/düzenleme/silme, toplam maliyet, negatif değerler, ileri tarih
- `PersistenceRestartTest`: geçici klasörde dosya tabanlı veritabanı ile uygulamayı iki kez başlatıp verinin korunduğunu doğrular
- `StaticUiTest`: arayüz dosyalarının sunulması
- `MotoLogApplicationTests`: uygulama bağlamının yüklenmesi

## Tasarım

Arayüz, teknik servis el kitapları ve İsviçre tipografisinden esinlenen özgün bir tasarımdır. Ayrıntılar `DESIGN.md` dosyasındadır. Marka adları yalnızca motosikleti tanımlamak için kullanılır; üretici logoları kullanılmamıştır ve üreticilerle resmî bir bağlantı yoktur. Renk paletleri esinlenmedir, resmî kurumsal renkler değildir. Şematik motosiklet çizimleri projeye özgüdür.

## Yapay zekâ kullanımı

Bu projenin kodu ve belgeleri hazırlanırken yapay zekâ destekli bir geliştirme aracı (Claude Code) kullanılmıştır. Kurulum ve çalıştırma adımları öğrencinin kendi bilgisayarında yapılmış, test sonuçları gerçek çıktılardan alınmıştır. Yapay zekâ kullanımı ödev raporunda da beyan edilmiştir.
