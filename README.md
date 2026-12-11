# Zikyry — Portfolio UI

Тёмный минималистичный сайт-портфолио на чистом HTML, CSS и JavaScript.
Никакой сборки — GitHub Pages отдаёт файлы как есть.

🔗 Сайт: **https://zikyry-x.github.io/portfolio-ui/**

## Что внутри

- Hero с крупной типографикой, аватаром и мягким свечением
- «Обо мне», факты и живые счётчики (считаются по факту, без выдуманных цифр)
- «Как я работаю» — бриф → референсы → работа → файл
- Проекты (3 карточки)
- **Галерея с автоподгрузкой** — берёт все картинки из папки `gallery/`
- Карточки галереи с лёгким 3D-наклоном за курсором
- Лайтбокс: клавиши ← → Esc, кнопки на мобильных
- Discord-ник с копированием по клику
- Переключатель **RU / EN** (выбор запоминается)
- Анимации появления, поддержка `prefers-reduced-motion`
- Мобильное меню и адаптив

## Как добавить работу в галерею

1. Положи картинку в папку `gallery/` (`.jpg`, `.png`, `.webp`, `.avif`, `.gif`).
2. Закоммить и запушь в `main`.
3. Готово — сайт сам подтянет файл из репозитория через GitHub API.

Название файла превращается в подпись:

| Файл | Подпись |
| --- | --- |
| `04-moon-posters.webp` | Moon posters |
| `05-shop-ui.jpg` | Shop ui |
| `06-hero--Промо-экран.jpg` | Промо-экран |

Хочешь ручной порядок и подписи — переключи `mode` в `assets/js/main.js` на `'manifest'` и перечисли файлы в `gallery/gallery.json`.

## Контакты

Ссылки на Telegram, почту и GitHub находятся в самом низу `index.html`, в секции `#contact`.
Сейчас стоят заглушки `@zikyry` и `zikyry.design@gmail.com` — замени на свои.

## Деплой

Автоматически: при пуше в `main` срабатывает `.github/workflows/deploy.yml` и публикует сайт на GitHub Pages.

Вручную (если отключишь Actions):

```bash
git push origin main
# затем: Settings → Pages → Deploy from a branch → main / (root)
```

## Локальный запуск

```bash
python3 -m http.server 8000
# открыть http://localhost:8000
```

## Структура

```
index.html                 разметка и тексты
assets/css/style.css       все стили
assets/js/main.js          галерея, язык, лайтбокс, анимации
assets/favicon.svg         иконка
gallery/                   твои работы (подтягиваются на сайт)
gallery/gallery.json       список файлов для режима manifest
.github/workflows/         автодеплой на Pages
```
