'use strict';

const {items, docs} = window.catalog;
const byId = id => document.getElementById(id);
const controls = {search: byId('search'), category: byId('category')};
const dialog = byId('viewer');
const body = byId('viewer-body');
const heading = byId('viewer-title');
const number = new Intl.NumberFormat('ar-SA');
const refreshedPhoto = /^(?:doc8-photo-\d+|photo(?:1[1-7]|2[0-3]))\.webp$/;
const archive = file => 'assets/archive/' + encodeURIComponent(file) + (refreshedPhoto.test(file) ? '?v=1.2' : '');
const node = (tag, text, className) => {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
};
const button = (label, action, className) => {
  const element = node('button', label, className);
  element.type = 'button';
  element.addEventListener('click', action);
  return element;
};
const image = (file, alt = '') => {
  const element = node('img');
  element.src = archive(file);
  element.alt = alt;
  element.loading = 'lazy';
  return element;
};
const normalize = value => value.normalize('NFKC')
  .replace(/[\u064b-\u065f\u0670ـ]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[٠-٩۰-۹]/g, digit => '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(digit) % 10)
  .toLowerCase().trim();

function documentLink(file) {
  const link = node('a', 'تحميل الملف الأصلي · ' + file.split('.').pop().toUpperCase(), 'source-link');
  link.href = archive(file);
  link.download = '';
  return link;
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const activeGalleries = new Set();

function visibleInViewport(element) {
  const frame = element.getBoundingClientRect();
  return frame.bottom > 0 && frame.top < innerHeight && frame.height > 0;
}

setInterval(() => {
  if (document.hidden) return;
  for (const gallery of activeGalleries) {
    if (!gallery.element.isConnected) activeGalleries.delete(gallery);
    else gallery.tick();
  }
}, 1000);

function photoLabel(photo, index) {
  return (photo.generated ? 'صورة توضيحية مولّدة' : 'صورة من الأرشيف') + ' ' + number.format(index + 1);
}

function photoViewer(photos, title, card = false) {
  const group = node('div', null, card ? 'photo-viewer card-media' : 'photo-viewer');
  const stage = node('div', null, 'photo-stage');
  const caption = node('p', null, 'photo-caption');
  const counter = node('span', null, 'photo-count');
  const link = node('a', null, 'photo-link');
  const multiple = photos.length > 1;
  link.target = '_blank';
  link.rel = 'noopener';
  let selected = 0;
  let lastMotionPreference = reducedMotion.matches;
  let playing = !lastMotionPreference && multiple;
  let hovering = false;
  let startedAt = performance.now();

  function show(index) {
    selected = (index + photos.length) % photos.length;
    startedAt = performance.now();
    const photo = photos[selected];
    const label = photo.label || photoLabel(photo, selected);
    const nextImage = image(photo.file, title + ' — ' + label);
    nextImage.decoding = 'async';
    link.href = archive(photo.file);
    link.setAttribute('aria-label', label + '، فتح الصورة بالدقة المتاحة');
    link.replaceChildren(nextImage);
    caption.textContent = label;
    counter.textContent = number.format(selected + 1) + ' / ' + number.format(photos.length);
  }

  stage.append(link);
  group.append(stage);
  const bar = node('div', null, 'photo-toolbar');
  if (multiple) {
    const previous = button('→', () => show(selected - 1), 'photo-arrow');
    previous.setAttribute('aria-label', 'الصورة السابقة: ' + title);
    bar.append(previous);
  }
  bar.append(counter);
  if (multiple) {
    const next = button('←', () => show(selected + 1), 'photo-arrow');
    next.setAttribute('aria-label', 'الصورة التالية: ' + title);
    const playback = button('', () => {
      playing = !playing;
      startedAt = performance.now();
      showPlayback();
    }, 'photo-play');
    function showPlayback() {
      playback.textContent = playing ? 'إيقاف' : 'تشغيل';
      playback.setAttribute('aria-label', (playing ? 'إيقاف عرض صور ' : 'تشغيل عرض صور ') + title);
    }
    showPlayback();
    bar.append(next, playback);
    group.addEventListener('pointerenter', event => { hovering = event.pointerType === 'mouse'; });
    group.addEventListener('pointerleave', () => { hovering = false; });
    activeGalleries.add({
      element: group,
      tick() {
        if (reducedMotion.matches !== lastMotionPreference) {
          lastMotionPreference = reducedMotion.matches;
          if (lastMotionPreference) {
            playing = false;
            showPlayback();
          }
        }
        if (!playing || hovering || (card && dialog.open) || !visibleInViewport(stage) ||
          group.contains(document.activeElement)) {
          startedAt = performance.now();
          return;
        }
        if (performance.now() - startedAt >= (card ? 5200 : 4200)) show(selected + 1);
      }
    });
  }
  group.append(bar);
  if (!card || photos.some(photo => photo.generated || photo.label)) group.append(caption);
  show(0);
  return group;
}

function photosFor(item) {
  const originals = item.images.filter(photo => !photo.generated);
  const photos = originals.concat(item.images.filter(photo => photo.generated));
  if (!photos.length && item.preview) photos.push({file: item.preview});
  if (item.id === 2) return photos.map((photo, i) => ({...photo, label: i === 0 ? 'قبل التنظيف' : 'بعد التنظيف'}));
  return photos;
}

function renderShowcase() {
  const featured = [7, 9, 17].map(id => items.find(item => item.id === id));
  const showcase = node('section', null, 'showcase');
  showcase.setAttribute('aria-label', 'مختارات من المبادرات');
  const media = node('div', null, 'showcase-media');
  const copy = node('div', null, 'showcase-copy');
  const field = node('p', null, 'eyebrow');
  const title = node('h3');
  const summary = node('p');
  const dots = node('div', null, 'showcase-dots');
  let selected = 0;
  let playing = !reducedMotion.matches;
  let focused = false;
  let hovering = false;

  const more = button('عرض المبادرة ←', () => openInitiative(featured[selected]), 'action');
  const pause = button('إيقاف العرض التلقائي', () => {
    playing = !playing;
    pause.textContent = playing ? 'إيقاف العرض التلقائي' : 'تشغيل العرض التلقائي';
  }, 'showcase-pause');

  featured.forEach((item, index) => {
    const dot = button(number.format(index + 1), () => show(index), 'showcase-dot');
    dot.setAttribute('aria-label', item.title);
    dots.append(dot);
  });
  function show(index) {
    selected = index % featured.length;
    const item = featured[selected];
    const photo = image(photosFor(item)[0].file, item.title + ' — صورة من الأرشيف');
    photo.loading = 'eager';
    media.replaceChildren(photo);
    title.textContent = item.title;
    field.textContent = item.category;
    summary.textContent = item.summary;
    Array.from(dots.children).forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === selected)));
  }

  copy.append(field, title, summary, more, dots, pause);
  showcase.append(media, copy);
  showcase.addEventListener('pointerenter', () => { hovering = true; });
  showcase.addEventListener('pointerleave', () => { hovering = false; });
  showcase.addEventListener('focusin', () => { focused = true; });
  showcase.addEventListener('focusout', event => { focused = showcase.contains(event.relatedTarget); });
  reducedMotion.addEventListener('change', event => {
    if (event.matches) {
      playing = false;
      pause.textContent = 'تشغيل العرض التلقائي';
    }
  });
  if (!playing) pause.textContent = 'تشغيل العرض التلقائي';
  setInterval(() => {
    if (playing && !hovering && !focused && !dialog.open && !document.hidden) show(selected + 1);
  }, 6500);
  byId('showcase').append(showcase);
  show(0);
}

