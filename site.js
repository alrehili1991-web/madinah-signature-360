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

function gallery(photos, title) {
  const group = node('div', null, 'gallery');
  photos.forEach(({file, generated}, index) => {
    const figure = node('figure');
    const label = (generated ? 'صورة توضيحية مولّدة' : 'صورة من الأرشيف') + ' ' + number.format(index + 1);
    const link = node('a');
    link.href = archive(file);
    link.target = '_blank';
    link.rel = 'noopener';
    link.setAttribute('aria-label', label + ' — عرض بالحجم الكامل في تبويب جديد');
    link.append(image(file, title + ' — ' + label));
    figure.append(link, node('figcaption', label));
    group.append(figure);
  });
  return group;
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
    if (page.photos.length) content.push(gallery(page.photos.map(file => ({file})), doc.title));
    if (!page.preview && !page.text.trim() && !page.photos.length) content.push(node('p', 'يمكن عرض هذه الصفحة في الملف الأصلي.'));
    openViewer(doc.title, ...content);
  }
  renderPage(start);
}

function openInitiative(item) {
  const content = [node('p', item.summary)];
  if (item.preview) content.push(image(item.preview, 'صفحة التوثيق الأصلية للمبادرة'));
  if (item.images.length) content.push(gallery(item.images, item.title));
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
  byId('cards').replaceChildren(...(visible.length ? visible.map(item => {
    const card = node('article', null, 'card');
    const cover = item.cover || item.preview || item.images.find(photo => !photo.generated)?.file;
    const copy = node('div', null, 'card-copy');
    copy.append(node('p', item.category, 'eyebrow'), node('h3', item.title), node('p', item.summary));
    const details = button('عرض التفاصيل ←', () => openInitiative(item), 'text-button');
    details.setAttribute('aria-label', 'عرض التفاصيل: ' + item.title);
    copy.append(details);
    card.append(cover ? image(cover) : node('div', item.category, 'card-fallback'), copy);
    return card;
  }) : [node('p', 'لا توجد مبادرات تطابق البحث.', 'empty')]));
}

for (const category of new Set(items.map(item => item.category))) {
  controls.category.add(new Option(category, category));
}
controls.category.addEventListener('change', renderCards);
controls.search.addEventListener('input', renderCards);
renderCards();
for (const doc of docs) {
  const link = button(doc.title, () => openDocument(doc), 'document');
  link.append(node('small', number.format(doc.pages.length) + ' صفحة · ' + doc.file.split('.').pop().toUpperCase()));
  byId('documents').append(link);
}
byId('readiness-doc').addEventListener('click', () => openDocument(docs.find(doc => doc.id === 'doc31')));
