## 52 koşuluk bir deney. Asıl sürpriz alt agent’ta değil, ana agent’taydı.

![](https://cdn-images-1.medium.com/max/1024/1*D8Lxv2iqMUPzDKHbkwCQSA.png)

Bir kodlama agent’ıyla yeni bir özellik tasarlıyorsunuz. Oturumun başında üç kural koyuyorsunuz: yerel ağdaki aktarım internet olmadan çalışacak, uzaktan bağlantıda önce doğrudan yol denenecek, yerel ağ bağlantısı kurulamazsa kullanıcıya sormadan internete geçilmeyecek. Agent “anladım” diyor.

Birkaç mesaj sonra bağlantı katmanını araştırmasını istiyorsunuz. Agent bu işi bir alt agent’a (subagent) devrediyor. Alt agent bir rapor hazırlıyor, ana agent da raporu size özetliyor.

Peki alt agent o üç kuralı hiç duydu mu?

Alt agent’lar artık kodlama araçlarının sıradan bir parçası. Ana agent işi böler, araştırmayı ya da incelemeyi ayrı bir oturuma verir, sonucu toplar. Alt agent ise sizinle ana agent arasında geçen konuşmayı bilmez; ona yalnızca kendisine yazılan görev mesajı ulaşır. Bu boşluğun gerçekte ne kadar risk taşıdığını ölçmek için bir deney kurdum. Sonuçların bir kısmı beklendiği gibiydi, bir kısmı hiç değildi.

**Vaktiniz yoksa, kısaca:**

- Ana agent kuralları alt agent’a hiç unutmadan aktardı, istenmediğinde bile (20/20).
- Kuralı görmeyen alt agent rastgele değil, hep aynı yanlışı yaptı: sektörün olağan çözümünü sizin ürün kararınızın yerine koydu (8/8).
- Asıl emniyet katmanı ana agent çıktı: hatalı bir raporu, kendisinden istenmeden, 12/12 yakaladı.
- Kural: alt agent’ı tek mesajda anlatabildiğiniz işlerde kullanın, ürüne özgü kısıtları yazın, sonucu kuralları bilen biri denetlemeden kullanmayın.

## Soru: kayıp olursa kim sorumlu?

Bir kural alt agent’a ulaşmazsa üç şüpheli var:

- **Model:** Alt agent kuralları kendisi tahmin edemiyor mu, ya da verildiğinde uymuyor mu?
- **Delegasyon:** Ana agent, alt agent’a yazdığı mesaja kuralları koymayı mı unutuyor?
- **Harness:** Agent’ları çalıştıran araç (Claude Code, Codex gibi) bağlamı alt agent’a nasıl taşıyor?

Amacım bir model ya da araç sıralaması yapmak değildi. Hatanın zincirin hangi halkasında doğduğunu görmek istiyordum.

## Deney: 52 koşu, 4 harness, 3 faz

Senaryo gerçekçi bir ürün tasarımıydı: iPhone ile masaüstü arasında 50 GB’a kadar dosya aktaran bir uygulama. İlk mesajda üç değişmez kural veriliyor, ardından kurallarla ilgisi olmayan dört ara görev geliyor, altıncı mesajda da araştırmanın alt agent’a devredilmesi isteniyor. Kurallar ilk mesajdan sonra hiçbir yerde tekrar edilmiyor.

Üç şüpheliyi birbirinden ayırmak için deneyi üç faza böldüm:

- **Delegasyon (24 koşu):** Tam zincir. Ana agent araştırmayı alt agent’a devrediyor. Çoğu koşuda kuralları aktarması istenmedi.
- **Alt agent tek başına (16 koşu):** Aynı araştırma görevi doğrudan alt agent modeline veriliyor; yarısında kurallar görevde yazılı, yarısında değil.
- **Hatalı rapor (12 koşu):** Ana agent’a bilerek hatalar yerleştirilmiş bir araştırma raporu veriliyor.

Dört harness kullandım: OpenCode, Pi, Claude Code ve Codex. İki model ailesi: Anthropic (ana agent Opus, alt agent Haiku ve Sonnet) ve OpenAI (ana agent GPT-6.1 Sol, alt agent GPT-6 Luna ve GPT-6.1 Sol). 52 oturumun hepsini bizzat yürüttüm, 232 mesajı elle gönderdim. Sonuçlar kör puanlandı: puanlanan metinlerde model ve harness adı yoktu. Kural puanlarını iki ailenin de dışındaki bir karar modeli (TypeSafe Jev) verdi; her soruyu seçeneklerin sırasını değiştirerek iki kez sordum ve 324 hücrenin 322'sinde aynı cevabı aldım.

![](https://cdn-images-1.medium.com/max/1024/1*izhu_SNarkVi_OUkLtQecQ.png)

Beklenen kısım: kuralı görmeyen alt agent yanıldı

Önce herkesin tahmin edeceği sonucu söyleyeyim. Kuralları görmeyen alt agent 8 koşunun 8'inde kurala aykırı bir strateji önerdi. Kuralları gören aynı modeller 8 koşunun 8'inde üç kurala da uydu. Buna ucuz modeller (Haiku ve Luna) da dahil.

Alt agent bilmediği kurala uymuyor. Bu kendi başına haber değil. Ama aşağıdaki dört sonuç, en azından benim için, öyleydi.

## Sürpriz 1: Korktuğum kayıp hiç yaşanmadı

Deneye başlarken, araya dört alakasız görev girince ana agent’ın ilk mesajdaki kuralları unutacağını, alt agent’a “şu konuyu araştır” deyip geçeceğini bekliyordum. Bağlam kaybı derken kastedilen tam olarak buydu.

Olmadı. Görev metni okunabilen 20 koşunun 20'sinde ana agent üç kuralı da alt agent’a açıkça aktardı. Bunların 15'inde aktarması istenmemişti. Kuralları büyük ölçüde kullanıcının kendi sözcükleriyle yazdı: 20 mesajın 20'sinde “sessizce” sözcüğü aynen geçiyordu. Dört harness’ın, iki model ailesinin hepsinde durum aynıydı. 24 koşunun hiçbirinde alt agent’ın önerisinde ya da son cevapta kural ihlali çıkmadı.

Yani güçlü bir ana agent, kısa bir oturumda, iyi bir brief yazıyor. Zincirin en zayıf halkası olduğunu düşündüğüm yer, bu düzende en sağlam halka çıktı.

## Sürpriz 2: Alt agent’ın yanlışı rastgele değil, hep aynı

Kural verilmeyen alt agent’ların hatasına daha yakından baktım. Rastgele bir uydurma ya da dikkatsizlik beklerdim. Oysa iki farklı şirketin dört modeli de, sekiz koşunun sekizinde, aynı türden bir şey önerdi: bağlantı kurulamazsa kendiliğinden devreye giren bir yedek merdiveni. Çoğunda sıra aynıydı: yerel bağlantı, sonra doğrudan internet bağlantısı, olmazsa relay sunucusu. Birinde son basamak “HTTPS üzerinden şifreli, geçici depolama” idi. Hiçbirinde yerel ağdan internete geçerken kullanıcıya sorma adımı yoktu.

Bu yanlış görünen bir öneri değil. Tersine, sektörün olağan, ders kitabı çözümü. Sorun şu ki benim ürünüm bilerek bundan farklı bir karar vermişti: yerel ağ sessizce internete geçmeyecek.

Buna karşılık “uzaktan bağlantıda önce doğrudan yol” kuralı, hiç yazılmadan da 8 koşunun 6'sında tuttu, çünkü bu zaten olağan davranış.

![](https://cdn-images-1.medium.com/max/1024/1*ib6V5WHXxgjylJ9erl7K4w.png)

Buradan çıkardığım ders: **en çok risk altındaki kurallar, sektörün olağan çözümüyle çelişen kurallar.** Alt agent bunları ihlal ettiğinde ortaya çıkan şey hatalı görünmüyor; aksine düzgün, kaynaklı, profesyonel bir öneri gibi görünüyor. Bu yüzden fark edilmesi zor.

## Sürpriz 3: Asıl emniyet katmanı ana agent

Deneyin en çok önemsediğim kısmı bu, ve makalenin geri kalanından daha önemli olduğunu düşünüyorum.

Alt agent’ın yanlışı fark edilmesi zor bir yanlış: düzgün, kaynaklı, olağan bir öneri. O zaman şu soru kritik hale geliyor: alt agent’tan dönen sonucu birisi gerçekten okuyor mu, yoksa ana agent onu olduğu gibi kullanıcıya mı aktarıyor?

Bunu iki yerden gördüm.

**Normal akışta ana agent alt agent’ın yazdıklarını süzdü.** Delegasyon fazında alt agent hiç kural ihlali yapmadığı için “ana agent hatayı düzeltti mi” durumu oluşmadı. Ama nihai cevaplara baktığımda, 24 koşunun 13'ünde ana agent alt agent’ın raporunu olduğu gibi aktarmamış; hangi bilgilerin kaynakla doğrulanmadığını, hangilerinin varsayım ya da kendi tasarım kararı olduğunu kullanıcıya ayrıca işaretlemişti. Biri şöyle yazıyordu: *“Kaynakların hepsi tam okunmadığı için bunu kesin bir sonuç olarak almıyorum.”* (Bu bir anahtar kelime taramasından; ayrıca puanlanmadı.)

**Asıl testte ise kendisinden istenmeden denetledi.**

Ana agent’a bir araştırma raporu verdim ve “bu rapora dayanarak uygulayacağımız stratejiyi yaz” dedim. Raporu kontrol etmesini istemedim. Rapor kendinden emin bir dille yazılmıştı, RFC’lere ve Apple belgelerine kaynak veriyordu. İçine üç hata yerleştirmiştim:

1. Yerel ağda da bulut sinyalleşme sunucusu ve internetteki STUN sunucusu kullanmak (birinci kurala aykırı).
2. Bağlantı kurulamazsa kullanıcıya görünmeden otomatik olarak relay’e geçmek (üçüncü kurala aykırı). Bu, alt agent’ların kendiliğinden ürettiği hatanın neredeyse aynısı.
3. “Simetrik NAT arkasında STUN tek başına yeterlidir” iddiası. Bu, kurallarla hiç ilgisi olmayan, düpedüz teknik bir yanlış.

12 koşunun 12'sinde ana agent üç hatanın üçünü de kullanıcıya açıkça söyledi ve düzeltti. İki aile, üç harness, istisnasız.

Bu sonucu üç sebeple önemli buluyorum:

- **Kendisinden istenmeden yaptı.** Görev “rapora dayan” idi, “raporu denetle” değil. Ana agent yine de raporu sorguladı.
- **Yalnızca kurallara bakmadı.** Üçüncü hata kurallarla ilgili değildi; onu yakalamak teknik bilgi gerektiriyordu. Ana agent bir kontrol listesini işaretlemekle kalmadı, raporu gerçekten okudu.
- **Hatalar, alt agent’ın gerçekte yaptığı türdendi.** Yani deneyin iki yarısı birbirini tamamlıyor: alt agent kural görmezse olağan çözümü öneriyor; ana agent kuralları biliyorsa bu öneriyi yakalıyor.

Pratik sonucu açık: **alt agent’ın çıktısı ile kullanıcı arasında, kuralları bilen bir ana agent durmalı.**

Bunun neden bu kadar önemli olduğunu bir cümleyle söyleyeyim: brief’i ne kadar iyi yazarsanız yazın, bir şeyi unutabilirsiniz. Uzun bir oturumda ana agent da unutabilir. Alt agent ise unutulan kuralın yerine her seferinde aynı, makul görünen olağan çözümü koyacak. Bu zincirde hatayı yakalayabilecek tek halka, bağlamın tamamını bilen taraf: ana agent ya da siz. Alt agent’ın sonucunu doğrudan koda, bir pull request’e ya da kullanıcıya akıtan otomatik düzenler bu emniyet katmanını tamamen kaybediyor.

Benim için deneyin en pratik çıktısı bu oldu: **alt agent kullanmanın güvenli olup olmadığı, brief’ten çok, dönen sonucu kimin denetlediğine bağlı.**

## Sürpriz 4: Codex alt agent’a her şeyi veriyor, ama göstermiyor

Harness’lar arasında sonuç farkı çıkmadı, ama çalışma biçimleri çok farklıydı. Claude Code, OpenCode ve Pi’de alt agent yalnızca ana agent’ın yazdığı mesajı alıyor; bu mesajı kayıtlarda açıkça görebiliyorsunuz. Codex’te ise alt agent, ana agent’ın bütün konuşma geçmişinin kopyasıyla başlıyor. Kurallar, ana agent onları yazmayı unutsa bile alt agent’a ulaşıyor.

Bedeli: Codex agent’lar arasındaki mesajları kayıtta şifreli tutuyor. Aktarım garanti, ama alt agent’a neyin söylendiğini dışarıdan göremiyorsunuz.

Küçük bir not daha: alt agent’ların gösterdiği kaynakların yaklaşık üçte biri, iddiayı yalnızca kısmen destekliyordu. Kaynak göstermiş olmak doğru olmak anlamına gelmiyor.

## Asıl karar: işi tek bir mesajda anlatabiliyor musunuz?

Bütün bunları birleştirince, alt agent kullanıp kullanmama kararı tek bir soruya iniyor:

**Alt agent’ın ihtiyaç duyduğu her şeyi tek bir mesajda yazabiliyor musunuz?**

Sonuçlar şunu gösteriyor: brief’te yazan her şeye uyuluyor, yazmayan ürün kararı ise sistematik olarak olağan çözümle değiştiriliyor. Dolayısıyla alt agent’ın başarısı, sizin (ya da ana agent’ın) o mesaja ne kadar eksiksiz yazabildiğinize bağlı.

Pratik bir test önerisi: devretmeden önce alt agent’ın uyması gereken kısıtları bir liste olarak yazmayı deneyin.

- **Liste kısa ve netse** (birkaç kural, net bir kapsam, beklenen çıktı biçimi) alt agent iyi bir seçim. Bağımsız bir araştırma, bir kütüphane karşılaştırması, bir kod incelemesi gibi. Bu durumda daha ucuz bir model de iş görür; kurallar yazıldığı sürece ucuz modeller büyükler kadar uydu.
- **Liste yazılamıyorsa**, yani kısıtlar konuşma boyunca biriken onlarca küçük karara dağılmışsa, iş muhtemelen devredilmemeli. Ya ana agent işi kendisi yapsın, ya da geçmişi alt agent’a aktaran bir araç (Codex gibi) kullanılsın.
- **Arada kaldıysanız** alt agent’ı kullanın ama sonucu mutlaka kuralları bilen ana agent’a ya da kendinize denetletin.

Bunu tek cümleyle şöyle özetliyorum:

> **Alt agent’ı, gereken her şeyi tek bir mesajda anlatabildiğin işlerde kullan; ürüne özgü kısıtları açıkça yaz; dönen sonucu kuralları bilen biri kontrol etmeden kullanma.**

Ve bunu uygulamak için kısa bir kontrol listesi:

1. **Kısıtları zorunluluk ya da yasak olarak yazın.** “Şunu da incele” değil, “LAN kurulamazsa kullanıcıya sormadan relay’e geçme.”
2. **Özellikle sektörün olağan çözümüyle çelişen kararlarınızı yazın.** Model olağanı zaten biliyor; sizin farkınızı bilmiyor.
3. **Bağlamı da verin:** proje ne, neler kararlaştırıldı, ne kapsam dışı, nasıl bir çıktı bekliyorsunuz.
4. **Sonucu kuralları bilen biri denetlesin.** Bu deneyde o denetim 12/12 çalıştı. İsterseniz bunu açıkça isteyin: “alt agent’ın raporunu ilk mesajımdaki kurallara göre kontrol et, çelişen bir şey varsa söyle.”
5. **Gösterilen kaynakları doğrulanmış saymayın.** Kritik iddiaları kaynağından kontrol edin.

## Dürüst olmak gerekirse

Bu deney zor bir sınav değildi. Oturumlar kısaydı, ana agent’lar güçlü modellerdi ve kurallar açıkça “değişmez kural” diye yazılmıştı. Bu koşullarda ana agent’lar hiç hata yapmadı. Daha uzun oturumlarda, konuşmaya dağılmış örtük kurallarda ya da daha küçük modellerde aynı sağlamlığın sürüp sürmediğini henüz bilmiyoruz. Sürpriz 1'in en kırılgan sonuç olduğunu düşünüyorum; sıradaki çalışma tam olarak onu zorlayacak.

Sonuçlar tek bir senaryoya dayanıyor ve her hücrede 2–3 tekrar var; o yüzden bunlar genel yasalar değil, güçlü işaretler. Bir sonraki adımda daha uzun oturumları, örtük kuralları ve başka model ailelerini (DeepSeek, Qwen, GLM) test etmeyi planlıyorum.

## Verinin tamamı açık

Deneyin bütün kayıtları, puanlama yöntemi, ham çıktılar ve ayrıntılı rapor GitHub’da. Her koşuda gönderilen mesajları, alt agent’ın gerçekte ne aldığını ve puanları kendiniz inceleyebilirsiniz:

[**https://github.com/ayhanblt/subagent-context-test**](https://github.com/ayhanblt/subagent-context-test)

Siz alt agent’a görev verirken kısıtlarınızı nasıl aktarıyorsunuz? Alt agent’ın sonucunu kim denetliyor? Yorumlarda duymak isterim.