let opener;
function openViewer(title, ...content) {
  const opening = !dialog.open;
  if (opening) opener = document.activeElement;
  heading.textContent = title;
  body.replaceChildren(...content);
  if (opening) dialog.showModal();
  dialog.scrollTop = 0;
  heading.focus({preventScroll: true});
}

dialog.addEventListener('close', () => opener?.focus({preventScroll: true}));

function openDocument(doc, start = 0) {
  function renderPage(index) {
    const page = doc.pages[index];
    const prev = button('السابق', () => renderPage(index - 1));
    const next = button('التالي', () => renderPage(index + 1));
    prev.disabled = index === 0;
    next.disabled = index === doc.pages.length - 1;
    const counter = node('span', number.format(index + 1) + ' / ' + number.format(doc.pages.length));
    counter.setAttribute('role', 'status');
    const pager = node('div', null, 'pager');
    pager.append(prev, counter, next);
    const content = [documentLink(doc.file), pager];
    if (page.preview) content.push(image(page.preview, 'معاينة الصفحة ' + number.format(index + 1)));
    if (page.text.trim()) content.push(node('p', page.text.trim(), 'page-text'));
    if (page.photos.length) content.push(photoViewer(page.photos.map(file => ({file})), doc.title));
    if (!page.preview && !page.text.trim() && !page.photos.length) content.push(node('p', 'يمكن عرض هذه الصفحة في الملف الأصلي.'));
    openViewer(doc.title, ...content);
  }
  renderPage(start);
}

