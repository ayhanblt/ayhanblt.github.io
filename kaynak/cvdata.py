# -*- coding: utf-8 -*-
"""CV content, taken word for word from Ayhan_Bulut_CV_Yazilim_TR.pdf (EN is a translation)."""

GH = "https://github.com/ayhanblt/"
GHL = "https://github.com/ayhanblt"
LI = "https://www.linkedin.com/in/ayhanblt"
MAIL = "mailto:ayhanbulut91@gmail.com"
NPM = "https://www.npmjs.com/package/@ayhanblt/ay-pi"


def job(when, org, role, items, tech, tl):
    li = "".join("<li>%s</li>" % x for x in items)
    t = '<p class="tech"><b>%s:</b> %s</p>' % (tl, tech) if tech else ""
    return ('<div class="job"><div class="role"><h3>%s</h3><span class="when">%s</span></div>'
            '<p class="org">%s</p><ul>%s</ul>%s</div>' % (org, when, role, li, t))


def contact(rows):
    return '<dl class="kv">' + "".join("<dt>%s</dt><dd>%s</dd>" % r for r in rows) + "</dl>"


def skills(groups):
    return "".join('<p class="sk"><b>%s</b>%s</p>' % (h, "".join("<span>%s</span>" % s.strip() for s in v.split(",")))
                   for h, v in groups)


def proj(items):
    return '<div class="proj">' + "".join("<div>%s</div>" % x for x in items) + "</div>"


def a(href, text):
    return '<a href="%s">%s</a>' % (href, text)


def refs(rows, note):
    return ('<div class="refs">' + "".join("<p><b>%s</b>%s</p>" % r for r in rows) + "</div>"
            '<p class="small">%s</p>' % note)


SK_TR = [
    ("Backend", "C#, .NET Core, .NET Framework, Web API, REST API, Mikroservis mimarisi, Node.js, Express.js"),
    ("Frontend", "React, Redux Toolkit, Next.js, TypeScript, JavaScript, Vue, Angular.js, React Native, Tailwind CSS"),
    ("Veritabanı", "MSSQL, OracleDB, PostgreSQL"),
    ("Mesajlaşma &amp; Önbellek", "Kafka, RabbitMQ, Redis"),
    ("DevOps", "Azure DevOps, Jenkins, Docker, Kubernetes, Nginx, Kibana, Git, CI/CD"),
    ("AI", "AI Agents, LLM model yönlendirme, İstem sınıflandırma, Guardrails, Ajan değerlendirme (benchmark), RAG, Embeddings"),
    ("Araçlar", "Jira, Scrum, Figma, Adobe Photoshop, Python (betik)"),
]
SK_EN = [
    ("Backend", "C#, .NET Core, .NET Framework, Web API, REST API, Microservice architecture, Node.js, Express.js"),
    ("Frontend", "React, Redux Toolkit, Next.js, TypeScript, JavaScript, Vue, Angular.js, React Native, Tailwind CSS"),
    ("Databases", "MSSQL, OracleDB, PostgreSQL"),
    ("Messaging &amp; caching", "Kafka, RabbitMQ, Redis"),
    ("DevOps", "Azure DevOps, Jenkins, Docker, Kubernetes, Nginx, Kibana, Git, CI/CD"),
    ("AI", "AI Agents, LLM model routing, Prompt classification, Guardrails, Agent evaluation (benchmarks), RAG, Embeddings"),
    ("Tools", "Jira, Scrum, Figma, Adobe Photoshop, Python (scripting)"),
]


