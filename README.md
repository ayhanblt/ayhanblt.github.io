# Ayhan Bulut · kişisel site

"Kaçan fotoğrafın izinde" hikâyesi, blog ve CV. Türkçe kökte, İngilizce `en/` altında.

- Yayındaki dosyalar depo kökünde: `index.html`, `en/`, `blog/`, `cv/`, `img/`, `assets/`.
- Kaynak dosyalar `kaynak/` altında. HTML'i elle düzenleme; kaynağı değiştirip yeniden üret.

## Yeni yazı ekleme

1. Yazıyı Markdown olarak iki dilde kaydet:
   - `kaynak/posts/tr/NN-kisa-ad.md`
   - `kaynak/posts/en/NN-kisa-ad.md`

   Başlığı dosyaya yazma, başlık `posts.json`'dan gelir. Dosya doğrudan metinle ya da `## Ara başlık` ile başlayabilir. Görseller için `![](https://...)`, tablolar için `| a | b |` ve kod için üç ters tırnak kullanılabilir.

2. `kaynak/posts/posts.json` listesinin sonuna bir kayıt ekle:

   ```json
   {
    "no": "05",
    "slug": "05-kisa-ad",
    "series": "ai",
    "repo": "deney-reposunun-adi",
    "branch": "main",
    "status": "done",
    "tr": {"title": "Türkçe başlık", "summary": "Bir iki cümlelik özet"},
    "en": {"title": "English title", "summary": "One or two sentence summary"}
   }
   ```

   - `series`: AI Günlükleri'nden bir bölümse `"ai"`. Seri dışı bir yazıysa bu satırı sil; yazı "Diğer yazılar" altında çıkar.
   - `repo` / `branch`: yazının altındaki "rapor" bağlantısı için deney reposu. Repo yoksa iki satırı da sil.
   - `status`: yayındaysa `"done"`, henüz yazılmadıysa `"soon"` (listede "yakında" olarak görünür).

3. AI Günlükleri bölümüyse:
   - `kaynak/content.py` içindeki `POST_SLUGS` sözlüğüne `"05": "05-kisa-ad"` ekle (hikâyedeki kütüphane rafı bağlantısı).
   - Aynı dosyada raftaki bölümün durumunu `"wip"`'ten `"done"`'a çevir.
   - `kaynak/sitepages.py` başındaki `series=` satırını (ör. "01–05 yayında") güncelle.

4. Siteyi üret:

   ```sh
   pip install markdown      # ilk sefer
   sh kaynak/build.sh
   ```

5. Tarayıcıda `index.html` ve `blog/` sayfasını açıp kontrol et, sonra commit ve push et.
