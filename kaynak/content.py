# -*- coding: utf-8 -*-
GH = "https://github.com/ayhanblt/"

def a(url, text):
    return '<a href="%s">%s</a>' % (url, text)

ROADMAP_TR = [
    ("01", "Subagents", "Alt ajanlarda bağlam kaybı ve bilgi aktarımı", "done", "subagent-context-test"),
    ("02", "Skills", "Becerilerin keşfi, kullanımı ve etkisi", "done", "skill-eval"),
    ("03", "Rules, Context &amp; Memory", "Kural, bağlam ve kalıcı hafızanın yararı ve zararı", "done", "context-rules-memory-eval"),
    ("04", "Hooks &amp; Guardrails", "Kurallara çalışma anında uygulanan kontroller", "done", "hooks-guardrails-eval"),
    ("05", "SDD, Artifacts, Planning &amp; TDD", "Plan ile spec ayrımı, yapıtlar ve test odaklı geliştirme", "wip", "sdd-artifacts-planning-eval"),
    ("06", "MCP &amp; Tool Integrations", "", "plan", None),
    ("07", "AI Testing &amp; Verification", "", "plan", None),
    ("08", "AI Code Review", "", "plan", None),
    ("09", "Harness Engineering", "Önceki bulguları birleştiren final", "plan", None),
]
ROADMAP_EN = [
    ("01", "Subagents", "Context loss and handoff between subagents", "done", "subagent-context-test"),
    ("02", "Skills", "How skills are discovered, used and what they change", "done", "skill-eval"),
    ("03", "Rules, Context &amp; Memory", "When rules, context and memory help, and when they hurt", "done", "context-rules-memory-eval"),
    ("04", "Hooks &amp; Guardrails", "Checks applied to rules at run time", "done", "hooks-guardrails-eval"),
    ("05", "SDD, Artifacts, Planning &amp; TDD", "Plan vs. spec, artifacts across sessions, test-first", "wip", "sdd-artifacts-planning-eval"),
    ("06", "MCP &amp; Tool Integrations", "", "plan", None),
    ("07", "AI Testing &amp; Verification", "", "plan", None),
    ("08", "AI Code Review", "", "plan", None),
    ("09", "Harness Engineering", "The finale that ties the findings together", "plan", None),
]

def roadmap(rows, labels):
    out = ['<span class="road">']
    for n, name, desc, st, repo in rows:
        nm = a(GH + repo, name) if repo else name
        out.append('<span class="rd %s"><i>%s</i><b>%s</b><em>%s</em></span>' % (st, n, nm, labels[st]))
    out.append('</span>')
    return "".join(out)

POST_SLUGS = {"01": "01-subagents", "02": "02-skills", "03": "03-rules-context-memory", "04": "04-hooks-guardrails"}

def shelf(rows, labels, soon):
    out = ['<span class="shelf">']
    for n, name, desc, st, repo in rows:
        if st == "done":
            out.append('<a class="spine on" href="blog/%s">%s · %s</a>' % (POST_SLUGS[n] + "/" if n in POST_SLUGS else "", n, name))
        elif st == "wip":
            out.append('<span class="spine wip">%s · %s<em>%s</em></span>' % (n, name, labels["wip"]))
        else:
            out.append('<span class="spine off">%s</span>' % n)
    out.append('</span>')
    return "".join(out)

