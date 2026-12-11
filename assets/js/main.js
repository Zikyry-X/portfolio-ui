/* =========================================================
   Zikyry — Portfolio UI · main.js
   Галерея из папки gallery/, переключение RU/EN, лайтбокс
   ========================================================= */
(() => {
  'use strict';

  /* =======================================================
     1. НАСТРОЙКИ ГАЛЕРЕИ
     =======================================================
     По умолчанию галерея берёт файлы прямо из папки gallery/
     этого репозитория через GitHub API — ничего настраивать
     не нужно. Название файла становится подписью:
       moon-posters.webp   →  Moon posters
       03-design-system.webp →  Design system
     Можно добавить свой подзаголовок: "moon-posters--Постеры для игры.webp"
  */
  const GALLERY = {
    // 'auto' — подтягивать файлы из папки gallery/ (GitHub API)
    // 'manifest' — читать массив imageList из gallery/gallery.json
    // 'off' — скрыть секцию работ
    // Категория берётся из префикса файла: ui-..., concept-..., или key--Название
    mode: 'auto',

    owner: 'Zikyry-X',
    repo: 'portfolio-ui',
    branch: 'main',
    folder: 'gallery',
    extensions: /\.(jpe?g|png|webp|avif|gif)$/i,
    apiBase: 'https://api.github.com'
  };

  // Если галерея включена в режиме 'manifest', сюда попадут картинки
  const imageList = [];

  const reducedMotionGlobal = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* =======================================================
     2. ЯЗЫК (RU / EN)
     ======================================================= */

  const TRANSLATIONS = {
    en: {
      'a11y.skip': 'Skip to content',
      'nav.about': 'About',
      'nav.process': 'Process',
      'nav.work': 'Work',
      'nav.contact': 'Contact',
      'nav.menu': 'Menu',

      'hero.badge': 'Open to projects and collaborations',
      'hero.roleSerif': 'UI/UX designer',
      'hero.roleRest': 'of interfaces for Roblox',
      'hero.text': 'I craft clean, fast interfaces — from early Figma sketches to final in-game screens. Minimalism, tidy grids and attention to detail.',
      'hero.ctaWork': 'View work',
      'hero.ctaContact': 'Get in touch',
      'hero.location': 'Chelyabinsk · UTC+5',
      'hero.scroll': 'Scroll',

      'about.label': 'About me',
      'about.title1': 'Design that',
      'about.title2': 'never gets in the way.',
      'about.p1': "Hi, I'm Zikyry. An aspiring UI/UX designer crafting interfaces for Roblox — HUDs, menus, shops and inventories. I love minimalism, tidy grids and thoughtful states, so a game feels whole and effortless.",
      'about.p2': 'I work in Figma and Roblox Studio: drawing screens, building components and porting them into the game with Lua. I learn from every project and keep growing this portfolio.',
      'about.fact1k': 'Experience',
      'about.fact1v': 'Under a year in interface design',
      'about.fact2k': 'Tools',
      'about.fact2v': 'Figma, Roblox Studio',
      'about.fact3k': 'Code',
      'about.fact3v': 'Lua in Roblox Studio',
      'about.fact4k': 'Status',
      'about.fact4v': 'Looking for first projects',
      'about.stat1': 'works in the gallery',
      'about.stat2': 'projects in the portfolio',

      'process.label': 'How I work',
      'process.title1': 'Simple and clear —',
      'process.title2': 'no surprises',
      'process.note': 'A clear process: you always know where the project stands.',
      'process.s1t': 'Brief',
      'process.s1d': 'You tell me what you need and how it should look.',
      'process.s2t': 'References',
      'process.s2d': 'You send reference images — I match the style you want.',
      'process.s3t': 'Work',
      'process.s3d': "I design in Figma and build it in Roblox Studio with Lua — at my own careful pace.",
      'process.s4t': 'Delivery',
      'process.s4d': 'I hand over files and screenshots, and show revisions. The work goes to the gallery.',

      'work.label': 'Work',
      'work.title1': 'Interfaces',
      'work.title2': 'you want to click',
      'work.note': 'Click any work to open it full size.',
      'work.fAll': 'All',
      'work.fUi': 'Interfaces',
      'work.fConcept': 'Concepts',
      'work.hint': 'Works load from the gallery/ folder — new ones appear here automatically.',

      'gallery.label': 'Gallery',
      'gallery.title1': 'Experiments',
      'gallery.title2': '& fragments of work',
      'gallery.note': 'Concepts, motion studies and interface details. Click an image to see it larger.',
      'gallery.hint': 'Updated regularly — new work shows up here automatically.',
      'gallery.empty': 'The gallery is empty for now — new work is coming soon.',
      'gallery.error': 'The gallery will appear on the published site. Add your images to the gallery/ folder and they will show up here.',

      'contact.label': 'Contact',
      'contact.title1': 'Got an idea?',
      'contact.title2': "Let's talk.",
      'contact.text': "I'm open to commissions and collaborations. Message me on Telegram — I usually reply within a day.",
      'contact.copy': 'click to copy',
      'contact.cta': 'Message on Telegram',
      'contact.available': 'Available for new projects',

      'footer.note': 'Made with attention to detail',
      'footer.top': 'Back to top',

      'lb.close': 'Close',
      'lb.prev': 'Previous work',
      'lb.next': 'Next work'
    }
  };

  // Тексты, которых нет в разметке (динамические), но нужны на обоих языках
  const DYNAMIC_RU = {
    'gallery.empty': 'Пока пусто — новые работы скоро появятся.',
    'gallery.error': 'Не удалось загрузить работы. Проверь соединение и обнови страницу.',
    'lb.close': 'Закрыть',
    'lb.prev': 'Предыдущая работа',
    'lb.next': 'Следующая работа',
    'work.fAll': 'Все',
    'work.fUi': 'Интерфейсы',
    'work.fConcept': 'Концепты'
  };

  const RU_TEXTS = {};
  $$('[data-i18n]').forEach((el) => {
    RU_TEXTS[el.dataset.i18n] = el.innerHTML;
  });

  const htmlEl = document.documentElement;
  const langButton = $('#langToggle');

  function applyLanguage(lang) {
    const dict = lang === 'en' ? TRANSLATIONS.en : null;

    $$('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (dict && dict[key] != null) {
        el.textContent = dict[key];
      } else if (RU_TEXTS[key] != null) {
        el.innerHTML = RU_TEXTS[key];
      } else if (DYNAMIC_RU[key] != null) {
        el.textContent = DYNAMIC_RU[key];
      }
    });

    htmlEl.lang = lang;
    if (langButton) {
      langButton.textContent = lang === 'en' ? 'RU' : 'EN';
      langButton.setAttribute('aria-label', lang === 'en' ? 'Переключить на русский' : 'Switch to English');
    }
    if (document.title) {
      document.title = lang === 'en'
        ? 'Zikyry — UI/UX designer of Roblox interfaces'
        : 'Zikyry — UI/UX-дизайнер интерфейсов для Roblox';
    }

    try { localStorage.setItem('zikyry-lang', lang); } catch (e) {}
    window.__zikyryLang = lang;
    document.dispatchEvent(new CustomEvent('zikyry:lang', { detail: lang }));
  }

  let currentLang = htmlEl.lang === 'en' ? 'en' : 'ru';
  applyLanguage(currentLang);

  if (langButton) {
    langButton.addEventListener('click', () => {
      currentLang = currentLang === 'en' ? 'ru' : 'en';
      applyLanguage(currentLang);
    });
  }

  const tr = (key, lang) => {
    const en = TRANSLATIONS.en;
    if (lang === 'en' && en[key]) return en[key];
    if (RU_TEXTS[key]) return RU_TEXTS[key];
    if (DYNAMIC_RU[key]) return DYNAMIC_RU[key];
    if (en[key]) return en[key];
    // никогда не показываем пользователю «сырой» ключ перевода
    console.warn('[i18n] нет текста для ключа:', key);
    return '';
  };

  /* =======================================================
     3. ГАЛЕРЕЯ
     ======================================================= */

  const grid = $('#workGrid');
  const filtersEl = $('#workFilters');
  const workSection = $('#work');

  function prettifyName(filename) {
    const base = filename
      .replace(/\.[^.]+$/, '')
      .replace(/^\d+[-_\s]*/, '')
      .replace(/[-_]+/g, ' ')
      .trim();
    if (!base) return filename;
    return base.charAt(0).toUpperCase() + base.slice(1);
  }

  const KIND_LABELS = {
    ui: { ru: 'Интерфейсы', en: 'UI' },
    concept: { ru: 'Концепты', en: 'Concept' }
  };

  function parseName(filename) {
    const base = filename.replace(/\.[^.]+$/, '');
    const [nameWithKind, caption] = base.split('--');

    let kind = '';
    const m = nameWithKind.match(/^(ui|concept)-(.+)$/i);
    const name = m ? m[2] : nameWithKind;
    if (m) kind = m[1].toLowerCase();

    return {
      title: caption ? caption.trim() : prettifyName(name + '.x'),
      file: filename,
      kind
    };
  }

  function rawUrl(file) {
    return `https://raw.githubusercontent.com/${GALLERY.owner}/${GALLERY.repo}/${GALLERY.branch}/${GALLERY.folder}/${encodeURIComponent(file)}`;
  }

  // Относительный путь: работает всегда — и локально, и на GitHub Pages
  function localUrl(file) {
    return `${GALLERY.folder}/${encodeURIComponent(file)}`;
  }

  function sortByName(a, b) {
    return a.file.localeCompare(b.file, 'ru', { numeric: true, sensitivity: 'base' });
  }

  async function fetchFromGitHub() {
    const url = `${GALLERY.apiBase}/repos/${GALLERY.owner}/${GALLERY.repo}/contents/${GALLERY.folder}?ref=${GALLERY.branch}`;
    const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error('GitHub API: ' + res.status);
    const items = await res.json();
    if (!Array.isArray(items)) throw new Error('Unexpected GitHub response');
    return items
      .filter((item) => item.type === 'file' && GALLERY.extensions.test(item.name))
      .map((item) => ({ ...parseName(item.name), url: item.download_url || rawUrl(item.name) }))
      .sort(sortByName);
  }

  // Список файлов прямо из папки (не в каждой среде доступен) — просто 404, если нет
  async function fetchDirectory() {
    const res = await fetch(`${GALLERY.folder}/`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Directory listing: ' + res.status);
    const html = await res.text();
    const files = new Set();
    // ссылки в листинге могут быть и относительными ("file.jpg"), и абсолютными ("/gallery/file.jpg")
    const re = /href="([^"]+\.(?:jpe?g|png|webp|avif|gif))(?:\?[^"]*)?"/gi;
    let m;
    while ((m = re.exec(html))) {
      const full = m[1].split('?')[0];
      const name = decodeURIComponent(full.split('/').pop());
      if (GALLERY.extensions.test(name)) files.add(name);
    }
    if (!files.size) throw new Error('Directory listing: empty');
    return Array.from(files)
      .map((name) => ({ ...parseName(name), url: localUrl(name) }))
      .sort(sortByName);
  }

  async function fetchManifest() {
    const res = await fetch(`${GALLERY.folder}/gallery.json`, { cache: 'no-cache' });
    if (!res.ok) throw new Error('Manifest: ' + res.status);
    const files = await res.json();
    return files
      .filter((name) => typeof name === 'string' && GALLERY.extensions.test(name))
      .map((name) => ({ ...parseName(name), url: localUrl(name) }))
      .sort(sortByName);
  }

  function renderSkeletons(count = 6) {
    if (!grid) return;
    grid.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const div = document.createElement('div');
      div.className = 'work-skeleton';
      grid.appendChild(div);
    }
  }

  function renderEmpty(message) {
    if (!grid) return;
    grid.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'gallery-empty';
    p.textContent = message;
    grid.appendChild(p);
  }

  let galleryItems = [];
  let lightboxIndex = 0;
  let activeFilter = 'all';

  // Живые цифры в блоке «Обо мне»: считаются по факту, без выдуманных значений
  function updateStats() {
    const works = $('#statWorks');
    const projects = $('#statProjects');
    if (works) works.textContent = String(galleryItems.length);
    if (projects) {
      const concepts = galleryItems.filter((i) => i.kind === 'concept').length;
      projects.textContent = String(concepts);
    }
  }

  function kindLabel(kind, lang) {
    const entry = KIND_LABELS[kind];
    if (!entry) return '';
    return lang === 'en' ? entry.en : entry.ru;
  }

  function applyFilter(filter) {
    activeFilter = filter;
    if (filtersEl) {
      $$('.filter', filtersEl).forEach((btn) => {
        const on = btn.dataset.filter === filter;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', String(on));
      });
    }
    if (!grid) return;
    $$('.work-card', grid).forEach((card) => {
      const kind = card.dataset.kind || '';
      const show = filter === 'all' || kind === filter;
      card.classList.toggle('is-hidden', !show);
    });
  }

  const canTilt = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Мягкий 3D-наклон карточки в сторону курсора
  function attachTilt(el) {
    if (!canTilt || reducedMotionGlobal) return;
    let raf = 0;
    const max = 7;

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--tiltX', (px * max).toFixed(2) + 'deg');
        el.style.setProperty('--tiltY', (-py * max).toFixed(2) + 'deg');
      });
    };

    const onLeave = () => {
      cancelAnimationFrame(raf);
      el.style.setProperty('--tiltX', '0deg');
      el.style.setProperty('--tiltY', '0deg');
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
  }

  function renderGallery(items) {
    if (!grid) return;
    galleryItems = items;
    grid.innerHTML = '';

    updateStats();

    if (!items.length) {
      renderEmpty(tr('gallery.empty'));
      hideFilters();
      return;
    }

    const kinds = new Set(items.map((i) => i.kind).filter(Boolean));
    if (kinds.size < 2) hideFilters();

    const lang = window.__zikyryLang || 'ru';

    items.forEach((item, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'work-card';
      card.dataset.kind = item.kind || '';
      card.dataset.index = String(index);
      card.setAttribute('aria-label', item.title);

      const img = document.createElement('img');
      img.src = item.url;
      img.alt = item.title;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });

      const caption = document.createElement('span');
      caption.className = 'work-caption';

      const name = document.createElement('span');
      name.className = 'work-name';
      name.textContent = item.title;

      caption.appendChild(name);

      if (item.kind) {
        const tag = document.createElement('span');
        tag.className = 'work-tag';
        tag.dataset.kind = item.kind;
        tag.textContent = kindLabel(item.kind, lang);
        caption.appendChild(tag);
      }

      card.append(img, caption);
      card.addEventListener('click', () => openLightbox(card.dataset.index | 0, card));
      card.addEventListener('error', () => card.remove(), { once: true });
      if (typeof attachTilt === 'function') attachTilt(card);
      grid.appendChild(card);
    });

    if (activeFilter !== 'all') applyFilter(activeFilter);
  }

  function hideFilters() {
    if (filtersEl) filtersEl.hidden = true;
  }

  async function initGallery() {
    if (!grid) return;
    if (GALLERY.mode === 'off') {
      if (workSection) workSection.hidden = true;
      return;
    }

    renderSkeletons(6);

    if (filtersEl) {
      filtersEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.filter');
        if (btn) applyFilter(btn.dataset.filter);
      });
    }

    // Порядок источников:
    // 1) gallery/gallery.json — обычный файл, работает всегда и везде
    // 2) листинг папки gallery/ — если сервер его отдаёт
    // 3) GitHub API — актуальный список из репозитория (запасной вариант)
    const loaders = [
      ['manifest', fetchManifest],
      ['directory', fetchDirectory],
      ['github', fetchFromGitHub]
    ];

    if (GALLERY.mode === 'manifest') {
      loaders.splice(2, 1);
    }

    let shown = false;
    for (const [name, loader] of loaders) {
      try {
        const items = await loader();
        if (!items.length) continue;
        renderGallery(items);
        shown = true;
        break;
      } catch (err) {
        console.info(`[gallery] источник "${name}" недоступен:`, err.message);
      }
    }

    if (!shown) {
      galleryItems = [];
      updateStats();
      renderEmpty(tr('gallery.error'));
      hideFilters();
    }
  }

  /* =======================================================
     4. ЛАЙТБОКС
     ======================================================= */

  const lightbox = $('#lightbox');
  const lbImage = $('#lbImage');
  const lbCaption = $('#lbCaption');
  const lbCounter = $('#lbCounter');
  const lbClose = $('#lbClose');
  const lbPrev = $('#lbPrev');
  const lbNext = $('#lbNext');
  let lastFocused = null;

  // только видимые (с учётом фильтра) работы — листаем по ним
  function visibleItems() {
    const visible = $$('.work-card', grid || document).filter(
      (c) => !c.classList.contains('is-hidden')
    );
    const indices = visible.map((c) => Number(c.dataset.index));
    return indices.map((i) => galleryItems[i]).filter(Boolean);
  }

  function showSlide(position) {
    const items = visibleItems();
    if (!items.length) return;
    const list = items;
    lightboxIndex = (position + list.length) % list.length;
    const item = list[lightboxIndex];
    lbImage.src = item.url;
    lbImage.alt = item.title;
    lbCaption.textContent = item.title;
    lbCounter.textContent = `${String(lightboxIndex + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`;
  }

  function openLightbox(position, sourceEl) {
    if (!lightbox) return;
    lastFocused = sourceEl || document.activeElement;
    lightboxIndex = position;
    if (lightboxIndex > 0) lightboxIndex = position;
    showSlide(position);
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add('is-open'));
    document.body.classList.add('is-locked');
    lbClose && lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(() => { lightbox.hidden = true; }, 280);
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  if (lightbox) {
    lbClose && lbClose.addEventListener('click', closeLightbox);
    lbPrev && lbPrev.addEventListener('click', () => showSlide(lightboxIndex - 1));
    lbNext && lbNext.addEventListener('click', () => showSlide(lightboxIndex + 1));
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showSlide(lightboxIndex - 1);
      if (e.key === 'ArrowRight') showSlide(lightboxIndex + 1);
    });
  }

  // Обновляем подписи при смене языка
  document.addEventListener('zikyry:lang', () => {
    if (lbClose) lbClose.setAttribute('aria-label', tr('lb.close', window.__zikyryLang));
    if (lbPrev) lbPrev.setAttribute('aria-label', tr('lb.prev', window.__zikyryLang));
    if (lbNext) lbNext.setAttribute('aria-label', tr('lb.next', window.__zikyryLang));
    if (grid && !galleryItems.length) {
      const empty = $('.gallery-empty', grid);
      if (empty) empty.textContent = tr('gallery.error', window.__zikyryLang);
    }
    if (grid) {
      $$('.work-tag', grid).forEach((tag) => {
        tag.textContent = kindLabel(tag.dataset.kind, window.__zikyryLang);
      });
    }
  });

  /* =======================================================
     4.5 КОПИРОВАНИЕ DISCORD
     ======================================================= */

  const discordBtn = $('#discordCopy');
  if (discordBtn) {
    const hint = $('.copy-hint', discordBtn);
    discordBtn.addEventListener('click', async () => {
      const value = discordBtn.dataset.copy || '';
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
        } else {
          const ta = document.createElement('textarea');
          ta.value = value;
          ta.setAttribute('readonly', '');
          ta.style.cssText = 'position:fixed;top:-999px;opacity:0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        if (hint) {
          const original = hint.textContent;
          hint.textContent = window.__zikyryLang === 'en' ? 'copied!' : 'скопировано!';
          discordBtn.classList.add('is-copied');
          setTimeout(() => {
            hint.textContent = original;
            discordBtn.classList.remove('is-copied');
          }, 1800);
        }
      } catch (e) {
        console.warn('[discord copy]', e);
      }
    });
  }

  /* =======================================================
     5. ШАПКА, МОБИЛЬНОЕ МЕНЮ, ПОЯВЛЕНИЕ ПРИ СКРОЛЛЕ
     ======================================================= */

  const header = $('#siteHeader');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const menuToggle = $('#menuToggle');
  const mobileMenu = $('#mobileMenu');
  let menuOpen = false;

  function setMenu(open) {
    menuOpen = open;
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-hidden', String(!open));
    mobileMenu.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => setMenu(!menuOpen));
    $$('a', mobileMenu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOpen) setMenu(false);
    });
  }

  if ('IntersectionObserver' in window && !reducedMotionGlobal) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    $$('.reveal').forEach((el) => observer.observe(el));
  } else {
    $$('.reveal').forEach((el) => el.classList.add('is-visible'));
  }

  /* =======================================================
     6. СТАРТ
     ======================================================= */

  initGallery();
})();
