const hub = document.querySelector('.charge-hub');
const fields = hub.querySelector('#tool-form').elements;
const sites = [...hub.querySelectorAll('[data-site]')];
const chargers = [...hub.querySelectorAll('button[data-charger]')];
const selector = hub.querySelector('[data-model-select]');
const model = hub.querySelector('model-viewer');
const fallback = hub.querySelector('[data-fallback]');
const path = model.getAttribute('src').split('/catalog/')[0] + '/catalog/';
const tabs = [...hub.querySelectorAll('.charge-nav a')];
const sections = tabs.map(link => hub.querySelector(link.hash));

function trackSection() {
  const edge = hub.querySelector('.charge-nav').offsetHeight + 130;
  const index = sections.reduce((last, el, i) => el.getBoundingClientRect().top <= edge ? i : last, 0);
  tabs.forEach((tab, i) => {
    if (i === index) tab.setAttribute('aria-current', 'location');
    else tab.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', trackSection, {passive: true});
window.addEventListener('resize', trackSection);
trackSection();

function updateField(field, value) {
  if (field.value === value) return;
  field.value = value;
  field.dispatchEvent(new Event('input', {bubbles:true}));
  field.dispatchEvent(new Event('change', {bubbles:true}));
}

function syncSites() {
  for (const card of sites) card.setAttribute('aria-pressed', String(card.dataset.site === fields.site.value));
}
for (const card of sites) card.addEventListener('click', () => updateField(fields.site, card.dataset.site));
fields.site.addEventListener('change', syncSites);
syncSites();

function viewerError() {
  model.hidden = true;
  fallback.hidden = false;
  hub.querySelector('[data-viewer-error]').hidden = false;
  hub.querySelector('[data-viewer-hint]').hidden = true;
}
model.addEventListener('load', () => {
  fallback.hidden = true;
  hub.querySelector('[data-viewer-error]').hidden = true;
  hub.querySelector('[data-viewer-hint]').hidden = false;
});
model.addEventListener('error', viewerError);
function loadViewer() {
  import('./vendor/model-viewer-4.4.0.min.js').catch(viewerError);
}
if (window.IntersectionObserver) {
  const observer = new window.IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    loadViewer();
  }, {rootMargin:'350px'});
  observer.observe(model.parentNode);
} else loadViewer();

function syncProduct() {
  const slug = fields.product.value;
  const selected = chargers.find(card => card.dataset.charger === slug);
  if (!selected) return;
  selector.value = slug;
  for (const card of chargers) card.setAttribute('aria-pressed', String(card === selected));
  for (const description of hub.querySelectorAll('[data-description]')) {
    description.hidden = description.dataset.description !== slug;
  }
  const asset = selected.dataset.asset;
  const name = selector.selectedOptions[0].textContent;
  fallback.alt = name;
  model.setAttribute('alt', name + ' · 3D');
  if (model.getAttribute('src') === path + asset + '.glb?v=2') return;
  fallback.src = path + 'front/' + asset + '.webp';
  fallback.hidden = false;
  model.hidden = false;
  model.setAttribute('ios-src', path + asset + '.usdz?v=2');
  model.setAttribute('src', path + asset + '.glb?v=2');
}
for (const card of chargers) card.addEventListener('click', () => {
  updateField(fields.product, card.dataset.charger);
  window.location.hash = 'vista-3d';
});
selector.addEventListener('change', () => updateField(fields.product, selector.value));
fields.product.addEventListener('change', syncProduct);
const requested = new URLSearchParams(window.location.search).get('modelo');
if (chargers.some(card => card.dataset.charger === requested)) updateField(fields.product, requested);
syncProduct();
