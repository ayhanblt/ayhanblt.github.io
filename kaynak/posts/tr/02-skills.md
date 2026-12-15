## Haiku + Skill skillsiz Sonnet’i %72 ucuza geçti, disiplin skill’leri %0 çağrıldı, On-Demand Always-On’u yendi: 216 koşuluk deney.

![](https://cdn-images-1.medium.com/max/1024/1*bTkLHLHaHKPQjD-Zm3C1MA.png)

Son zamanlarda kodlama ajanlarının etrafındaki en popüler fikirlerden biri **Agent Skills (`SKILL.md`)** yaklaşımı: modelin içine her projede devasa sistem prompt’ları gömmek yerine, alan uzmanlığını modüler beceri klasörleri olarak tanımlayıp ajanın yalnızca gerektiğinde yüklemesini sağlamak.

Kâğıt üzerinde harika duruyor. Ama gerçekte şu soruların cevabı hâlâ çoğunlukla sezgisel kalıyor:

- **Ürün kalitesi:** Skill gerçekten çıktının teknik kalitesini artırıyor mu, yoksa sadece süslü bir prompt mu?
- **Kendiliğinden keşif:** Model kurulu skill’leri kendiliğinden bulup çağırıyor mu, yoksa görmezden mi geliyor?
- **Ajan davranışı ve çalışma disiplini:** Skill verildiğinde ajanın izlediği yol nasıl değişiyor — kodu düzenlemeden önce daha derin keşif yapıp daha az geri dönüş mü yaşıyor, yoksa eski alışkanlıklarında direniyor mu?
- **Hız, kararlılık ve kesinlik:** Ajan sonuca daha hızlı ve daha tutarlı (`pass^k`) biçimde ulaşıyor mu, yoksa düşünceleri ve kararları yine dalgalanıyor mu?
- **Enjeksiyon yöntemi:** Sürekli bağlama gömülen yönerge (*Always-On*) mi daha iyi, yoksa gerektiğinde çağrılan (*On-Demand*) mı?
- **Model kaldıracı:** Küçük ve ucuz bir model, doğru skill ile büyük modelin skillsiz performansını geçebilir mi?
- **Ters etki:** Peki skill’in işi zorlaştırdığı veya **zarar verdiği** durumlar var mı?

Bu soruları tahminle değil kontrollü bir deneyle yanıtlamak için **skill-eval** deney düzeneğini kurdum ve **216 izole Docker koşusu** tamamladım. Deneyin tüm tasarım belgelerini, görev paketlerini, grader kodlarını ve ham sonuçlarını açık kaynak olarak inceleyebilirsiniz: [**github.com/ayhanblt/skill-eval**](https://github.com/ayhanblt/skill-eval).

## Deney Tasarımı: Neden “Basit Prompt Kıyaslaması” Yapmadık?

İnternetteki pek çok kıyaslama aynı tuzağa düşer: ajan ya kolay sorularda %100 tavanına vurur ya da koşul bilgisi değerlendirmeye sızar. Bu araştırmada dört temel metodolojik koruma uyguladım:

## 8 Gerçek Mühendislik Görevi, 4 Arketip

- **Araç Zanaati (`tool_craft`):** Çok sekmeli finansal Excel modeli (G1 · `xlsx`), dinamik veri odaklı Remotion video üretimi (G2 · `remotion-best-practices`).
- **Süreç Disiplini (`workflow_discipline`):** Çok modüllü servis hatasında kök neden izolasyonu (G3 · `systematic-debugging`), 14 kurallı fiyatlandırma motorunda TDD (G4 · `test-driven-development`).
- **Üretim Mühendisliği (`production_engineering`):** Postgres/RLS performans ve indeksleme (G5 · `supabase-postgres-best-practices`), WCAG ve etkileşim odaklı web tasarımı (G6 · `frontend-design`).
- **Kurumsal Protokol — Docs vs Skill (`proprietary_custom`):** 24 dosyalık şirket dokümantasyonu içinde olay sözleşmesi (G7) ve sürüm hattı (G8).

## 4 Deneysel Koşul ve Çeldirici İzolasyonu

- **Koşul A (Baseline):** Sıfır skill.
- **Koşul B (Kendiliğinden Keşif):** 1 hedef skill + konu dışı **5 ortogonal çeldirici (distractor) skill** kurulu; modele hangi skill’i kullanacağı söylenmiyor.
- **Koşul C1 (Açıkça Çağrılı):** Aynı 6 skill kurulu ve kullanıcı isteminde hedef skill’i çağırması açıkça isteniyor.
- **Koşul C2 (Always-On Ablasyonu, 4 görev):** Skill aracı kapalı, ancak `SKILL.md` içeriği doğrudan sistem bağlamının başında enjekte ediliyor.

## Kalibrasyon ve 3 Katmanlı Kör Puanlama

- **3 turlu tavan kalibrasyonu (Aşama 0):** Ana deneye geçmeden önce `calibration-v1` (32 koşu), `calibration-v2` (32 koşu) ve `calibration-v3` (12 koşu) ile yalnızca Koşul A koşularında test edilip kolay tavan yapan görevler zorlaştırıldı; tüm görev ve kilit dosyaları `main-v1` öncesi SHA-256 ile donduruldu.
- **3 katmanlı kör puanlama:** Her koşu deterministik gizli grader (LibreOffice recalc, ffmpeg/ffprobe, `EXPLAIN ANALYZE`, axe-core Playwright, 20 mutantlı mutasyon testi), 2 geçişli ters sırayla kör LLM hakem (`jev-1.14.0`) ve **156 kör insan görsel değerlendirmesi** ile puanlandı. Hakemler model, koşul ve maliyet bilgisini hiç görmedi.

Toplam maliyet yalnızca **$29.24** API eşdeğeri (abonelik üzerinden koşuldu), toplam ajan süresi **509.8 dakika** oldu ve 216 koşuda **0 altyapı hatası** ile **0 grader hatası** alındı (213 completed, Haiku G5'te 2 tur limiti, 1 zaman aşımı).

## Büyük Resim: Genel Sonuçlar

Tüm koşullarda ürün kalite puanı (/10) ve ETS ≥7.0 geçme oranları şöyle oluştu:

- **Koşul A (Skillsiz, n=64):** 8.60 / 10 ürün puanı · **%84.4** geçme (54/64) · 12/16 `pass^k` · 98.7 sn ortanca süre · $0.143 başarı başı maliyet
- **Koşul B (Kurulu / Keşif, n=64):** **9.31 / 10** ürün puanı · **%95.3** geçme (61/64) · **14/16 `pass^k`** · **96.0 sn** ortanca süre · **$0.135** başarı başı maliyet
- **Koşul C1 (Açıkça Çağrılı, n=64):** 9.18 / 10 ürün puanı · %90.6 geçme (58/64) · 13/16 `pass^k` · 103.5 sn ortanca süre · $0.175 başarı başı maliyet
- **Koşul C2 (Always-On, 4 görev, n=24):** 9.02 / 10 ürün puanı · %91.7 geçme (22/24) · 7/8 `pass^k` · 114.7 sn ortanca süre · $0.143 başarı başı maliyet

İlk bakışta skill’lerin ortalama puanı +0.6 ila +0.7 artırdığı görülüyor. Ancak ortalamaya bakmak asıl hikâyeyi gizliyor: **fark, görev arketipine göre +4.43 ile -1.75 arasında değişiyor.**

![](https://cdn-images-1.medium.com/max/1024/1*wG_MjnZDANw9ZKKHRjYpQQ.png)

*Şekil 1 — Tüm 8 görevde Koşul A, B ve C1 ortalama ürün puanları (/10). En büyük kazanç `tool_craft` görevlerinde, tek net düşüş ise G6 ön yüz tasarımında gerçekleşti.*

## Bulgu 1: Araç Zanaatinde (tool_craft) Dev Sıçrama

Skill’lerin en çarpıcı etkisi, modelin genel kodlama zekâsıyla değil, **araç ekosisteminin katı teknik kurallarıyla** belirlenen görevlerde ortaya çıktı:

- **G1 · Excel Finansal Model (`xlsx`):** Skillsiz Koşul A’daki **8 koşunun tamamı (0/8) kapıdan geçemedi (5.00 / 10)**. Her iki model de `openpyxl` ile formül yazsa da LibreOffice üzerinden formül önbellek değerlerini (cached values) hesaplatmayı (0/8), grafik XML hijyenini (0/8) ve Wall Street renk/dolgu standardını (0/8) atladı. Skill’in bulunduğu **Koşul B (9.43, 8/8) ve C1 (9.28, 8/8) ise neredeyse kusursuz çalıştı** (+4.43 puan).
- **G2 · Remotion Video (`remotion-best-practices`):** Skillsiz A koşusu ortalama **8.11** alırken (örneğin 0/8 koşu CSS transform yerine bireysel `translate`/`scale` + `Easing` kullanabildi, sadece 1/8 `@remotion/media` `Audio` kullandı), skill ile B **9.35**, C1 **9.57** puana çıktı (`@remotion/media` 8/8).
- **G5 · Postgres / RLS Optimizasyonu:** A koşusu 9.15 (7/8) iken B ve C1 **9.75 (8/8)** ile hem kaliteyi artırdı hem Haiku’nun bütçe/zaman aşımı riskini ortadan kaldırdı.

> ***Ana Ders:*** *LLM’ler Python veya React yazmayı zaten biliyor; ama “Excel’i teslim etmeden LibreOffice ile yeniden hesapla” veya “Remotion Studio için CSS transform değil ayrı translate/scale kullan" gibi* ***örtük araç protokollerini*** *kendi başlarına nadiren uyguluyorlar. Skill tam burada oyunun kurallarını değiştiriyor.*

## Bulgu 2: Keşif Körlüğü (H1) — Modeller Araç Skill’lerini Buluyor, Disiplin Skill’lerini Görmezden Geliyor

Koşul B’de ajanlara 1 hedef + 5 çeldirici skill verilip hiçbir ipucu verilmedi. Sonuçlar ikiye bölündü:

- **Yanlış skill seçme: 0 / 64.** Modeller kurulu 5 ortogonal çeldiriciye hiç takılmadı.
- **Genel keşif oranı: 39 / 64 (%60.9)** (Sonnet 5.5: %65.6, Haiku 5.5: %56.2).
- **Araç ve kurumsal doküman skill’leri:** G1-xlsx: **8/8** · G7-acme-event: **8/8** · G8-acme-release: **7/8** · G2-remotion: **6/8** · G5-postgres: **6/8** · G6-frontend: **4/8**.
- **Süreç ve disiplin skill’leri:** **G3-systematic-debugging: 0/8** · **G4-tdd-feature: 0/8**.

![](https://cdn-images-1.medium.com/max/1024/1*tpD3Nemn3qE2I3P5CRgZow.png)

*Şekil 2 — Koşul B’de hedef skill’in kendiliğinden çağrılma oranları. Araç ve kurumsal doküman skill’leri yüksek oranda keşfedilirken hata ayıklama (G3) ve TDD (G4) disiplin becerileri 16 koşunun hiçbirinde çağrılmadı.*

Bu bulgu pratik açıdan çok değerli: modeller *“Excel dosyası üret”* ya da *“Remotion sahnesi oluştur”* dendiğinde ilgili skill’e kendiliğinden uzanıyor; ancak *“bir hatayı ayıkla”* ya da *“yeni özellik yaz”* dendiğinde zaten bildiklerini varsaydıkları için **süreç disiplini skill’lerini hiç açmıyorlar**. Hatta açıkça C1 koşulunda istendiğinde bile G4’te yalnızca 1/8 kez çağrıldı ve `tdd_red_before_green` metriği her koşulda 0/8 kaldı.

## Bulgu 3: On-Demand (C1), Always-On (C2) Enjeksiyonunu Yendi (H4)

*“Skill’i araçla çağıracağına başlangıçta sistem prompt’una yapıştırsak daha iyi olmaz mı?”* sorusunu test etmek için 4 görevde (G2, G3, G5, G7) **C1 (n=32) vs C2 (n=24)** ablasyonu yaptık. Sonuç beklenenden bile net çıktı — **C1 her boyutta kazandı:**

- **Ürün Puanı & Geçme:** C1 **9.58 (%100, 32/32)** vs C2 **9.02 (%91.7, 22/24)** (C2’de G5 Haiku koşularından 1’i timeout, 1’i bütçe aşımı aldı).
- **Yönerge Uygulama:** C1 **%87.5** vs C2 **%84.4**.
- **Hız & Bağlam Tokenı:** C1 ortanca **99.7 sn** ve ortalama **572K bağlam tokenı** kullanırken; C2 **114.7 sn** ve **653K bağlam tokenı** tüketti.

Peki neden? İlk olarak başlangıç prompt’unu baştan şişirmek yerine görevin ortasında ihtiyaç duyuldukça okunan bilgi bağlam gürültüsünü azaltıyor. İkinci kanıt ise **G2 · Remotion** içinde gizliydi: C2 yalnızca kök `SKILL.md` metnini enjekte ederken, C1 ajanları gerektiğinde **`rules/*.md` alt dosyalarını (progressive disclosure)** okuyabildi. Sonuç? Studio transform ve easing kontrolünde **C1: 6/8** alırken **C2: 0/6**’da kaldı!

![](https://cdn-images-1.medium.com/max/1024/1*qus11qk4qBHMsxtErUEK9w.png)

*Şekil 3 — Eşleştirilmiş 4 ablasyon görevinde On-Demand (C1) ve Always-On (C2) kıyaslaması. C1 kalite, geçme oranı, yönerge uyumu, hız ve token verimliliğinde önde.*

## Bulgu 4: Küçük Model + Skill, Skillsiz Büyük Modeli Geçiyor (H5)

Ekipler için en somut maliyet/performans bulgusu **model kaldıracı** oldu:

- **Haiku 5.5 + Skill (B):** Ortalama **9.34 / 10** · **%96.9** geçme (31/32) · koşu başı ortalama **$0.052**
- **Sonnet 5.5 (A · Skillsiz):** Ortalama **8.72 / 10** · **%84.4** geçme (27/32) · koşu başı ortalama **$0.185**

Yani **iyi tasarlanmış bir skill ile çalıştırılan Haiku 5.5**, skillsiz Sonnet 5.5’i hem puanda (+0.62), hem geçme oranında (+12.5 puan) geride bıraktı — hem de **yaklaşık %72 daha düşük API eşdeğeri maliyetle**.

![](https://cdn-images-1.medium.com/max/1024/1*aSstNaR_Pbbee4-D7FymSA.png)

*Şekil 4 — Maliyet-kalite Pareto cephesi ve geçme oranları. Haiku + Skill (B) yalnızca $0.052 ortalama maliyetle skillsiz Sonnet A’yı ($0.185) açık farkla geçiyor.*

## Bulgu 5: Dürüst Negatif Sonuç — frontend-design Skill’i Neden Ters Tepti? (G6)

Araştırmanın belki de en öğretici bulgusu G6 · Ön Yüz Tasarımı görevinde yaşandı:

- **Koşul A (Skillsiz):** 8.22 / 10 · **7/8** geçme
- **Koşul B (Kurulu):** 7.90 / 10 · 6/8 geçme
- **Koşul C1 (Zorunlu Çağrı):** **6.48 / 10** · **3/8** geçme (-1.75 puan!)

Playwright ve axe-core ile baktığımızda sebep hemen ortaya çıktı: `frontend-design` skill’i modelleri özgün/cesur estetik seçimler, sıra dışı yerleşimler ve özel bileşenler üretmeye itiyor. Modeller bu yaratıcı yönlendirmeye uyarken C1 koşulunda işlevsel **karşılaştırma modalı/hesaplayıcı (5/8)** ve **WCAG renk kontrastı (6/8)** kapılarını kırdı (A koşusunda WCAG 8/8, modal 7/8 idi).

> ***Çıkarım:*** *Yaratıcılık ve görsel özgünlük aşılayan bir skill, sert mühendislik doğrulama kapılarıyla (E2E fonksiyonellik, WCAG erişilebilirlik) dengelenmezse modelleri “güzel ama kırık” arayüzlere sürükleyebiliyor.*

![](https://cdn-images-1.medium.com/max/1024/1*PRBTuqItnIE56DOj4JEtYg.png)

*Şekil 5 — Sol panel: G1 ve G2 görevlerindeki deterministik araç kurallarında skill’lerin yarattığı sıçrama. Sağ panel: G6’da estetik zorlamanın fonksiyonel modal ve WCAG kontrast kapılarındaki regresyonu.*

## Kurumsal Dokümanlar (Docs vs Skill) ve Süreç Disiplini (H3)

- **Kurumsal Repo Dokümanları (G7, G8):** 24 dokümanlık düzenli bir iç dokümantasyon ağacı verildiğinde ajanlar zaten 9.36–10.00 aralığında yüksek doğruluk yakaladı. Bu senaryoda skill’in farkı doğrulukta değil **çözüm hızında** görüldü (G7 ortanca süre: A 67.6s → C1 57.6s; G8: A 77.8s → C1 59.6s).
- **Ajan Davranışı, Hız ve Karar Kesinliği (H3):** Skill mevcudiyeti ve kullanımı ajanların ilk düzenleme öncesi keşif okumalarını artırdı (3.9 → 4.8 / 4.9 adım), yeniden yazma (*rework churn*) oranını düşürdü (0.23 → 0.20) ve öz-doğrulama oranını yükseltti (%81.2 → %87.5). Genel ortanca süre 98.7s’den 96.0s’ye hafifçe inerken, asıl sıçrama **tutarlılıkta (`pass^k`)** görüldü: A: 12/16 (%84.4) olan tekrarlanabilir başarı B: 14/16 (%95.3) seviyesine çıktı. Karar kesinliği ise skill türüne göre keskin biçimde ayrıştı: araç protokolleri (G1/G2) 0/8 → 8/8 netliğine kavuşurken, köklü kodlama alışkanlıkları (G3 iç katman defense-in-depth ve G4 `tdd_red_before_green`) 0/8 direncini sürdürdü.

## Araştırmanın Dürüst Sınırlılıkları (Limitations)

Her sağlam deney gibi bu çalışmanın da sınırlarını açıkça paylaşmak gerekir:

1. **Disiplin görevlerinde direnç ve tavan (G4):** G4 görevinde kod doğruluğu A/B/C1 koşullarında zaten 9.96–9.99 bandına ulaştı ve modeller TDD skill’ini B’de 0/8, C1’de yalnızca 1/8 çağırdı. Bu nedenle çalışmamız TDD’nin son doğruluğa etkisinden çok *"modellerin önce-kod yazma alışkanlığına karşı skill tetiklenme direncini"* ölçmüş oldu.
2. **Temiz kurumsal doküman etkisi (G7/G8):** Test edilen 24 dosyalık iç dokümantasyon yapısı gerçek hayattaki dağınık wikilere kıyasla görece düzenliydi; daha kaotik repolarda Docs vs Skill farkı büyüyebilir.
3. **Örneklem büyüklüğü ve tek kör değerlendirici:** Her görev×model×koşul hücresinde n=4 tekrar (C2’de n=3) yürütüldü ve 156 kör görsel madde tek insan değerlendirici tarafından puanlandı (çoklu hakem arası uyum ölçülmedi).

## Geliştirme Ekipleri İçin 5 Somut Çıkarım

1. **Skill yatırımlarını önce `tool_craft` iş akışlarına yapın:** Excel/PDF üretimi, video render, özel CLI/SDK kullanımı ve veritabanı performans protokolleri en yüksek getiriyi (+1.2 ila +4.4 puan) veriyor.
2. **Süreç/disiplin skill’lerini sadece kurup bırakmayın:** Hata ayıklama ve TDD gibi davranışlar modeller tarafından B koşulunda 0/8 keşfedildi. Bu tür kurallar için açık tetikleyiciler, hook’lar veya görev şablonları gerekir.
3. **Her şeyi system prompt’a gömmeyin:** Modüler `SKILL.md` + alt `rules/` klasörüyle On-Demand (C1) yaklaşımı, Always-On (C2) yaklaşımından daha hızlı, daha ucuz ve daha tutarlı çalışıyor.
4. **Küçük model + uzman skill kombinasyonunu küçümsemeyin:** Haiku + Skill, doğru alanda skillsiz Sonnet maliyetinin üçte birinden azına daha yüksek geçme oranı sunabiliyor.
5. **Estetik/yaratıcı skill’leri otomatik test kapılarıyla eşleştirin:** `frontend-design` bulgusunun gösterdiği gibi, tasarım kalitesini artıran yönergeler mutlaka E2E fonksiyonel test ve WCAG kontrolleriyle dengelenmeli.

## Teknik Ortam ve Tekrarlanabilirlik

- **Ajan Çalıştırıcısı & Modeller:** Tüm koşular sabitlenmiş **Claude Code CLI 2.1.330** üzerinden, `medium` effort ayarı, 45 maksimum tur sınırı, `--strict-mcp-config`, `--no-session-persistence` ve izin istemi olmadan çalışan `dontAsk` modu ile `claude-sonnet-5-5` ve `claude-haiku-5-5` modellerinde yürütüldü.
- **İzole Docker Sandbox:** Her koşu **`node:22-bookworm-slim`** tabanlı özel Docker imajı (`skilleval-sandbox:latest`, yetkisiz `runner` kullanıcısı) içinde, sıfırdan oluşturulan tek kullanımlık çalışma dizini ve geçici oturum bağlamıyla koşuldu; böylece koşular arasında hiçbir oturum geçmişi veya dosya durumu sızmadı.
- **Çevrimdışı Araç & Doğrulama Yığını:** Konteyner içinde ağa ihtiyaç duymayan sabit Python venv (`openpyxl 3.1.5`, `pytest 8.3.4`, `psycopg2-binary 2.9.10`, `defusedxml`) ve Node modülleri (`remotion 4.0.545`, `playwright 1.49.1`, `axe-core 4.10.2`), ayrıca PostgreSQL, LibreOffice Calc, poppler-utils, ffmpeg ve başsız Chromium hazır tutuldu.
- **Koşul İzolasyonu & Telemetri:** Ajanın hangi araçları çağırdığı ve hangi sırayla düzenleme yaptığı `PreToolUse` / `PostToolUse` kancaları (`hook-events.jsonl`) ve `stream-json` oturum günlükleriyle kaydedildi; A ve C2 koşullarında Skill aracı sert biçimde devre dışı bırakıldı.
- **Hakemlik & Görsel Değerlendirme:** Kod rubrikleri `jev-1.14.0` hakemi ile ters sırayla 2 geçişli kör değerlendirmeden geçti; G1, G2 ve G6 görselleri ise model ve koşul bilgisinin tamamen gizlendiği çevrimdışı arayüzde 156 kör insan puanlamasıyla değerlendirildi.
- **Bütünlük Kilidi (`freeze.lock.json`):** Deney başlamadan önce tüm görevler, skill dosyaları, rubrikler, Docker imajı ve deterministik rastgele sayı tohumu (`seed: 20261205`) **599 dosyanın SHA-256 özetiyle** `main-v1` için kilitlendi; orkestrasyon Python + `uv` tabanlı `skilleval` CLI ile çalıştırıldı.

Deneyin tüm kaynak kodunu, kalibrasyon günlüğünü, 8 görev paketini ve 216 koşuluk ham `dataset.json` çıktısını burada inceleyebilir, kendi skill’lerinizle yeniden çalıştırabilirsiniz: 👉

[**https://github.com/ayhanblt/skill-eval**](https://github.com/ayhanblt/skill-eval)