function openInitiative(item) {
  const intro = node('div', null, 'initiative-intro');
  intro.append(node('p', item.category, 'eyebrow'), node('p', item.summary));
  const photos = photosFor(item);
  const doc = docs.find(record => record.id === item.source);
  const media = photos.length ? photoViewer(photos, item.title) : null;
  const evidence = node('div', null, 'initiative-evidence');
  if (item.preview) evidence.append(image(item.preview, 'صفحة التوثيق الأصلية للمبادرة'));
  if (doc) evidence.append(button('افتح الوثيقة المرتبطة ←', () => openDocument(doc, item.page - 1), 'text-button'));
  if (!evidence.childElementCount) {
    openViewer(item.title, ...(media ? [intro, media] : [intro]));
    return;
  }
  if (!media || !item.images.length) {
    openViewer(item.title, intro, evidence);
    return;
  }

  const bar = node('div', null, 'initiative-views');
  const panel = node('div', null, 'initiative-panel');
  const photoButton = button('الصور', () => showPanel(false), 'view-switch');
  const documentButton = button('التوثيق', () => showPanel(true), 'view-switch');
  function showPanel(showEvidence) {
    photoButton.setAttribute('aria-pressed', String(!showEvidence));
    documentButton.setAttribute('aria-pressed', String(showEvidence));
    media.hidden = showEvidence;
    evidence.hidden = !showEvidence;
  }
  bar.append(photoButton, documentButton);
  panel.append(media, evidence);
  showPanel(false);
  openViewer(item.title, intro, bar, panel);
}

function renderCards() {
  const terms = normalize(controls.search.value).split(/\s+/);
  const category = controls.category.value;
  const visible = items.filter(item =>
    (!category || category === item.category) &&
    terms.every(term => normalize([item.category, item.title, item.summary].join(' ')).includes(term))
  );
  byId('count').textContent = number.format(visible.length) + ' من ' + number.format(items.length) + ' سجلاً';
  const groups = new Map();
  for (const item of visible) {
    if (!groups.has(item.category)) groups.set(item.category, []);
    groups.get(item.category).push(item);
  }
  const sections = [...groups].map(([name, records]) => {
    const section = node('section', null, 'initiative-group');
    const grid = node('div', null, 'initiative-grid');
    section.append(node('h3', name, 'group-title'), grid);
    records.forEach(item => {
      const card = node('article', null, 'card');
      const photos = photosFor(item);
      const copy = node('div', null, 'card-copy');
      copy.append(node('h4', item.title), node('p', item.summary));
      const details = button('عرض التفاصيل ←', () => openInitiative(item), 'text-button');
      details.setAttribute('aria-label', 'عرض التفاصيل: ' + item.title);
      copy.append(details);
      card.append(photos.length ? photoViewer(photos, item.title, true) : node('div', item.category, 'card-fallback'), copy);
      grid.append(card);
    });
    return section;
  });
  byId('cards').replaceChildren(...(sections.length ? sections : [node('p', 'لا توجد مبادرات تطابق البحث.', 'empty')]));

}

for (const category of new Set(items.map(item => item.category))) {
  controls.category.add(new Option(category, category));
}
controls.category.addEventListener('change', renderCards);
controls.search.addEventListener('input', renderCards);
renderShowcase();
renderCards();
for (const doc of docs) {
  const link = button(doc.title, () => openDocument(doc), 'document');
  link.append(node('small', number.format(doc.pages.length) + ' صفحة · ' + doc.file.split('.').pop().toUpperCase()));
  byId('documents').append(link);
}
byId('readiness-doc').addEventListener('click', () => openDocument(docs.find(doc => doc.id === 'doc31')));