TR = dict(
    lang="tr", other="en/", other_label="EN", root="", title="Ayhan Bulut · Kaçan fotoğrafın izinde",
    desc="Kaçan bir fotoğrafın izini sür: Ayhan Bulut'un projeleri, araştırmaları ve yazıları.",
    nav_blog="Blog", nav_cv="CV", series="Kaçan fotoğrafın izinde",
    cue="Kaydır, fotoğrafın izini sür",
    hud_q="İz", found_all="Fotoğraf bulundu",
    count_tpl="{f}/{t} ipucu · {iz}",
    iz_yes="<b>iz bulundu</b>", iz_no="iz henüz bulunmadı",
    hint="Fotoğraf buraya bir iz bıraktı. Parlayan polaroidi bul.",
    tap="Parlayan yerlere dokun.",
    iz_label="İz",
    close="Kapat",
    finale_all="Altı izin hepsini buldun. Fotoğraf tamamen net.",
    finale_some="Birkaç iz kaçtı ama fotoğraf yine de burada.",
    scenes=[
        dict(id="cekim", img="1-cekim", pos="bl", portal="78,62", stop="Durak 1 · Kaçış",
             h1="Merhaba, ben Ayhan.",
             p="Bu gece bir fotoğraf çektim ve fotoğraf telefondan kaçtı. Ne olduğunu ben de tam göremedim. İzini sürmeme yardım eder misin?",
             next="Fotoğraf göğe süzülüp tepenin ardındaki ışığa doğru gitti…",
             alt="Gece tepelerinde bir el telefonla fotoğraf çekiyor, polaroid gökyüzüne kaçıyor.",
             iz=("51,29", "İşte orada! Fotoğraf göğe doğru kaçıyor. Her sahnede bir iz bırakacak. Sağ üstteki polaroid, bulduğun her izle biraz daha netleşecek."),
             clues=[
                 ("78,60", "Telefon", "Ekranda sadece bir köşesi kaldı: biraz şafak turuncusu, biraz tepe yeşili. Gerisi kayıp."),
                 ("15,21", "Ay", "Gece yarısını çoktan geçti. En iyi fikirler hep bu saatte gelir, en tuhaf hatalar da."),
                 ("85,44", "Flaş", "Ben Ayhan. Yaklaşık yedi yıldır yazılım geliştiriyorum: .NET, React, SQL Server, Node.js. Son zamanlarda yapay zekâ ajanlarıyla çalışmanın en iyi yolunu arıyor ve ölçüyorum."),
             ]),
        dict(id="kloda", img="2-kloda", pos="tl", portal="52,61", stop="Durak 2 · Sığınak",
             h1="Kloda",
             p="Kaçan bir fotoğraf önce sığınacak bir ev arar. Başkasının sunucusunda değil, sahibinin elinde.",
             next="Fotoğrafın bir köşesi yırtılmış. Uzakta fenerleri yanan bir atölye var…",
             alt="Yuvarlak pencereli bir ev, kapıda kilitli bir fener, verandada aynı galeriyi gösteren dizüstü ve telefon.",
             iz=("30,57", "Fotoğraf pencereden içeri sığınmış. Burası Kloda: fotoğraf ve dosyaları kendi bilgisayarına, NAS'ına ya da kendi bulut hesabına yedekleyen açık kaynak uygulamam."),
             clues=[
                 ("60,51", "Kilit", "Yerel öncelikli ve uçtan uca şifreli. Cihazlar QR kodla, TLS 1.3 üzerinden eşleşiyor. Anahtar sende kalıyor."),
                 ("74,63", "Aynı galeri", "Android, iOS, macOS ve Windows'ta tek ürün. SMB, WebDAV, Nextcloud, SFTP, S3, Google Drive, OneDrive. " + a("https://kloda.app", "kloda.app")),
                 ("86,67", "Kaynak kodu", "AGPL-3.0 lisanslı, kodun tamamı açık. " + a(GH + "kloda", "github.com/ayhanblt/kloda")),
             ]),
        dict(id="atolye", img="4-atolye", pos="tl", portal="79,57", stop="Durak 3 · Atölye",
             h1="Açık kaynak tezgâh",
             p="Yırtık köşeyi burada biri onarmış. Kendi işime yarayan aletleri bu tezgâhta yapıp herkese açıyorum.",
             next="Tabelanın okları üç ayrı yolu gösteriyor. Fotoğraf hangisinden gitti?",
             alt="Fenerlerle süslü bir atölye, tezgâh, dişliler, kitaplar ve oklu bir tabela.",
             iz=("86,46", "Tabelaya iliştirilmiş: onarılmış fotoğraf. Arkasında bir not var: \"Doğru yol hangisi? Ölçmeden bilemezsin.\""),
             clues=[
                 ("29,59", "Dişliler", a(GH + "ay-pi", "ay-pi") + ": her isteğe doğru mod, doğru model. Kodlama ajanı için yönlendirme eklentisi."),
                 ("47,56", "Hediye makinesi", a("https://doppapp.com", "DoppApp") + ": beğendiğin ürünleri keşfedip istek listeni arkadaşlarınla paylaştığın platform. Web ve mobil."),
                 ("64,57", "Konuşan fener", a(GH + "nano-js-bundle", "nano-js-bundle") + ": her siteye tek satırla eklenen küçük bir sohbet penceresi."),
                 ("65,78", "Kitaplar", a(GH + "ReactAtlas", "ReactAtlas") + ": React, React Native, Next.js ve Tailwind belgelerinde arama yapan bir RAG motoru."),
             ]),
        dict(id="yol", img="5-yanyollar", pos="tl", portal="52,58", stop="Durak 4 · Yol ayrımı",
             h1="Hangi yol?",
             p="Fotoğraf burada durup düşünmüş. Bir kodlama ajanı düzeneği ya da çalışma yöntemi hangi görevde, hangi koşulda, neye mal olarak daha iyi kullanılabilir?",
             next="Bu sorunun cevabı tahminle bulunmaz. Tepede bir teleskop dönüyor…",
             alt="Çatallanan kum renkli bir yol; bir hediye kutusu, huni takılı bir zil, el sallayan bir robot ve ateş böcekleri.",
             iz=("83,68", "Polaroid yolun kenarına düşmüş. Üstünde üç kelime karalanmış: görev, koşul, bedel."),
             clues=[
                 ("75,50", "Görev", "Hangi görevde? Hata ayıklamak, yeni özellik yazmak ve büyük bir kod tabanında dolaşmak aynı düzeneği istemez."),
                 ("48,41", "Koşul", "Hangi koşulda? Kurallar, hook'lar, hafıza, alt ajanlar… Aynı yöntem bir koşulda yardım eder, ötekinde engel olur."),
                 ("21,49", "Bedel", "Neye mal olarak? Her iyileşmenin bir token, süre ve dikkat bedeli var. Ölçmeden hangisinin değdiğini bilemezsin."),
             ]),
        dict(id="gozlemevi", img="3-gozlemevi", pos="tl", portal="30,70", stop="Durak 5 · Gözlemevi",
             h1="Ölçerek bulmak",
             p="Yolları tek tek deniyorum: aynı görevler, aynı koşullar, kimin yaptığını bilmeyen bir hakem. Dokuz haftalık bir yolculuk.",
             next="Ölçülen her şeyin bir de yazılması gerek. Yolun sonunda ışığı yanan bir kule var…",
             alt="Teleskoplu bir gözlemevi, tahtada bir çubuk grafik, şişeli bir laboratuvar masası ve iki küçük robot.",
             iz=("82,36", "Teleskopun görüş alanına takılmış. Fotoğrafın üstünde hâlâ yıldız tozu var."),
             clues=[
                 ("51,60", "Tahta", "Dokuz haftalık yol haritası:" + "{ROADMAP}"),
                 ("41,28", "Teleskop", a(GH + "agent-eval-core", "agent-eval-core") + ": bütün deneylerin altındaki düzenek. Docker kum havuzu, Claude ve Codex adaptörleri, iki geçişli kör hakem."),
                 ("45,78", "Robotlar", "Aynı görevi farklı düzeneklerle koşuyorlar. Sadece " + a(GH + "context-rules-memory-eval", "context-rules-memory-eval") + " 5 model ve 6 görevle 272 koşu, " + a(GH + "skill-eval", "skill-eval") + " 216 koşu."),
                 ("75,61", "Deney masası", "Her haftanın kendi reposu var. Hepsi açık: kodu, görevleri ve sonuçları kendin de koşabilirsin."),
             ]),
        dict(id="kutuphane", img="6-kutuphane", pos="bl", portal="68,77", stop="Durak 6 · Kütüphane",
             h1="Blog",
             p="Ölçtüğümü yazıya dökmeden bitmiş saymıyorum. Bulgular burada, raf raf.",
             next="Sayfalar kuş olup uçuyor. Gökyüzü açılıyor, sabah geliyor…",
             alt="Gece bir kütüphane kulesi; kemerli pencerelerde kitaplar, gökyüzünde açık kitaplar kuş gibi uçuyor.",
             iz=("66,54", "Rafın arasına kitap ayracı gibi sıkışmış. Fotoğraf neredeyse tamam, son bir parça kaldı."),
             clues=[
                 ("58,40", "Raflar", "Dizinin yazıları:" + "{SHELF}"),
                 ("49,48", "Uçan kitap", "Dizi bitince de blog devam edecek: denemeler, notlar, yarım kalmış fikirler."),
                 ("68,77", "Kapı", "Yeni yazıları LinkedIn ve Medium'da da paylaşıyorum. " + a("#", "LinkedIn") + " · " + a("#", "Medium")),
             ]),
        dict(id="varis", img="7-varis", pos="bl", portal="66,59", stop="Durak 7 · Şafak",
             h1="Fotoğraf bulundu.",
             p="İz şafakta bir masaya çıktı. Ekrana bak.",
             next="",
             alt="Şafakta bir çalışma masası; pencerede gün doğumu, ekranda ve duvarda aynı fotoğraf, bir kupa ve bir bitki.",
             iz=None,
             clues=[
                 ("66,59", "Ekran", "Fotoğrafta bir şafak vardı. Bütün yol bu sabaha çıkıyormuş. Gösterdiğim her proje de böyle başladı: gece bir fikir, sabah çalışan bir şey."),
                 ("35,33", "Pencere", "Birlikte çalışmak istersen özgeçmişim burada: " + a("#", "CV")),
                 ("83,73", "Kahve", "Bir proje, bir fikir ya da bir iş için konuşmak istersen bir kahve ısmarlarım. " + a("#", "E-posta gönder")),
                 ("74,27", "Çerçeve", "Bütün projeler tek yerde: " + a("https://github.com/ayhanblt", "github.com/ayhanblt")),
             ]),
    ],
    labels=dict(done="yayında", wip="yakında", plan="planlandı"),
    end_btns='<a class="btn" href="https://github.com/ayhanblt">GitHub</a><a class="btn alt" href="cv/">CV</a><a class="btn ghost" href="#">LinkedIn</a><a class="btn ghost" href="#">E-posta</a>',
)

