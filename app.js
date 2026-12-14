const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const aircraft = all('article');
const nameOf = item => item.querySelector('h3').textContent;
const priceOf = item => item.querySelector('strong').textContent;
const dialog = $('dialog');
const details = $('#details');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

// The gallery is visible by default. Only animate when the photo enters view.
if (motion.matches && 'IntersectionObserver' in window && Element.prototype.animate) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const image = entry.target;
      observer.unobserve(image);
      const reveal = () => {
        if (!motion.matches) return;
        image.animate([
          { opacity: 0.12, transform: 'scale(1.055)' },
          { opacity: 1, transform: 'scale(1)' }
        ], { duration: 950, easing: 'cubic-bezier(.2,.6,.3,1)' });
      };
      if (image.complete) reveal();
      else image.addEventListener('load', reveal, {once: true});
    }
  }, {threshold: 0.06});
  all('.reveal img').forEach(image => observer.observe(image));
}

const slides = all('tbody [data-detail]').map(link => document.getElementById(link.dataset.detail));
let active = 0;
function advance(step) {
  active = (active + step + slides.length) % slides.length;
  const item = slides[active];
  const photo = $('#poster img');
  $('#poster source').srcset = `assets/${item.id}-mobile.webp`;
  photo.src = `assets/${item.id}-wide.webp`;
  photo.alt = item.querySelector('img').alt;
  $('h1').textContent = nameOf(item);
  $('#price').textContent = priceOf(item);
  $('#distance').textContent = `${item.dataset.range} nm`;
  $('#capacity').textContent = `${item.dataset.passengers} passengers`;
  $('#current').textContent = String(active + 1).padStart(2,'0');
  $('.track').style.setProperty('--progress', (active + 1) / slides.length);
  $('#view').href = '#' + item.id;
}
$('#prev').onclick = () => advance(-1);
$('#next').onclick = () => advance(1);
$('#view').onclick = event => { event.preventDefault(); profile(slides[active]); };
$('.hero').onkeydown = event => {
  if (event.key === 'ArrowRight') advance(1);
  if (event.key === 'ArrowLeft') advance(-1);
};
function menu(open) {
  $('#links').classList.toggle('open', open);
  $('#toggle').setAttribute('aria-expanded', open);
  $('#toggle use').setAttribute('href', open ? '#close' : '#menu');
}
$('#toggle').onclick = () => menu(!$('#links').classList.contains('open'));
document.addEventListener('click', event => { if (!event.target.closest('#toggle')) menu(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#links').classList.contains('open')) {
    menu(false);
    $('#toggle').focus();
  }
});
const filters = all('.filters button');
filters.forEach(button => button.onclick = () => {
  filters.forEach(other => other.setAttribute('aria-pressed', button === other));
  $('.fleet').classList.toggle('filtered', button !== filters[0]);
  for (const item of aircraft) item.hidden = button !== filters[0] && !nameOf(item).startsWith(button.textContent);
});

const saved = new Set();
try {
  const ids = JSON.parse(localStorage.getItem('airframe-saved') || '[]');
  aircraft.forEach(item => { if (ids.includes(item.id)) saved.add(item.id); });
} catch { /* Storage may be unavailable in private browsing. */ }
function refresh() {
  $('#count').hidden = !saved.size;
  $('#count').textContent = saved.size;
  for (const item of aircraft) {
    item.querySelector('.save').setAttribute('aria-pressed', saved.has(item.id));
  }
}
function toggleSave(item) {
  if (saved.has(item.id)) saved.delete(item.id);
  else saved.add(item.id);
  try { localStorage.setItem('airframe-saved', JSON.stringify([...saved])); } catch { /* Keep session state. */ }
  refresh();
}
refresh();
aircraft.forEach(item => item.querySelector('.save').onclick = () => toggleSave(item));
function openPanel(title) {
  $('#dialog-title').textContent = title;
  details.replaceChildren();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('#dismiss').focus();
}
function profile(item) {
  const name = nameOf(item);
  openPanel(name);
  const photo = item.querySelector('.photo').cloneNode(true);
  photo.querySelector('img').sizes = '560px';
  details.append(photo, $('#profile').content.cloneNode(true));
  for (const [label, value] of [['Reference price', priceOf(item)], ['Basis', item.dataset.basis], ['Range', item.dataset.range + ' nm'], ['Up to', item.dataset.passengers + ' passengers']]) {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    term.textContent = label;
    const description = document.createElement('dd');
    description.textContent = value;
    row.append(term, description);
    details.querySelector('dl').append(row);
  }
  $('.source').href = item.dataset.source;
  $('#draft').value = `I'm interested in the ${name}. Could you share current pricing, airframe hours, maintenance records and the next available viewing date?`;
}
all('[data-detail]').forEach(link => link.onclick = event => {
  event.preventDefault();
  profile(document.getElementById(link.dataset.detail));
});
function showSaved() {
  openPanel('Saved aircraft');
  if (!saved.size) details.textContent = 'Your list is empty. Select the heart on an aircraft to save it here.';
  for (const id of saved) {
    const item = document.getElementById(id);
    const row = document.createElement('div');
    row.className = 'saved-row';
    const view = document.createElement('button');
    const image = item.querySelector('img').cloneNode();
    image.alt = '';
    image.sizes = '120px';
    view.append(image, nameOf(item));
    view.onclick = () => profile(item);
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove ' + nameOf(item));
    remove.onclick = () => { toggleSave(item); showSaved(); };
    row.append(view, remove);
    details.append(row);
  }
}
$('#saved').onclick = showSaved;
$('#dismiss').onclick = () => dialog.close();
dialog.onclick = event => {
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
};
