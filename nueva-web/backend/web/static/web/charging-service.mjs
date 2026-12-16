import {setupHub} from './service-viewer.mjs';
const hub = document.querySelector('.charge-hub');
const fields = hub.querySelector('#tool-form').elements;
const sites = [...hub.querySelectorAll('[data-site]')];
const chargers = [...hub.querySelectorAll('button[data-charger]')];
const selector = hub.querySelector('[data-model-select]');
const showModel = setupHub(hub);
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
  showModel(asset, name);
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