EN = dict(
    lang="en", other="../", other_label="TR", root="../", title="Ayhan Bulut · On the trail of a runaway photo",
    desc="Follow the trail of a runaway photo: Ayhan Bulut's projects, research and writing.",
    nav_blog="Blog", nav_cv="CV", series="On the trail of a runaway photo",
    cue="Scroll to follow the photo",
    hud_q="Trail", found_all="Photo found",
    count_tpl="{f}/{t} clues · {iz}",
    iz_yes="<b>trail found</b>", iz_no="trail not found yet",
    hint="The photo left a trail here. Find the glowing polaroid.",
    tap="Tap the glowing spots.",
    iz_label="Trail",
    close="Close",
    finale_all="You found all six traces. The photo is fully clear.",
    finale_some="A few traces slipped by, but the photo is here anyway.",
    scenes=[
        dict(id="cekim", img="1-cekim", pos="bl", portal="78,62", stop="Stop 1 · The escape",
             h1="Hi, I'm Ayhan.",
             p="I took a photo tonight and it ran away from my phone. I didn't even get a proper look at it. Will you help me follow its trail?",
             next="The photo drifted up and over the hill, towards a warm light…",
             alt="A hand takes a photo on a night hillside; a polaroid escapes into the sky.",
             iz=("51,29", "There it is! The photo is escaping into the sky. It will leave a trace in every scene. The polaroid in the top corner gets clearer with each one you find."),
             clues=[
                 ("78,60", "Phone", "Only a corner is left on the screen: a bit of dawn orange, a bit of hill green. The rest is gone."),
                 ("15,21", "Moon", "Long past midnight. The best ideas show up at this hour, and so do the strangest bugs."),
                 ("85,44", "Flash", "I'm Ayhan, a software developer for about seven years: .NET, React, SQL Server, Node.js. These days I'm looking for the best way to work with AI coding agents, and measuring it."),
             ]),
        dict(id="kloda", img="2-kloda", pos="tl", portal="52,61", stop="Stop 2 · Shelter",
             h1="Kloda",
             p="A runaway photo first looks for a home. Not on someone else's server, but in its owner's hands.",
             next="One corner of the photo is torn. Far away, a workshop's lanterns are lit…",
             alt="A house with a round window, a padlock lantern, a laptop and a phone showing the same gallery.",
             iz=("30,57", "The photo slipped in through the window. This is Kloda: my open-source app that backs up photos and files to your own computer, NAS or personal cloud."),
             clues=[
                 ("60,51", "Lock", "Local-first and end-to-end encrypted. Devices pair with a QR code over TLS 1.3. The keys stay with you."),
                 ("74,63", "Same gallery", "One product on Android, iOS, macOS and Windows. SMB, WebDAV, Nextcloud, SFTP, S3, Google Drive, OneDrive. " + a("https://kloda.app", "kloda.app")),
                 ("86,67", "Source code", "AGPL-3.0, fully open. " + a(GH + "kloda", "github.com/ayhanblt/kloda")),
             ]),
        dict(id="atolye", img="4-atolye", pos="tl", portal="79,57", stop="Stop 3 · Workshop",
             h1="The open-source bench",
             p="Someone mended the torn corner here. This is where I build the tools I need, then open them up for everyone.",
             next="The signpost points three ways. Which one did the photo take?",
             alt="A workshop with lanterns, a workbench, gears, books and a signpost with arrows.",
             iz=("86,46", "Pinned to the signpost: the mended photo. A note on the back says: \"Which way is right? You can't know without measuring.\""),
             clues=[
                 ("29,59", "Gears", a(GH + "ay-pi", "ay-pi") + ": the right mode and the right model for every prompt. A routing extension for a coding agent."),
                 ("47,56", "Gift machine", a("https://doppapp.com", "DoppApp") + ": discover products you love and share your wishlist with friends. Web and mobile."),
                 ("64,57", "Talking lantern", a(GH + "nano-js-bundle", "nano-js-bundle") + ": a tiny chat widget you add to any site with one line."),
                 ("65,78", "Books", a(GH + "ReactAtlas", "ReactAtlas") + ": a RAG engine that searches the React, React Native, Next.js and Tailwind docs."),
             ]),
        dict(id="yol", img="5-yanyollar", pos="tl", portal="52,58", stop="Stop 4 · The fork",
             h1="Which way?",
             p="The photo stopped here to think. Which coding-agent harness or way of working fits which task, under which conditions, and at what cost?",
             next="You can't guess the answer. Up on the hill, a telescope is turning…",
             alt="A forking sandy road with a gift box, a bell with a funnel, a waving robot and fireflies.",
             iz=("83,68", "The polaroid fell by the roadside. Three words are scribbled on it: task, condition, cost."),
             clues=[
                 ("75,50", "Task", "Which task? Debugging, building a feature and finding your way around a large codebase don't want the same setup."),
                 ("48,41", "Condition", "Under which conditions? Rules, hooks, memory, subagents… The same method helps in one setting and gets in the way in another."),
                 ("21,49", "Cost", "At what cost? Every gain costs tokens, time and attention. Without measuring, you can't tell which ones are worth it."),
             ]),
        dict(id="gozlemevi", img="3-gozlemevi", pos="tl", portal="30,70", stop="Stop 5 · Observatory",
             h1="Finding out by measuring",
             p="I try the paths one by one: same tasks, same conditions, and a judge who doesn't know who did the work. A nine-week journey.",
             next="Whatever gets measured needs to be written down. At the end of the road, a tower's light is on…",
             alt="An observatory with a telescope, a bar chart on a board, a lab table with flasks and two little robots.",
             iz=("82,36", "Caught in the telescope's view. There's still stardust on the photo."),
             clues=[
                 ("51,60", "Board", "The nine-week roadmap:" + "{ROADMAP}"),
                 ("41,28", "Telescope", a(GH + "agent-eval-core", "agent-eval-core") + ": the rig under every experiment. Docker sandbox, Claude and Codex adapters, a two-pass blind judge."),
                 ("45,78", "Robots", "They run the same tasks with different setups. " + a(GH + "context-rules-memory-eval", "context-rules-memory-eval") + " alone is 272 runs across 5 models and 6 tasks; " + a(GH + "skill-eval", "skill-eval") + " is 216 runs."),
                 ("75,61", "Lab table", "Every week has its own repo, all open: you can run the code, the tasks and the scoring yourself."),
             ]),
        dict(id="kutuphane", img="6-kutuphane", pos="bl", portal="68,77", stop="Stop 6 · Library",
             h1="Blog",
             p="I don't count a measurement as done until it's written up. The findings live here, shelf by shelf.",
             next="Pages turn into birds and fly off. The sky opens up, morning is coming…",
             alt="A library tower at night; books in arched windows, open books flying like birds.",
             iz=("66,54", "Tucked between the books like a bookmark. The photo is almost whole, one piece left."),
             clues=[
                 ("58,40", "Shelves", "The series so far:" + "{SHELF}"),
                 ("49,48", "Flying book", "The blog keeps going after the series: experiments, notes, half-finished ideas."),
                 ("68,77", "Door", "I share new posts on LinkedIn and Medium too. " + a("#", "LinkedIn") + " · " + a("#", "Medium")),
             ]),
        dict(id="varis", img="7-varis", pos="bl", portal="66,59", stop="Stop 7 · Dawn",
             h1="The photo is found.",
             p="The trail ended at a desk, at dawn. Look at the screen.",
             next="",
             alt="A desk at dawn; a sunrise in the window, the same photo on the screen and the wall, a mug and a plant.",
             iz=None,
             clues=[
                 ("66,59", "Screen", "The photo was a dawn. The whole road led to this morning. Every project here started the same way: an idea at night, something working by morning."),
                 ("35,33", "Window", "If you'd like to work together, my CV is here: " + a("#", "CV")),
                 ("83,73", "Coffee", "Want to talk about a project, an idea or a role? Coffee's on me. " + a("#", "Send an email")),
                 ("74,27", "Frame", "All projects in one place: " + a("https://github.com/ayhanblt", "github.com/ayhanblt")),
             ]),
    ],
    labels=dict(done="published", wip="coming soon", plan="planned"),
    end_btns='<a class="btn" href="https://github.com/ayhanblt">GitHub</a><a class="btn alt" href="cv/">CV</a><a class="btn ghost" href="#">LinkedIn</a><a class="btn ghost" href="#">Email</a>',
)
TR["roadmap"] = ROADMAP_TR
EN["roadmap"] = ROADMAP_EN
