/* ============================================================
   ПРИМЕНЕНИЕ НАСТРОЕК
   ------------------------------------------------------------
   Читает window.SITE_CONFIG из site-config.js и подставляет
   значения в разметку. Этот файл трогать не нужно.

   Если site-config.js не подключён или в нём опечатка,
   сайт остаётся на значениях из index.html — как раньше.
   ============================================================ */
(function () {
  'use strict';

  var cfg = window.SITE_CONFIG;
  if (!cfg) return;

  function pick(value, lang) {
    if (value == null) return null;
    if (typeof value === 'string') return value;
    return value[lang] != null ? value[lang] : (value.ru != null ? value.ru : null);
  }

  // убираем @ и пробелы, чтобы ссылка собралась из любого написания
  function bare(value) {
    return String(value == null ? '' : value).replace(/^@/, '').replace(/\s+/g, '');
  }

  /* ---------- Контакты ---------- */
  function buildContacts() {
    var links = cfg.links || {};
    var list = document.querySelector('.contact-list');
    if (!list) return;

    var rows = [];
    var tg = bare(links.telegram);
    var mail = String(links.email == null ? '' : links.email).trim();
    var discord = bare(links.discord);
    var gh = bare(links.github);

    if (gh) {
      rows.push({
        label: 'GitHub',
        href: 'https://github.com/' + gh,
        value: '@' + gh,
        hint: 'c_open'
      });
    }
    if (tg) {
      rows.push({
        label: 'Telegram',
        href: 'https://t.me/' + tg,
        value: '@' + tg,
        hint: 'c_write'
      });
    }
    if (discord) {
      rows.push({
        label: 'Discord',
        copy: discord,
        value: discord,
        hint: 'copy_hint',
        hintId: 'discordHint'
      });
    }
    if (mail) {
      rows.push({
        label: 'Email',
        href: 'mailto:' + mail,
        value: mail,
        hint: 'c_write'
      });
    }

    list.innerHTML = '';
    rows.forEach(function (row) {
      var li = document.createElement('li');
      var el;
      if (row.copy != null) {
        el = document.createElement('button');
        el.type = 'button';
        el.id = 'discord';
        el.setAttribute('data-copy', row.copy);
      } else {
        el = document.createElement('a');
        el.href = row.href;
        if (row.href.indexOf('mailto:') !== 0) {
          el.target = '_blank';
          el.rel = 'noopener';
        }
      }
      el.className = 'contact-row';

      var label = document.createElement('span');
      label.className = 'c-label';
      label.textContent = row.label;

      var value = document.createElement('span');
      value.className = 'c-value';
      value.textContent = row.value;

      var hint = document.createElement('span');
      hint.className = 'c-hint';
      hint.setAttribute('data-i18n', row.hint);
      if (row.hintId) {
        hint.id = row.hintId;
        hint.setAttribute('aria-live', 'polite');
      }

      el.appendChild(label);
      el.appendChild(value);
      el.appendChild(hint);
      li.appendChild(el);
      list.appendChild(li);
    });

    // кнопка «написать в Telegram» ведёт туда же, куда строка Telegram.
    // нет Telegram — ведём на почту; нет и её — кнопку убираем совсем,
    // чтобы не оставлять ссылку в никуда
    var cta = document.querySelector('.contact-cta .btn');
    if (cta) {
      if (tg) {
        cta.href = 'https://t.me/' + tg;
        cta.target = '_blank';
      } else if (mail) {
        cta.href = 'mailto:' + mail;
      } else {
        cta.remove();
      }
    }

    // тексты подсказок подставит основной скрипт через data-i18n
  }

  /* ---------- Имя ---------- */
  function buildName() {
    var name = cfg.name;
    var upper = cfg.nameUpper || (name ? String(name).toUpperCase() : null);

    if (name) {
      var logo = document.querySelector('.header .logo');
      if (logo) logo.textContent = name;
      var year = document.getElementById('year');
      if (year && year.parentNode) {
        // «© 2026 Zikyry» — меняем только хвост с именем
        var holder = year.parentNode;
        if (holder.childNodes.length) {
          for (var i = 0; i < holder.childNodes.length; i++) {
            var node = holder.childNodes[i];
            if (node.nodeType === 3 && node.nodeValue.indexOf('Zikyry') !== -1) {
              node.nodeValue = node.nodeValue.replace('Zikyry', name);
            }
          }
        }
      }
    }
    if (upper) {
      var h1 = document.querySelector('.hero h1');
      if (h1) h1.textContent = upper;
    }
  }

  /* ---------- Тексты, которые зависят от языка ---------- */
  function buildTexts() {
    var id = cfg.identity || {};
    var shared = window.I18N_SHARED || {};

    if (!shared.ru) shared.ru = {};
    if (!shared.en) shared.en = {};

    function put(key, value) {
      if (value == null) return;
      if (value.ru) shared.ru[key] = value.ru;
      if (value.en) shared.en[key] = value.en;
    }

    put('hero_role', id.role);
    put('hero_status', id.status);
    put('title', id.title);
    put('about_text', (cfg.about || {}).text);

    var st = cfg.stats || {};
    if (st.experience) put('stat1_l', st.experience);
    if (st.works) put('stat2_l', st.works);
    if (st.orders) put('stat3_l', st.orders);

    (cfg.cards || []).forEach(function (card, i) {
      if (!card) return;
      put('card' + (i + 1) + '_t', card.title);
      put('card' + (i + 1) + '_d', card.text);
    });

    window.I18N_SHARED = shared;

    // стек технологий — без перевода
    if (id.stack) {
      var stack = document.querySelector('.hero-stack');
      if (stack) stack.textContent = id.stack;
    }
  }

  /* ---------- Фоны ---------- */
  function buildBackgrounds() {
    var bg = cfg.backgrounds || {};
    if (bg.hero === false) document.documentElement.classList.add('no-hero-bg');
    if (bg.waves === false) document.documentElement.classList.add('no-waves');
  }

  /* ---------- Запуск ---------- */
  // порядок важен: тексты кладём до того, как main-скрипт применит язык
  buildBackgrounds();
  buildTexts();
  buildName();
  buildContacts();

  // Контакты строятся один раз, до основного скрипта: он навешивает
  // обработчик копирования на уже готовые строки. При смене языка
  // строки не пересобираются — подсказки обновляет основной скрипт.
})();
