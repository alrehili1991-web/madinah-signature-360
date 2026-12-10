'use strict';

const {items, docs} = window.catalog;
const byId = id => document.getElementById(id);
const controls = {search: byId('search'), category: byId('category')};
const dialog = byId('viewer');
const body = byId('viewer-body');
const heading = byId('viewer-title');
const number = new Intl.NumberFormat('ar-SA');
const archive = file => 'assets/archive/' + encodeURIComponent(file);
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

function photoLabel(photo, index) {
  return (photo.generated ? 'صورة توضيحية مولّدة' : 'صورة من الأرشيف') + ' ' + number.format(index + 1);
}

function photoViewer(photos, title, interactive = false) {
  const group = node('div', null, interactive ? 'photo-viewer card-media' : 'photo-viewer');
  const stage = node('div', null, 'photo-stage');
  const caption = node('p', null, 'photo-caption');
  const counter = node('span', null, 'photo-count');
  const link = node('a', null, 'photo-link');
  link.target = '_blank';
  link.rel = 'noopener';
  let selected = 0;

  function show(index) {
    selected = (index + photos.length) % photos.length;
    const photo = photos[selected];
    const label = photoLabel(photo, selected);
    const photoImage = image(photo.file, title + ' — ' + label);
    link.href = archive(photo.file);
    link.setAttribute('aria-label', label + '، فتح الصورة الأصلية');
    link.replaceChildren(photoImage);
    caption.textContent = label;
    counter.textContent = number.format(selected + 1) + ' / ' + number.format(photos.length);
  }

  stage.append(link);
  group.append(stage);
  const toolbar = node('div', null, 'photo-toolbar');
  if (photos.length > 1) {
    toolbar.append(button('→', () => show(selected - 1), 'photo-arrow'));
    toolbar.lastChild.setAttribute('aria-label', 'الصورة السابقة: ' + title);
  }
  toolbar.append(counter);
  counter.setAttribute('role', 'status');
  if (photos.length > 1) {
    toolbar.append(button('←', () => show(selected + 1), 'photo-arrow'));
    toolbar.lastChild.setAttribute('aria-label', 'الصورة التالية: ' + title);
  }
  group.append(toolbar);
  if (!interactive || photos.some(photo => photo.generated)) group.append(caption);
  show(0);
  return group;
}

function photosFor(item) {
  const originals = item.images.filter(photo => !photo.generated);
  const photos = originals.concat(item.images.filter(photo => photo.generated));
  if (!photos.length && item.preview) photos.push({file: item.preview});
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
  const content = [node('p', item.summary)];
  if (item.images.length) content.push(photoViewer(item.images, item.title));
  if (item.preview) content.push(image(item.preview, 'صفحة التوثيق الأصلية للمبادرة'));
  const doc = docs.find(record => record.id === item.source);
  if (doc) content.push(button('استعرض الوثيقة المرتبطة', () => openDocument(doc, item.page - 1), 'text-button'));
  openViewer(item.title, ...content);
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
