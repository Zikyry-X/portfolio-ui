#!/usr/bin/env node
/**
 * Автоматически собирает gallery/gallery.json из файлов в папке gallery/.
 * Запускается в GitHub Actions перед деплоем, поэтому новые картинки
 * попадают на сайт без ручного редактирования манифеста.
 *
 * Локально (по желанию): node scripts/build-gallery.mjs
 */
import { readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const galleryDir = join(here, '..', 'gallery');
const manifestPath = join(galleryDir, 'gallery.json');

const EXT = /\.(jpe?g|png|webp|avif|gif)$/i;

const files = (await readdir(galleryDir))
  .filter((name) => EXT.test(name))
  .sort((a, b) => a.localeCompare(b, 'ru', { numeric: true, sensitivity: 'base' }));

await writeFile(manifestPath, JSON.stringify(files, null, 2) + '\n', 'utf8');

console.log(`[gallery] gallery.json обновлён: ${files.length} файлов`);
files.forEach((f) => console.log('  · ' + f));