CV = {
    "tr": dict(
        title="Ayhan Bulut · CV", h1="Ayhan Bulut", kicker="Full Stack Developer | Ödeme Sistemleri",
        lead=("7+ yıllık yazılım geliştirme deneyimine sahip Full Stack Developer. Son 4 yılı bankacılık ve kartlı "
              "ödeme sistemlerinde: .NET / .NET Core ve React ile backoffice ekranları ve servisleri, altyapı geçişleri, "
              "OracleDB → MSSQL dönüşümü ve CI/CD süreçleri. Güncel çalışmaları: Rust + React Native + Electron tabanlı "
              "kişisel ürünü Kloda ve AI kodlama ajanları üzerine açık araştırmalar."),
        print="PDF olarak kaydet", mail="E-posta",
        side=[
            ("İletişim", contact([
                ("E-posta", a(MAIL, "ayhanbulut91@gmail.com")),
                ("LinkedIn", a(LI, "linkedin.com/in/ayhanblt")),
                ("GitHub", a(GHL, "github.com/ayhanblt")),
            ]) + '<p class="small">Askerlik: Yapıldı<br>Sürücü Belgesi: B<br>Diller: Türkçe (ana dil) · İngilizce (teknik okuma-yazma)</p>'),
            ("Eğitim",
             '<p class="edu"><span class="when">Devam ediyor</span><b>Yönetim Bilişim Sistemleri (Lisans)</b>Anadolu Üniversitesi Açıköğretim</p>'
             '<p class="edu"><span class="when">2009 – 2014</span><b>Matbaa Öğretmenliği / Grafik Tasarım (Lisans)</b>Gazi Üniversitesi</p>'),
            ("Yetenekler", skills(SK_TR)),
        ],
        sections=[
            ("Güncel Çalışmalar · 2026", proj([
                "<b>Kloda</b>, kişisel proje (V1 yayın aşamasında): React Native, Electron, TypeScript ve Rust ile mobil ↔ masaüstü "
                "şifreli fotoğraf/dosya yedekleme uygulaması; Rust tabanlı mTLS/SPKI cihaz eşleştirme, 9 depolama hedefi (yerel ağ, SMB, "
                "SFTP, FTPS, WebDAV, Nextcloud, Dropbox, OneDrive, Yandex Disk); iOS/Android ve macOS/Windows sürümleri. "
                + a(GH + "kloda", "github.com/ayhanblt/kloda"),
                "<b>AY-PI</b>, açık kaynak npm paketi (v2.2 yayında, geliştirme sürüyor): Pi kodlama ajanı için mod ve model yönlendirme "
                "eklentisi (TypeScript, Node.js): her istem 5 moddan (chat, suggest, review, plan, code) birinde ve 3 model katmanından "
                "uygun olanda çalışır; yalnızca code modu dosya düzenler. LLM tabanlı istem sınıflandırıcı, plan → uygulama akışı, özel "
                "komutlar, yedek model zincirleri; birim testli. " + a(NPM, "npmjs.com/package/@ayhanblt/ay-pi"),
                "<b>AI Günlükleri</b>, araştırma ve yayın serisi: AI kodlama ajanları üzerine haftalık deney ve makale serisi (Medium, "
                "LinkedIn): subagent, skill, kural ve hafıza karşılaştırmaları; Docker sandbox'lı benchmark altyapısı (agent-eval-core), "
                "480+ izole koşu, 5 model. " + a(GH + "agent-eval-core", "github.com/ayhanblt/agent-eval-core") + " · " + a("../blog/", "Blog"),
            ])),
            ("Deneyim", "".join([
                job("09/2025 – 03/2026", "Techne Bilişim", "Senior Software Developer", [
                    "Ziraat Katılım Bankası kartlı ödemeler birimi: üye işyeri ve kartlı ödeme altyapılarının Banksoft dönüşümü.",
                    "Mevcut hizmetlerin analizi, analitik süreçlerin oluşturulması ve teknik değerlendirmelerin gerçekleştirilmesi.",
                    "Backoffice arayüzleri, hizmet sunumundaki iyileştirmeler ve OracleDB'den MSSQL'e geçiş.",
                ], ".NET, .NET Core, JavaScript, OracleDB, MSSQL, Git, Docker, Azure DevOps, Redis, Kafka, Jira", "Teknolojiler"),
                job("01/2024 – 08/2025", "Warpiris / PozitifTech Teknoloji A.Ş.", "Full Stack Developer", [
                    "Everest altyapısında kredi kartı, banka kartı ve ön ödemeli kart backoffice ekranları ile servislerinin geliştirilmesi ve iyileştirilmesi.",
                    "Ekran performansı, teknik analiz ve süreç değerlendirmeleri.",
                    "Jenkins ve Azure DevOps ile CI/CD süreçlerine ve Kubernetes ortamına geçiş çalışmalarına katkı.",
                ], ".NET Core, .NET Framework, JavaScript, MSSQL, Git, Jenkins, Azure DevOps, Redis, Kafka, Kubernetes, Nginx, Kibana, Jira", "Teknolojiler"),
                job("05/2022 – 01/2024", "Fibabanka A.Ş.", "Full Stack Developer", [
                    "Kartlı ödeme sistemlerindeki temel ekranların React'e dönüştürülmesi.",
                    "Ekran tasarımı, bileşenler, özellikler ve REST API servislerinde geliştirmeler.",
                    "Scrum ekibinde çalışma; CI/CD süreçlerinin entegrasyonuna katkı.",
                ], "React, JavaScript, MSSQL, Azure DevOps, REST API, Kibana, Jira", "Teknolojiler"),
                job("11/2020 – 05/2022", "Ebilgi Eczane Teknolojileri", "Frontend Developer", [
                    "Bursa Ecza-Koop (BEK) kurumsal projelerinde ön yüz geliştirme.",
                    "BEK CMS, Chat Widget, BEK Akademi, Sanal Fuar ve BEK ile Tatile projeleri.",
                    "Docker ve Gulp ile derleme ve dağıtım süreçlerinin iyileştirilmesi.",
                ], "Vue, Angular.js, React Native, Docker, Gulp, Sass, Figma, Adobe XD", "Teknolojiler"),
                job("03/2019 – 07/2020", "Pandora X Software Studios", "Frontend Developer", [
                    "PX Marketplace ve hastane yönetim sistemi projeleri için ön yüz geliştirme.",
                    "Belediye şirketleri için WordPress web projeleri.",
                    "Task Engine Pro uzaktan çalışma sistemi için ön yüz tasarımı.",
                ], "WordPress, jQuery, JavaScript, Sass, Gulp, Git", "Teknolojiler"),
                job("11/2017 – 08/2018", "Bayrak Erk Technology", "Frontend Developer", [
                    "Süreç Takip Sistemi projesinde kullanıcı arayüzü geliştirmeleri.",
                ], "", "Teknolojiler"),
            ])),
            ("Projeler", proj([
                "<b>DoppApp</b>: Next.js 15 + TypeScript ve React Native + Expo ile alışveriş deneyimi uygulaması; Supabase, NativeWind, FSD. "
                + a("https://doppapp.com", "doppapp.com") + " · " + a(GH + "DoppApp", "github.com/ayhanblt/DoppApp"),
                "<b>ReactAtlas</b>: React ekosistemi dokümantasyonu için RAG motoru: Pinecone vektör arama, Gemini/Groq LLM. "
                + a(GH + "ReactAtlas", "github.com/ayhanblt/ReactAtlas"),
                "<b>NanoJS Bundle</b>: AI destekli sohbet widget'ı: React + Vite tek dosya bundle, CSS izolasyonu, tool calling. "
                + a(GH + "nano-js-bundle", "github.com/ayhanblt/nano-js-bundle"),
            ])),
            ("Sertifikalar",
             "<ul>"
             "<li>AI FDE: The Forward Deployed Engineer &amp; Agentic AI Architect, Udemy · Doğrulama: UC-bf1d7317-728f-489a-816d-b0be4784fb63</li>"
             "<li>Forward Deployed Engineering, Great Learning · Doğrulama: WYYMLPYL</li>"
             "<li>IT Framework, Türkiye Bankalar Birliği · Doğrulama: F806E650-6793-4596-8E0B-B06B27131D33</li>"
             "<li>IEP Yazılım Geliştiricisi Sertifikası, Türkiye İş Kurumu (İŞKUR)</li>"
             "</ul>"),
        ]),
    "en": dict(
        title="Ayhan Bulut · CV", h1="Ayhan Bulut", kicker="Full Stack Developer | Payment Systems",
        lead=("Full Stack Developer with 7+ years of software development experience. The last 4 years in banking and card "
              "payment systems: backoffice screens and services with .NET / .NET Core and React, infrastructure migrations, "
              "OracleDB → MSSQL conversion and CI/CD processes. Current work: Kloda, a personal product built on Rust + "
              "React Native + Electron, and open research on AI coding agents."),
        print="Save as PDF", mail="Email",
        side=[
            ("Contact", contact([
                ("Email", a(MAIL, "ayhanbulut91@gmail.com")),
                ("LinkedIn", a(LI, "linkedin.com/in/ayhanblt")),
                ("GitHub", a(GHL, "github.com/ayhanblt")),
            ]) + '<p class="small">Military service: Completed<br>Driving licence: B<br>Languages: Turkish (native) · English (technical reading and writing)</p>'),
            ("Education",
             '<p class="edu"><span class="when">In progress</span><b>Management Information Systems (BSc)</b>Anadolu University Open Education</p>'
             '<p class="edu"><span class="when">2009 – 2014</span><b>Printing Education / Graphic Design (BSc)</b>Gazi University</p>'),
            ("Skills", skills(SK_EN)),
        ],
        sections=[
            ("Current work · 2026", proj([
                "<b>Kloda</b>, personal project (V1 release stage): an encrypted mobile ↔ desktop photo/file backup app built with "
                "React Native, Electron, TypeScript and Rust; Rust-based mTLS/SPKI device pairing, 9 storage targets (local network, "
                "SMB, SFTP, FTPS, WebDAV, Nextcloud, Dropbox, OneDrive, Yandex Disk); iOS/Android and macOS/Windows versions. "
                + a(GH + "kloda", "github.com/ayhanblt/kloda"),
                "<b>AY-PI</b>, open-source npm package (v2.2 released, development ongoing): a mode and model routing extension for "
                "the Pi coding agent (TypeScript, Node.js): every prompt runs in one of 5 modes (chat, suggest, review, plan, code) and "
                "on the right one of 3 model tiers; only code mode edits files. LLM-based prompt classifier, plan → implement flow, "
                "custom commands, fallback model chains; unit tested. " + a(NPM, "npmjs.com/package/@ayhanblt/ay-pi"),
                "<b>AI Diaries</b>, research and publishing series: a weekly series of experiments and articles on AI coding agents "
                "(Medium, LinkedIn): comparisons of subagents, skills, rules and memory; a Docker-sandboxed benchmark rig "
                "(agent-eval-core), 480+ isolated runs, 5 models. "
                + a(GH + "agent-eval-core", "github.com/ayhanblt/agent-eval-core") + " · " + a("../blog/", "Blog"),
            ])),
            ("Experience", "".join([
                job("09/2025 – 03/2026", "Techne Bilişim", "Senior Software Developer", [
                    "Ziraat Katılım Bank card payments unit: Banksoft migration of the merchant and card payment infrastructure.",
                    "Analysing existing services, setting up analytical processes and carrying out technical assessments.",
                    "Backoffice interfaces, improvements to service delivery and the move from OracleDB to MSSQL.",
                ], ".NET, .NET Core, JavaScript, OracleDB, MSSQL, Git, Docker, Azure DevOps, Redis, Kafka, Jira", "Technologies"),
                job("01/2024 – 08/2025", "Warpiris / PozitifTech Teknoloji A.Ş.", "Full Stack Developer", [
                    "Building and improving backoffice screens and services for credit, debit and prepaid cards on the Everest platform.",
                    "Screen performance, technical analysis and process assessments.",
                    "Contributed to CI/CD with Jenkins and Azure DevOps and to the move to Kubernetes.",
                ], ".NET Core, .NET Framework, JavaScript, MSSQL, Git, Jenkins, Azure DevOps, Redis, Kafka, Kubernetes, Nginx, Kibana, Jira", "Technologies"),
                job("05/2022 – 01/2024", "Fibabanka A.Ş.", "Full Stack Developer", [
                    "Converting the core screens of the card payment systems to React.",
                    "Improvements to screen design, components, features and REST API services.",
                    "Worked in a Scrum team; contributed to integrating CI/CD processes.",
                ], "React, JavaScript, MSSQL, Azure DevOps, REST API, Kibana, Jira", "Technologies"),
                job("11/2020 – 05/2022", "Ebilgi Eczane Teknolojileri", "Frontend Developer", [
                    "Front-end development for Bursa Ecza-Koop (BEK) corporate projects.",
                    "BEK CMS, Chat Widget, BEK Akademi, Virtual Fair and BEK ile Tatile projects.",
                    "Improved build and deployment with Docker and Gulp.",
                ], "Vue, Angular.js, React Native, Docker, Gulp, Sass, Figma, Adobe XD", "Technologies"),
                job("03/2019 – 07/2020", "Pandora X Software Studios", "Frontend Developer", [
                    "Front-end development for PX Marketplace and a hospital management system.",
                    "WordPress web projects for municipal companies.",
                    "Front-end design for the Task Engine Pro remote work system.",
                ], "WordPress, jQuery, JavaScript, Sass, Gulp, Git", "Technologies"),
                job("11/2017 – 08/2018", "Bayrak Erk Technology", "Frontend Developer", [
                    "User interface work on the Process Tracking System project.",
                ], "", "Technologies"),
            ])),
            ("Projects", proj([
                "<b>DoppApp</b>: a shopping experience app built with Next.js 15 + TypeScript and React Native + Expo; Supabase, "
                "NativeWind, FSD. " + a("https://doppapp.com", "doppapp.com") + " · " + a(GH + "DoppApp", "github.com/ayhanblt/DoppApp"),
                "<b>ReactAtlas</b>: a RAG engine for the React ecosystem docs: Pinecone vector search, Gemini/Groq LLM. "
                + a(GH + "ReactAtlas", "github.com/ayhanblt/ReactAtlas"),
                "<b>NanoJS Bundle</b>: an AI chat widget: React + Vite single-file bundle, CSS isolation, tool calling. "
                + a(GH + "nano-js-bundle", "github.com/ayhanblt/nano-js-bundle"),
            ])),
            ("Certificates",
             "<ul>"
             "<li>AI FDE: The Forward Deployed Engineer &amp; Agentic AI Architect, Udemy · Verification: UC-bf1d7317-728f-489a-816d-b0be4784fb63</li>"
             "<li>Forward Deployed Engineering, Great Learning · Verification: WYYMLPYL</li>"
             "<li>IT Framework, The Banks Association of Türkiye · Verification: F806E650-6793-4596-8E0B-B06B27131D33</li>"
             "<li>IEP Software Developer Certificate, Turkish Employment Agency (İŞKUR)</li>"
             "</ul>"),
        ]),
}
