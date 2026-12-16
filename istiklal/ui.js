// Shop panels. The content comes from the page's data block and from the
// site's own blog and CV pages, so nothing here needs editing when a post or
// a project is added.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export class Panels {
  constructor(D, hooks) {
    this.D = D; this.s = D.s; this.hooks = hooks;
    this.el = document.getElementById('panel');
    this.title = this.el.querySelector('#panel-t');
    this.body = this.el.querySelector('.body');
    this.backBtn = this.el.querySelector('.back');
    this.el.querySelector('.x').addEventListener('click', () => this.close());
    this.backBtn.addEventListener('click', () => this.open('blog'));
    this.el.addEventListener('click', e => { if (e.target === this.el) this.close(); });
    this.el.addEventListener('keydown', e => this.trap(e));
    this.cache = new Map();
    this.current = null;
  }

  get isOpen() { return !this.el.hidden; }

  trap(e) {
    if (e.key !== 'Tab') return;
    const f = [...this.el.querySelectorAll('a[href],button:not([disabled]),[tabindex="0"]')].filter(x => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  show(title, html, back) {
    this.title.textContent = title;
    this.body.innerHTML = html;
    this.body.scrollTop = 0;
    this.backBtn.hidden = !back;
    if (this.el.hidden) { this.lastFocus = document.activeElement; this.el.hidden = false; document.body.classList.add('panel-open'); }
    this.el.querySelector('.x').focus({ preventScroll: true });
  }

  close() {
    if (this.el.hidden) return;
    this.el.hidden = true; document.body.classList.remove('panel-open');
    this.current = null;
    history.replaceState(null, '', location.pathname + location.search);
    this.hooks.onClose && this.hooks.onClose();
    (this.lastFocus && this.lastFocus.focus) ? this.lastFocus.focus({ preventScroll: true }) : null;
  }

  open(id, sub) {
    const s = this.s;
    this.current = id;
    history.replaceState(null, '', '#' + id + (sub ? '/' + sub : ''));
    if (id === 'projects') this.show(s.shop_projects, this.projects());
    else if (id === 'blog') { if (sub) this.article(sub); else { this.show(s.shop_blog, this.books()); this.wireBooks(); } }
    else if (id === 'cv') this.cv();
    else if (id === 'contact') this.show(s.shop_contact, this.contact());
  }

  projects() {
    const s = this.s, P = this.D.projects;
    const links = p => `<div class="links">${p.links.map(([l, h]) => `<a href="${esc(h)}" rel="noopener">${esc(l)} ↗</a>`).join('')}</div>`;
    const tags = p => `<div class="tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>`;
    const hero = P.filter(p => p.hero), rest = P.filter(p => !p.hero);
    let h = '';
    for (const p of hero) {
      const art = p.shots && p.shots.length
        ? `<img class="main" src="${esc(p.shots[0])}" alt="${esc(p.name)}">` + (p.shots.length > 1 ? `<div class="strip">${p.shots.slice(1, 4).map(u => `<img src="${esc(u)}" alt="" loading="lazy">`).join('')}</div>` : '')
        : `<div class="mock-d"><i style="left:8px;top:8px;width:60px;bottom:8px;opacity:.5"></i><i style="left:76px;top:8px;right:8px;height:44px"></i><i style="left:76px;top:58px;right:60px;bottom:8px;opacity:.7"></i><i style="right:8px;top:58px;width:46px;bottom:8px;opacity:.45"></i></div><div class="mock-p"><i style="left:6px;right:6px;top:14px;height:60px"></i><i style="left:6px;width:26px;top:80px;height:26px;opacity:.7"></i><i style="right:6px;width:26px;top:80px;height:26px;opacity:.5"></i><i style="left:6px;right:6px;top:112px;height:14px;opacity:.4"></i></div><span class="note">${esc(s.shots_soon)}</span>`;
      h += `<article class="hero" style="--c:${esc(p.color)}"><div class="art">${art}</div><div class="in"><div class="k">${esc(s.hero)} · ${esc(p.kind)}</div><h4>${esc(p.name)}</h4><p>${esc(p.text)}</p>${tags(p)}${links(p)}</div></article>`;
    }
    if (rest.length) h += `<h3>${esc(s.other_projects)}</h3><div class="grid">${rest.map(p => `<article class="card" style="--c:${esc(p.color)}"><div class="k">${esc(p.kind)}</div><h4>${esc(p.name)}</h4><p>${esc(p.text)}</p>${tags(p)}${links(p)}</article>`).join('')}</div>`;
    return h;
  }

  books() {
    const s = this.s, P = this.D.posts;
    const book = p => {
      const done = p.status === 'done';
      const cover = p.cover ? ` style="background-image:url('${esc(p.cover)}')"` : '';
      const inner = `<span class="cv"${cover}>${p.no ? `<span class="no">${esc(p.no)}</span>` : ''}</span><span class="t"><b>${esc(p.title)}</b><small>${esc(p.summary)}</small></span>`;
      return done ? `<button type="button" class="book" data-slug="${esc(p.slug)}">${inner}</button>`
        : `<div class="book soon" aria-disabled="true">${inner.replace('</small>', ` · ${esc(s.soon)}</small>`)}</div>`;
    };
    const ser = P.filter(p => p.series === 'ai').sort((a, b) => a.no.localeCompare(b.no));
    const oth = P.filter(p => p.series !== 'ai');
    let h = `<h3>${esc(s.series_name)}</h3><p class="lead">${esc(s.series_lead)}</p><div class="shelf">${ser.map(book).join('')}</div>`;
    if (oth.length) h += `<h3>${esc(s.other_posts)}</h3><div class="shelf">${oth.map(book).join('')}</div>`;
    h += `<p style="margin-top:18px"><a class="btn" href="${esc(this.D.paths.blog)}">${esc(s.all_posts)}</a></p>`;
    return h;
  }

  wireBooks() { this.body.querySelectorAll('.book[data-slug]').forEach(b => b.addEventListener('click', () => this.open('blog', b.dataset.slug))); }

  async page(url) {
    if (!this.cache.has(url)) this.cache.set(url, fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }));
    const txt = await this.cache.get(url);
    const doc = new DOMParser().parseFromString(txt, 'text/html');
    doc.querySelectorAll('script,style,link,iframe[src^="javascript"]').forEach(n => n.remove());
    const abs = new URL(url, location.href);
    doc.querySelectorAll('[href]').forEach(n => n.setAttribute('href', new URL(n.getAttribute('href'), abs).href));
    doc.querySelectorAll('[src]').forEach(n => n.setAttribute('src', new URL(n.getAttribute('src'), abs).href));
    doc.querySelectorAll('img').forEach(n => n.setAttribute('loading', 'lazy'));
    return doc;
  }

  async article(slug) {
    const s = this.s, p = this.D.posts.find(x => x.slug === slug);
    if (!p) return this.open('blog');
    const url = this.D.paths.blog + slug + '/';
    this.show(this.s.shop_blog, `<div class="wait">…</div>`, true);
    try {
      const doc = await this.page(url);
      if (this.current !== 'blog') return;
      const art = doc.querySelector('.article');
      const kicker = doc.querySelector('.head .kicker');
      this.body.innerHTML = `${kicker ? `<p class="lead" style="font-weight:800">${kicker.innerHTML}</p>` : ''}<div class="article"><h1>${esc(p.title)}</h1>${art ? art.innerHTML : ''}</div><p><a class="btn main" href="${esc(url)}">${esc(s.open_page)}</a></p>`;
      this.body.scrollTop = 0;
    } catch (e) {
      this.body.innerHTML = `<p><a class="btn main" href="${esc(url)}">${esc(s.open_page)}</a></p>`;
    }
  }

  async cv() {
    const s = this.s, url = this.D.paths.cv;
    this.show(s.shop_cv, `<div class="links" style="margin:0 0 16px"><a href="${esc(url)}#print">${esc(s.cv_pdf)}</a><a href="${esc(url)}">${esc(s.cv_open)}</a></div><div class="cvbox"><div class="wait">…</div></div>`);
    try {
      const doc = await this.page(url);
      if (this.current !== 'cv') return;
      const head = doc.querySelector('.head'), cv = doc.querySelector('.cv');
      head && head.querySelectorAll('.contact').forEach(n => n.remove());
      this.body.querySelector('.cvbox').innerHTML = (head ? head.innerHTML : '') + (cv ? cv.innerHTML : '');
    } catch (e) {
      this.body.querySelector('.cvbox').innerHTML = `<p>${esc(this.D.cv.lead)}</p>`;
    }
  }

  contact() {
    const s = this.s;
    return `<p class="lead">${esc(s.contact_lead)}</p><div class="contacts">${this.D.contacts.map(c => `<a href="${esc(c.href)}" rel="noopener">${esc(c.label)}<span>${esc(c.text)}</span></a>`).join('')}</div>`;
  }
}
