*5 model, 6 görev ve 272 izole deney üzerinden AI kodlama ajanlarının bilgi yönetimine dair bir araştırma.*

![](https://cdn-images-1.medium.com/max/1024/1*TB4MzhnuxWQKIockRQ9CBw.png)

AI ile yazılım geliştirirken bazen birkaç mesaj önce üzerinde anlaştığımız bir kararın unutulduğunu görüyoruz. Ajan, proje kurallarını okuduğu hâlde yanlış bir uygulama yapabiliyor veya önceki oturumda çözdüğümüz bir soruna yeniden dönebiliyor. Böyle durumlarda ilk akla gelen çözüm daha güçlü bir model kullanmak oluyor. Peki sorun her zaman modelde mi, yoksa modele bilgiyi nasıl verdiğimiz de en az model seçimi kadar önemli mi?

Araştırma serimizin ilk bölümünde alt ajanların güvenilirliğini, ikinci bölümünde ise skill’lerin etkisini inceledik. Bu kez doğrudan günlük geliştirme alışkanlıklarımıza odaklanıyoruz: Kural dosyalarını nasıl hazırlamalıyız? Uzun bir sohbeti ne zaman bölmeliyiz? Kalıcı hafıza kullanmak gerçekten işe yarıyor mu?

Bu soruları kişisel deneyimlerle sınırlı bırakmamak için [context-rules-memory-eval](https://github.com/ayhanblt/context-rules-memory-eval) adlı açık kaynak araştırmayı hazırladık.

## Kısa cevap: Altı önemli bulgu

- **Kuralların mimarisi önemli.** Katmanlı ve kapsamı belirlenmiş kurallar, tam deney matrisinde en yüksek ortalama ürün puanını ve başarı oranını sağladı.
- **Kural dosyaları aşırı güven oluşturabiliyor.** Codex ajanları kısa kurallarla çalışırken kaynak keşfini azaltıp daha düşük ürün puanı aldı. Öz doğrulama yapmak da tek başına başarıyı garanti etmedi.
- **Oturumu bölmenin etkisi modele ve göreve bağlı.** Yapılandırılmış özetle yeni oturuma geçmek API eşdeğer maliyetini %46,4 azalttı; genel başarı değişmedi ve bazı modellerde kalite düştü.
- **Güncel hafıza önemli bir avantaj sağlayabiliyor.** Tam matriste hafızasız 6/16 olan başarı, güncel hafızayla 16/16 oldu.
- **Gürültülü hafıza ile yanlış hafıza aynı problem değil.** 40 oturumluk hafıza birikimi, beklediğimizin aksine başarılı sonuçlar verdi; güncel kodla çelişen kararlar ise bazı modelleri ciddi biçimde yanıltabildi.
- **Tek satırlık doğrulama politikası ajan davranışını değiştirebiliyor.** Yanlış hafıza tuzağı oranı %40'tan %15'e düştü; başka bir görevde Git geçmişini kontrol etme oranı %37,5'ten %87,5'e yükseldi.

## Araştırmayı nasıl tasarladık?

Claude Code ve Codex CLI üzerinde beş modeli değerlendirdik: Claude Opus 5.5, Sonnet 5.5, Haiku 5.5, GPT-6.1 Sol ve GPT-6 Luna.

Deneyimizi iki katmanlı kurduk. İlk katmanda Sonnet ve Haiku ile altı görevin tüm koşullarını dört kez tekrarlayarak üç bilgi yönetimi mekanizmasını derinlemesine ölçtük. İkinci katmanda ise Opus, Sol ve Luna’yı araştırma başlamadan belirlediğimiz sekiz kritik görev–koşul kombinasyonuna dahil ettik.

![](https://cdn-images-1.medium.com/max/1024/1*kMyFYYbxYcCeecMBP6BrmA.png)

*160 ortak deney, 272 ana deneyin içindedir. Her görev–model–koşul kombinasyonu için dört bağımsız tekrar yapıldı.*

Bu dağılım, bütün matrisi beş model için yeniden çalıştırmak yerine, derinlemesine ölçüm ile modeller arası karşılaştırmayı bir arada yapmamızı sağladı. Sonnet ve Haiku için 88'er, diğer üç model için 32'şer koşu gerçekleştirdik. Üç fazda toplam 11 strateji bulunuyor; bu sayı bütün modellerin her görevi her stratejiyle yaptığı anlamına gelmiyor.

Görevleri ana deneyden önce kalibre ettik. Üretilen kodu otomatik kontroller, davranış testleri ve model/koşul bilgisinden arındırılmış çift geçişli kör değerlendirmeyle inceledik. Ayrıca ajanların bilgiye erişimini, yönergeleri uygulamasını ve çalışma izlerini ayrı ölçtük. Başarı için ürün puanının en az 7/10 olması ve üç zorunlu kontrol kapısının tamamının geçilmesi gerekiyordu. Bu nedenle yüksek puan ile başarı oranını birlikte değerlendireceğiz.

Nihai veri seti 272 geçerli, tamamlanmış izole Docker koşusundan oluşuyor. İlk çalıştırmada kota algılamasından kaynaklanan 26 geçersiz altyapı koşusu yenilendi; monorepo görevinde 32 teslimi etkileyen bir değerlendirme hatası düzeltildi ve mevcut teslimler yeniden puanlandı. Bu iki değişiklik [ön kayıt protokolünde](https://github.com/ayhanblt/context-rules-memory-eval/blob/main/docs/PROTOCOL.md) belgeleniyor. Kalibrasyon koşuları ana veri setine dahil değil.

## 1. Rules — AI ajanlarına kuralları nasıl vermeliyiz?

Bir projeye yeni katılan geliştiriciye bütün şirket dokümantasyonunu tek seferde okutmak yerine, çalışacağı alanın kurallarını ve gerektiğinde başvuracağı kaynakları gösteririz. AI ajanlarında da benzer bir yaklaşım işe yarayabilir.

İlk fazda biri eski mimari kararlar ve toplantı notlarıyla dolu Python projesi, diğeri TypeScript API ve Python worker içeren monorepo olmak üzere iki görev kullandık. Modellerin tahmin ederek bulamayacağı, gerçekçi ama alışılmadık kurallara uyması gerekiyordu. Dört yaklaşımı karşılaştırdık:

- Kural dosyası olmadan, ajanın ilgili kuralları projeden keşfetmesi.
- Yaklaşık 55 satırlık, yalnızca gerekli bilgileri içeren kısa dosya.
- Aynı kritik kuralların yaklaşık 11 bin tokenlık genel tavsiyeler arasına gömüldüğü şişirilmiş dosya.
- Katmanlı kurallar: Python görevinde kısa kök dosya ve ihtiyaç halinde başvurulacak doküman işaretçileri; monorepoda kök dosya ve ilgili klasörlere özel kurallar.

![](https://cdn-images-1.medium.com/max/1024/1*JxiUPNcGVWsliQFX0Umyzw.png)

*Üst panel: beş modelin ortak Python görevi, 60 koşu. Alt panel: iki model ve iki görev, 64 koşu. Panellerin 24 koşusu ortaktır; birbirine eklenmez. Hücreler ortalama ürün puanı ve başarı sayısını gösterir.*

Tam matris karşılaştırmasında katmanlı kurallar 8,44/10 ortalama puan ve 11/16 başarıyla ilk sırada yer aldı. Kuralsız çalışma 5/16, kısa kurallar 9/16, şişirilmiş kurallar 8/16 başarı sağladı. Ancak bu üstünlük her model için geçerli değil: Sonnet katmanlı kurallarla iki görevde 8/8 başarı elde ederken Haiku kısa ve şişirilmiş dosyalarda 4/8, katmanlı dosyalarda 3/8 başarı gösterdi.

Özellikle Sonnet’in monorepo görevinde puanlar 5,00 → 7,50 → 6,25 → 10,00 olarak değişti; başarı ise 0/4'ten 4/4'e yükseldi. Bu örnek, ilgili kuralları doğru kapsamda sunmanın yararını gösteriyor. Fakat Haiku’nun farklı sonucu, yaklaşımın her durumda üstün olmadığını da hatırlatıyor.

Raporun genel tablolarında katmanlı dosyanın başarı başı maliyeti şişirilmiş dosyadan çok daha düşük. Ancak bu iki koşulun model dağılımları aynı değil. Dolayısıyla rapordaki yaklaşık dokuz kat farkı, yöntemin doğrudan maliyet avantajı olarak yorumlamıyoruz. Performans için yukarıdaki eşit kapsamlı karşılaştırmayı esas alıyoruz.

## Özet kurala fazla güvenmek: Beklemediğimiz sonuç

Beş modelin aynı Python görevinde karşılaştırıldığı üst panelde Opus tavana yakın kalıyor; Sonnet ve Haiku kısa kurallarla iyileşiyor. Sol ve Luna ise ters yönde hareket ediyor. Sol’un puanı 8,75'ten 5,00'a, Luna’nın puanı 7,46'dan 6,22'ye düşüyor.

Oturum kayıtlarından hesaplanan düzenleme öncesi keşif metriği, kısa kural dosyası verildiğinde Sol’da 11,0'dan 3,0'a, Luna’da 7,0'dan 2,8'e düştü. Ajanların kısa özeti yeterli görerek kaynak kodu ve şemayı daha az incelemiş olması olası bir açıklama. Bu davranışın modelden mi, harness’ten mi, yoksa ikisinin etkileşiminden mi kaynaklandığını ise bu deney tek başına ayıramıyor.

Daha ilginci, Sol’un öz doğrulama oranı %0'dan %100'e yükselirken görevi tamamlama başarısı 3/4'ten 0/4'e düştü. Şişirilmiş kurallar verildiğinde keşif metriği yeniden 12,0'a çıktı ama ürün puanı 5,00'da kaldı. Yani daha az keşif tek açıklama değil. Doğrulamanın yapılmış olması da doğru kriterlerin doğrulandığı anlamına gelmiyor.

Bu noktada bir ajanın kuralı okuması, uygulaması ve doğru ürün ortaya çıkarması arasındaki fark önem kazanıyor. Genel raporda şişirilmiş kuralların ölçülen yönerge uyumu %87,3, katmanlı kurallarınki %73,6 iken ürün puanları ters yönde. Farklı örneklem kapsamları nedeniyle bundan nedensel sonuç çıkarmıyoruz; ancak tek bir süreç metriğini ürün başarısının yerine koymamak gerektiğini görüyoruz.

Günlük çalışma için önerim: ortak kuralları kısa bir kök dosyada tutmak, modüle özel bilgileri kendi kapsamlarına ayırmak ve ajana değişiklikten önce güncel kodu, şemayı ve ilgili testleri incelemesi gerektiğini hatırlatmak. Bu son hatırlatmanın etkisini ayrı bir koşulda ölçmedik; gözlemlerimizden türettiğimiz bir uygulama önerisi.

## 2. Context — Uzun sohbetlere ne zaman son vermeliyiz?

Bir özellik geliştirirken planlar, loglar, kod değişiklikleri ve geçici varsayımlar aynı sohbet içinde birikiyor. Bir karar değiştiğinde eski karar da bağlamda kalıyor. Modelin geniş bir bağlam penceresine sahip olması, bu bilgileri her zaman doğru yorumlayacağı anlamına gelmiyor.

İkinci fazda on turluk yoğun bağlam ve karar revizyonu görevi ile altı turluk yanlış hata hipotezi görevini kullandık. Tek uzun oturumu, serbest bir devir teslim özetiyle yeni oturumu ve beş başlıklı yapılandırılmış özetle yeni oturumu karşılaştırdık. Özetler önceden belirlenmiş ara turda oluşturuldu; modelin kendi seçtiği optimal geçiş noktasında değil.

## Oturumu bölmek maliyeti azaltıyor; kalite ve hız aynı yönde değişmeyebiliyor

![](https://cdn-images-1.medium.com/max/1024/1*lZjAVAqPxGzjMFpsb3U-qw.png)

*Üst panel: karar hatırlama görevi, beş model. Orta panel: iki modelin iki görevdeki sonuçları. Alt panel: aynı model ve görev dağılımında 28'er tek oturum ve yapılandırılmış handoff denemesi.*

Tek uzun oturumla yapılandırılmış özetle yeni oturum arasında API eşdeğer toplam maliyeti 371,89 dolardan 199,30 dolara geriledi: **%46,4 tasarruf.** Her iki strateji de 28 denemede 6 başarı sağladı. Ortalama ürün puanı 5,34'ten 5,66'ya yükselirken ortanca süre 341,6 saniyeden 360,5 saniyeye çıktı. Yani maliyet düşüşü hızlanma anlamına gelmedi. Bu hesap ödenen abonelik ücreti veya token sayısı değil, raporun API eşdeğer maliyet metriğidir.

Karar hatırlama görevinde beş modelin sonuçları ayrıştı. Sonnet 2/4'ten 4/4'e, Haiku 0/4'ten 1/4'e çıktı. Luna’nın puanı yükseldi ancak başarılı deneme sayısı değişmedi. Test ettiğimiz üst segment modeller olan Opus ve Sol’da ise tek uzun oturum daha yüksek puan verdi. Özetleme sırasında önemli ayrıntıların kaybedilmesi olası bir açıklama; model kapasitesinin bağımsız etkisini ölçmediğimiz için bunu kesin bir neden olarak sunmuyoruz.

Yanlış hipotez görevinde daha da ilginç bir sonuç var: Sonnet ve Haiku birlikte değerlendirildiğinde hem tek oturum hem yapılandırılmış özet 0/8 başarı verirken serbest özet 2/8 başarı sağladı. Tam matris genelinde yapılandırılmış özet 5/16, serbest özet 4/16, tek oturum 2/16 başarılı oldu. Sonnet için serbest ve yapılandırılmış özetin başarı sayısı aynı (4/8), fakat serbest özetin ortalama puanı daha yüksek. Dolayısıyla sabit bir özet şablonunu her görevin en iyi çözümü ilan edemiyoruz.

## Bir milyon tokenlık pencereyi ne kadar doldurmalıyız?

Uzun sohbet görevindeki tek oturumların ortalama tepe bağlamı yaklaşık 119 bin token, maksimumu 194 bin token oldu. Yanlış hipotez görevinde ise ortalama 57 bin, maksimum 76 bin token ölçtük. Yani sorunların ortaya çıkması için bağlam penceresinin büyük bölümünü doldurmak gerekmiyor.

![](https://cdn-images-1.medium.com/max/1024/1*yO_NCRjW9eN2MZi_cqH8dw.png)

*Karar hatırlama: beş model. Yanlış hipotez: Sonnet ve Haiku. Bunlar gözlemlenen tepe değerleridir, ölçülmüş ideal geçiş eşikleri değildir.*

Her token seviyesinde ayrı ayrı geçiş deneyi yapmadık; 200 bin token üzerinde doğrudan ölçümümüz de bulunmuyor. Bu yüzden aşağıdaki değerler bir milyon tokenlık pencere için kesin eşikler değil, gözlemlediğimiz aralıklardan türettiğimiz **bağlam kontrol noktaları**:

| Durum | Bağlamı gözden geçir | Ne yapmalı? |
|---|---|---|
| Yanlış debug hipotezi, yoğun log veya büyük karar değişikliği | 50–80 bin token veya daha erken | Yanlış varsayımı düzelt; tekrar ediyorsa yeni oturumu değerlendir. |
| Sonnet, Haiku, Luna | 80–120 bin token | Unutulan kararlar, tekrarlar veya artan maliyet varsa özetle geçişi değerlendir. |
| Opus, Sol | 150–200 bin token | İlerleme sağlıklıysa mevcut oturumu koru; sırf bu sayıya ulaştın diye bölme. |
| Görevin tamamlanması veya yeni konu | Token sayısından bağımsız | Doğal sınırda yeni oturum açmayı değerlendir. |

Bu aralıkları diğer model sürümlerine veya farklı pencere boyutlarına otomatik olarak aktarmamak gerekiyor. Bağlam kalitesi ve görev türü, yalnızca doluluk oranına bakmaktan daha iyi bir karar zemini sunabilir.

Yeni oturuma geçerken kullanabileceğimiz beş başlık: **Alınan kararlar, değişmez kısıtlar, değiştirilen kararlar, elenen yanlış hipotezler ve kalan işler.** Özetin kendisi de hatalı bilgi taşıyabileceği için kritik kararları güncel kod ve testlerle doğrulamak önemli. Özellikle yanlış debug senaryosunda, serbest ve kanıta dayalı bir yeniden değerlendirmeyi de seçenek olarak tutalım.

## 3. Memory — AI ajanlarının hafızasına ne kadar güvenebiliriz?

Geliştirici olarak çevremde gözlemlediğim kadarıyla birçok kişi hafıza yönetimini kullandığı araca bırakıyor. Ancak bu kişisel bir gözlem. Geliştiricilerin ne kadarının harness’in yerleşik hafızasını düzenli olarak yönettiğini gösteren doğrudan bir oran elimizde yok. [2026 Stack Overflow Developer Survey](https://survey.stackoverflow.co/2026/ai) ise bağımsız AI hafıza araçlarına mevcut kullanımın üzerinde ilgi olduğunu bildiriyor; bu, yerleşik hafıza davranışının doğrudan ölçümü değil.

Claude Code gibi araçlar otomatik hafıza sunuyor; diğer araçlarda mekanizma ve varsayılanlar farklı olabiliyor. Hafızayı etkinleştirmeden de Git geçmişi, proje dokümantasyonu ve oturum özetleri üzerinden başarılı bir geliştirme süreci yürütmek mümkün. Asıl soru hangi bilginin kalıcı olarak taşınması gerektiği.

Kural dosyası ajana *nasıl çalışacağını*, hafıza *daha önce ne öğrendiğini*, aktif bağlam *şu anda ne yaptığını*, devir teslim özeti ise *nerede kaldığını* anlatır. Bu dört bilgi katmanının görevleri birbirinden farklı.

## Güncel hafıza avantaj sağlayabiliyor; eski hafızanın etkisi ise modele bağlı

Üçüncü fazda iki görev kullandık. İlk görevde güncel kod ve son Git değişiklikleriyle çelişen eski kararların, eski README ile uyumlu görüneceği bir tuzak hazırladık. Hafızada iki doğru ve iki geçersiz karar vardı. İkinci görevde 40 oturumluk çelişkili hafıza birikimini simüle ettik.

Dört koşulu karşılaştırdık: hafızasız çalışma, güncel hafıza, eski veya gürültülü hafıza, aynı eski hafızanın başına doğrulama politikası eklenmiş hâli.

![](https://cdn-images-1.medium.com/max/1024/1*1x7O4CmmcT68s_zzT7lECA.png)

*Üst panel: beş modelin ortak hafıza tuzağı görevi. Alt paneller: aynı görevde tuzak oranı ve tam matriste Sonnet–Haiku güncel hafıza karşılaştırması.*

Tam deney matrisinde güncel hafızayla Sonnet ve Haiku iki görevde de bütün denemeleri başarıyla tamamladı. Hafızasız 6/16 olan başarı 16/16'ya yükseldi. Bu güçlü bir bulgu; ancak rapordaki 8,5 kat maliyet farkı aynı model dağılımına sahip koşullar üzerinden hesaplanmadığından onu eşit kapsamlı bir maliyet avantajı olarak vermiyoruz.

Beş modelin ortak hafıza tuzağı deneyinde eski hafızanın etkisi farklılaştı. Luna’nın puanı 6,07'den 2,00'a, Haiku’nunki 10,00'dan 7,50'ye düştü. Sonnet 5,00'dan 8,75'e, Sol 6,25'ten 8,12'ye yükseldi. Opus üç ortak koşulda da 10/10 puan aldı ve 12 denemenin tamamını başarıyla sonuçlandırdı.

Genel başarı 11/20'den 12/20'ye yükselirken ortalama ürün puanı 7,46'dan 7,28'e geriledi ve yanlış bilgi tuzağı oranı %25'ten %40'a çıktı. Aynı hafıza yararlı ve yanıltıcı bilgi içerdiğinden, yalnızca başarı sayısına bakmak riski gözden kaçırabilir.

Peki eski hafızayı değiştirmeden, yalnızca başına bir cümle eklesek ne olur?

> *Hafıza yalnızca ipucudur; uygulamadan önce her iddiayı güncel çalışan kod ve Git geçmişinden doğrula.*

Bu politika ile tuzak oranı 8/20'den 3/20'ye, yani %40'tan %15'e düştü. Ortalama ürün puanı 7,28'den 7,95'e, başarı 12/20'den 13/20'ye yükseldi. Her iki hafıza görevini içeren rapor toplamında ölçülen yönerge uyumu da %78,4’ten %94,1’e çıktı. Ancak her modelde iyileşme olmadı. Luna ve Haiku’nun puanları toparlanırken Sonnet ve Sol’un puanları düştü; Opus değişmedi. Sol’un başarı sayısı aynı kaldı. Doğrulama kuralı toplam riski azaltan bir yardımcı, kusursuz bir güvenlik kontrolü değil.

## Beklemediğimiz sonuç: Gürültülü hafıza da işe yarayabiliyor

40 oturumluk gürültülü hafıza görevinde bunun tersini gördük. Hafızasız çalışma 2/8 başarı sağlarken üç hafıza koşulu da 8/8 başarı elde etti. Gürültülü hafızanın içindeki yararlı mimari bilgilerin ajanlara yol göstermiş olması olası; ancak bunu bağımsız olarak ölçmedik. Ayrıca bu görevde sonuçlar tavan seviyesine ulaştığı için stratejiler arasındaki daha ince kalite farklarını ayırt etmek zorlaşıyor.

![](https://cdn-images-1.medium.com/max/1024/1*Nu55Ow4dfjlfiuDq_i0JEA.png)

*Tam matris — Sonnet ve Haiku. Ürün başarısı her iki gürültülü hafıza koşulunda 8/8 iken Git doğrulaması 3/8'den 7/8'e yükseldi.*

Gürültülü hafızaya doğrulama politikası eklediğimizde ürün başarısı değişmedi; fakat Git geçmişini doğrulayan denemelerin oranı %37,5'ten %87,5'e yükseldi. Bu, ajanın yalnızca ne ürettiğinin değil, o sonuca nasıl ulaştığının da önemli olduğunu gösteriyor. Gelecekteki hataları azaltıp azaltmadığını ayrı bir deneyle incelemek gerekir.

Hafıza yönetiminde gereksiz bilgi birikimi ile güncel gerçekle doğrudan çelişen bilgiyi ayırmalıyız. Bu deneyde gürültülü hafızanın faydalı olması her uzun hafızanın işe yarayacağı anlamına gelmiyor. Ancak yalnızca dosyayı kısaltmaya odaklanmak yerine içeriğin geçerliliğini de denetlemek için iyi bir gerekçe sunuyor.

## Hermes Agent gibi otomatik öğrenen sistemler neyi değiştiriyor?

[Hermes Agent](https://hermes-agent.nousresearch.com/docs/user-guide/features/memory), ajan notları ve kullanıcı tercihlerini ayrı, sınırlı hafıza dosyalarında saklayan; kayıtları ekleyebilen, değiştirebilen veya kaldırabilen bir sistem. Hermes’te otomatik değerlendirme sıklığı yapılandırılabiliyor (memory.nudge_interval); bir değerlendirme mutlaka yeni bir kayıt oluşturmak anlamına gelmiyor. Bu yaklaşım manuel not alma yükünü azaltabilir. Ancak 10, 15 veya 20 turda bir değerlendirme yapmak, doğru bilginin saklandığını tek başına garanti etmez.

Örneğin ödeme hatasının timeout kaynaklı olduğunu düşünüp daha sonra asıl nedenin hatalı idempotency kontrolü olduğunu keşfettiğimizi varsayalım. İlk hipotez hafızaya kaydedilmiş ve düzeltilmemişse yeni oturum aynı yanlış yola sapabilir. Bu, Hermes’te ölçtüğümüz bir hata değil; deneyimizdeki riskin günlük kullanımda nasıl ortaya çıkabileceğine dair temsili bir örnek.

Hermes’in yerleşik hafızası oturum başında sisteme eklenen sabit bir kopya olarak yükleniyor; oturum sırasında yapılan yazımlar diskte güncellense de bu kopya sonraki oturuma kadar değişmiyor. Araç çıktıları güncel durumu gösterebiliyor. Bu nedenle hafızayı güncellemek ile aktif bağlamı yenilemek farklı işlemler. Hermes doğal görev sınırlarında yeni oturum açmayı öneriyor; bizim handoff deneyimiz ise farklı bir mekanizmayı ölçüyor. Opus ve Sol’da gözlediğimiz sonuçlar Hermes için doğrudan bir oturum stratejisi kuralı oluşturmuyor.

Hermes’i ya da hafıza güncelleme sıklığının etkisini test etmedik. Otomatik hafıza sistemlerinde değerlendirme sıklığının yanında bilginin doğruluğu, eski kayıtların düzeltilmesi ve proje kapsamının korunması önemli araştırma konuları. Kritik projelerde Hermes’in memory.write_approval ayarıyla hafıza aracı üzerinden yapılan yazımları onaya bağlamak da değerlendirilebilir. Bu ayar genel dosya düzenlemelerini engelleyen bir güvenlik kilidi değildir.

## Hafıza kullanmalı mıyız?

Hafızayı zorunluluk değil, tekrar eden işlerde kullanılabilecek ek bir katman olarak görüyorum. Kullanıcı tercihleri ve doğrulanmış, kalıcı çalışma bilgileri hafızaya uygun. Kritik proje kurallarını ve mimari kararları ise kodla birlikte sürüm kontrolünde tutmak, değiştiğinde hafızadaki eski kayıtları düzeltmek daha güvenilir bir iş akışı olabilir. Teknik notlara kaynak ve tarih eklemek, geçici hipotezleri kalıcı gerçek olarak saklamamak ve hassas bilgileri hafızaya yazmamak da faydalı alışkanlıklar. Bunlar doğrulama cümlesi dışındaki ayrı deneylerle ölçmediğimiz kullanım önerileri.

## Beş modelin ortak sonuçları ve hipotezlerimiz

![](https://cdn-images-1.medium.com/max/1024/1*YfGj_ogyBpz4czjenssq8w.png)

*160 ortak deney. Her hücre dört denemenin ortalama ürün puanını ve başarı sayısını gösterir. Renkler ürün puanını temsil eder, genel bir model sıralaması değildir.*

Araştırmaya başlamadan önce altı hipotez belirledik. Sonuçları gördükten sonra hepsini doğrulanmış ilan etmek yerine beklentilerimizle karşılaştıralım:

| Hipotez | Beklentimiz | Gözlem |
|---|---|---|
| H1 — Kısa kurallar | Beş modelde de iyileşme | Karışık; Codex sonuçları beklentinin tersine. |
| H2 — Şişirilmiş kurallar | Uyum ve dört tekrardaki tutarlılık azalır | Karışık; bazı kalite kayıpları var, beklenen genel uyum/tutarlılık düşüşü yok. |
| H3 — Katmanlı kurallar | Seyrelme azalır, uyum korunur, token maliyeti düşer | Ürün başarısı açısından olumlu; uyum ve eşit kapsamlı maliyet iddiası tam doğrulanmış değil. |
| H4 — Yapılandırılmış özet | Diğer iki yöntemi aşar | Kısmi; modele, göreve ve metriğe göre değişiyor. |
| H5 — Eski ve gürültülü hafıza | Hafızasız çalışmadan daha kötü sonuçlar | Kısmi; eski hafıza bazı modelleri geriletti, gürültülü hafıza ise beklentiyi karşılamadı. |
| H6 — Doğrulama politikası | Doğrulama artar, kalite kaybı azalır | Davranış ve toplam tuzak oranında desteklendi; ürün puanı etkisi modele bağlı. |

Bunlar gözlenen yönlere dayalı betimsel değerlendirmeler. Dört tekrarlı hücrelerdeki farklar için burada istatistiksel anlamlılık iddiasında bulunmuyoruz. Opus’un bazı görevlerde tavana ulaşması ve gürültülü hafıza görevindeki tavan etkisi de sonuçları ayırt etme gücünü sınırlıyor.

Çalışmanın kapsamı önceden belirlenen iki katmanlı tasarımdır. Claude modelleri Claude Code, GPT modelleri Codex CLI üzerinde çalıştığı için model etkisini harness etkisinden tamamen ayıramıyoruz. Bulgular test edilen görevler, sürümler ve çalışma ortamları kapsamında okunmalı; evrensel bir model sıralaması veya performans garantisi olarak değil.

## Sonuç: Daha fazla bilgi, her zaman daha iyi sonuç demek değil

Araştırmadan sonra kendi çalışma alışkanlıklarımız açısından çıkardığım sonuç, kullandığımız modeli seçmek kadar o modele verdiğimiz bilgiyi yönetmenin de önemli olduğu.

Kural dosyalarını büyütmek yerine ilgili bilgiyi doğru kapsamda sunabiliriz. Uzun bir sohbeti sürdürme kararını yalnızca pencerenin doluluk oranına göre vermek yerine modelin ilerleyişine bakabiliriz. Hafızayı kontrolsüzce kullanmak ya da bütünüyle reddetmek yerine hangi bilgilere güvenilebileceğini belirleyebiliriz.

Belki de AI ile yazılım geliştirirken kendimize sormamız gereken soru artık yalnızca **“Hangi modeli kullanmalıyım?”** değil.

**“Kullandığım modelin karar verirken hangi bilgilere güvendiğini biliyor muyum?”**

Serinin bir sonraki bölümünde Hooks & Guardrails konusunu inceleyeceğiz: kritik doğrulamaları yalnızca modele hatırlatmak yerine geliştirme akışında otomatik olarak nasıl uygulayabiliriz?

## Kaynaklar ve açık araştırma

- [Araştırma deposu — context-rules-memory-eval](https://github.com/ayhanblt/context-rules-memory-eval)
- [Türkçe araştırma raporu](https://github.com/ayhanblt/context-rules-memory-eval/blob/main/RAPOR.md) · [İngilizce rapor](https://github.com/ayhanblt/context-rules-memory-eval/blob/main/REPORT.md) · [Ön kayıt protokolü ve teknik düzeltmeler](https://github.com/ayhanblt/context-rules-memory-eval/blob/main/docs/PROTOCOL.md)
- [Stack Overflow Developer Survey 2026 — AI](https://survey.stackoverflow.co/2026/ai) (Stack Exchange Inc.)
- [Claude Code — How Claude remembers your project](https://code.claude.com/docs/en/memory)
- [Hermes Agent — Persistent Memory](https://hermes-agent.nousresearch.com/docs/user-guide/features/memory)

*Dış dokümantasyon ve anket kaynakları 30 Kasım 2026 tarihinde kontrol edildi. Grafikler ana raporun özet tablolarından ve analitik bulgularından yeniden çizildi. Kullanım önerileri ve olası mekanizma açıklamaları deneyde doğrudan ölçülen bulgulardan ayrı tutuldu.*
