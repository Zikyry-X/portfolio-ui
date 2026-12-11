/* ============================================================
   НАСТРОЙКИ САЙТА
   ------------------------------------------------------------
   Единственный файл, который нужно править, чтобы поменять
   ссылки, имя, тексты о себе и цифры.

   Правило простое: слева до двоеточия — не трогать,
   справа в кавычках — ваши значения.

   После правки: сохранить файл, сделать commit и push.
   Сайт обновится через минуту-две.

   Мелочи, которые легко забыть:
   • строки в одинарных кавычках, апостроф внутри — 'don\'t'
   • запятые между строками обязательны
   • @ в username можно писать или не писать: @zikyry = zikyry
   • в Telegram только username, не вся ссылка: zikyry, не t.me/zikyry
   • пустое '' убирает строку из списка контактов
   • где есть ru: и en: — это два перевода, меняйте оба

   Если тут опечатка, сайт не падает: он остаётся на значениях
   из index.html, а правка просто не применится.
   ============================================================ */

window.SITE_CONFIG = {

  /* ---------- Имя ---------- */
  name: 'Zikyry',                 // в шапке и подвале
  nameUpper: 'ZIKYRY',            // большой заголовок в hero

  identity: {
    role: {
      ru: 'UI/UX-дизайнер интерфейсов для Roblox',
      en: 'UI/UX designer for Roblox'
    },
    stack: 'Figma · Roblox Studio · Lua',
    status: {
      ru: 'Открыт к первым проектам',
      en: 'Open to first projects'
    },
    // подзаголовок вкладки браузера
    title: {
      ru: 'Zikyry — UI/UX-дизайнер для Roblox',
      en: 'Zikyry — UI/UX designer for Roblox'
    }
  },

  /* ---------- Фоны ---------- *
   * false — выключить фон, true — оставить.
   * hero  — полосы за заголовком (Prism)
   * waves — волны от ленты навыков до конца страницы
   */
  backgrounds: {
    hero: true,
    waves: true
  },

  /* ---------- Ссылки и контакты ---------- *
   * Отредактируйте то, что стоит неверно.
   * Оставьте пустым ('') — строка просто исчезнет из списка.
   */
  links: {
    // Telegram: только username без @ и без ссылки
    telegram: 'нету',

    // Email: полный адрес. Письмо откроется в почтовой программе
    email: 'zikyry666@gmail.com',

    // Discord: username. По клику копируется в буфер обмена
    discord: 'ferrarik_12378',

    // GitHub: username без @
    github: 'Zikyry-X'
  },

  /* ---------- О себе ---------- */
  about: {
    text: {
      ru: 'Рисую интерфейсы для Roblox-игр в Figma и собираю их в Roblox Studio на Lua. Опыта меньше года, поэтому я не обещаю громких кейсов — только аккуратную работу, понятные сроки и честную обратную связь.',
      en: 'I design interfaces for Roblox games in Figma and build them in Roblox Studio with Lua. I have less than a year of experience, so I don\'t promise big cases — just careful work, clear timelines and honest feedback.'
    }
  },

  /* ---------- Цифры под «Обо мне» ---------- *
   * Вторая цифра (работы) считается автоматически по папке gallery/,
   * её трогать не нужно.
   */
  stats: {
    experience: {                 // первая цифра, стоит «< 1»
      ru: 'меньше года опыта',
      en: 'under a year of experience'
    },
    works: {                      // вторая цифра, подпись к счётчику из gallery/
      ru: 'работ в портфолио',
      en: 'works in the portfolio'
    },
    orders: {
      ru: 'заказов — стань первым',
      en: 'orders — be the first'
    }
  },

  /* ---------- Что я делаю (три карточки) ---------- */
  cards: [
    {
      title: { ru: 'Интерфейсы', en: 'Interfaces' },
      text: { ru: 'HUD, магазины и награды, инвентари', en: 'HUD, shops and rewards, inventories' }
    },
    {
      title: { ru: 'Вёрстка в игре', en: 'In-game layout' },
      text: { ru: 'Roblox Studio, Lua, адаптив под экран', en: 'Roblox Studio, Lua, screens of any size' }
    },
    {
      title: { ru: 'Мой темп', en: 'My pace' },
      text: { ru: 'Внимание к деталям, спокойный темп, правки без споров', en: 'Attention to detail, steady pace, revisions without friction' }
    }
  ]
};
