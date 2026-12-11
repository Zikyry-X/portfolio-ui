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
    // 'off' — скрыть секцию галереи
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
      'nav.gallery': 'Gallery',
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

      'work.label': 'Selected work',
      'work.title1': 'Projects',
      'work.title2': "I'm proud of",
      'work.p1': 'Website and identity for a Roblox game development team. A single visual language, landing page and a UI system for future projects.',
      'work.p1t1': 'Branding',
      'work.p1t2': 'Web',
      'work.p2': 'A component library for game interfaces: buttons, modals, inventory, shop. Dark theme and mobile-ready layouts.',
      'work.p3': 'This very site: a minimalist dark portfolio template built with plain HTML, CSS and JavaScript — with an auto-updating gallery and RU/EN toggle.',
      'work.view': 'View project',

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
    const dict = lang === 'en' ? TRANSLATIONS.en : null;
    return (dict && dict[key]) || RU_TEXTS[key] || key;
  };

  /* =======================================================
     3. ГАЛЕРЕЯ
     ======================================================= */

  const grid = $('#galleryGrid');
  const gallerySection = $('#gallery');

  function prettifyName(filename) {
    const base = filename
      .replace(/\.[^.]+$/, '')
      .replace(/^\d+[-_\s]*/, '')
      .replace(/[-_]+/g, ' ')
      .trim();
    if (!base) return filename;
    return base.charAt(0).toUpperCase() + base.slice(1);
  }

  function parseName(filename) {
    const [name, caption] = filename.replace(/\.[^.]+$/, '').split('--');
    return {
      title: caption ? caption.trim() : prettifyName(name + '.x'),
      file: filename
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
      div.className = 'gallery-skeleton';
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

  // Живые цифры в блоке «Обо мне»: считаются по факту, без выдуманных значений
  function updateStats() {
    const works = $('#statWorks');
    const projects = $('#statProjects');
    if (works) works.textContent = String(galleryItems.length);
    if (projects) {
      const count = document.querySelectorAll('.project').length;
      projects.textContent = String(count);
    }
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
      return;
    }

    items.forEach((item, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'gallery-item';
      card.setAttribute('aria-label', item.title);
      card.dataset.index = String(index);

      const img = document.createElement('img');
      img.src = item.url;
      img.alt = item.title;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
      img.addEventListener('error', () => card.remove(), { once: true });

      card.appendChild(img);
      card.addEventListener('click', () => openLightbox(index));
      attachTilt(card);
      grid.appendChild(card);
    });
  }

  async function initGallery() {
    if (!grid) return;
    if (GALLERY.mode === 'off') {
      if (gallerySection) gallerySection.hidden = true;
      return;
    }

    renderSkeletons(6);

    try {
      let items = [];
      if (GALLERY.mode === 'manifest') {
        items = imageList.length
          ? imageList.map((name) => ({ ...parseName(name), url: localUrl(name) })).sort(sortByName)
          : await fetchManifest();
      } else {
        items = await fetchFromGitHub();
      }
      renderGallery(items);
    } catch (err) {
      // Локальный предпросмотр: если папку не видно через API, показываем
      // известные файлы по прямым ссылкам
      console.warn('[gallery]', err);
      if (GALLERY.mode === 'auto') {
        try {
          const items = await fetchManifest();
          renderGallery(items);
          return;
        } catch (e) {}
      }
      galleryItems = [];
      updateStats();
      renderEmpty(tr('gallery.error'));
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

  function showSlide(index) {
    if (!galleryItems.length) return;
    lightboxIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[lightboxIndex];
    lbImage.src = item.url;
    lbImage.alt = item.title;
    lbCaption.textContent = item.title;
    lbCounter.textContent = `${String(lightboxIndex + 1).padStart(2, '0')} / ${String(galleryItems.length).padStart(2, '0')}`;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocused = document.activeElement;
    showSlide(index);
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
