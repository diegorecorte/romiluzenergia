import {nightStudy} from './night-model.mjs';

const root = document.querySelector('#bateria-nocturna');
const find = selector => root.querySelector(selector);
const cards = [...root.querySelectorAll('[data-wh]')];
const sizes = cards.map(card => Number(card.dataset.wh));
const demand = find('#night-consumption');
const slider = find('#night-demand');
const lang = document.documentElement.lang;
const format = new Intl.NumberFormat(lang, {maximumFractionDigits: 2});
const kWh = wh => (wh > 0 && wh < 10 ? '< ' + format.format(.01) : format.format(wh / 1000)) + ' kWh';
const pct = n => format.format(n) + ' %';
const label = i => cards[i].querySelector('.night-model').textContent;
const clock = offset => {
  const minutes = (20 * 60 + offset) % 1440;
  return [Math.floor(minutes / 60), minutes % 60].map(n => String(n).padStart(2, '0')).join(':');
};

function plot({start, reserve}, option) {
  const stop = option.coverage * 100;
  const end = 100 - option.end;
  const line = 'M0 ' + (100 - start) + ' L' + stop + ' ' + end;
  find('[data-line]').setAttribute('d', line);
  find('[data-area]').setAttribute('d', line + ' V' + (100-reserve) + ' H0 Z');
  find('[data-empty]').setAttribute('d', 'M' + stop + ' ' + end + ' H100');
  find('[data-threshold]').setAttribute('d', 'M0 ' + (100-reserve) + ' H100');
  find('[data-floor]').setAttribute('y', 100-reserve);
  find('[data-floor]').setAttribute('height', reserve);
  find('[data-dot]').style.left = stop + '%';
  find('[data-dot]').style.top = end + '%';
  find('[data-percent]').textContent = pct(start);
  find('[data-floor-label]').textContent = pct(reserve);
  find('[data-dawn]').textContent = pct(option.end);
}

function settings() {
  const inputs = {demandWh:Math.round(demand.valueAsNumber * 1000)};
  for (const key of ['start','reserve','efficiency']) {
    const field = find('#night-' + key);
    inputs[key] = field.valueAsNumber;
    const value = pct(inputs[key]);
    find('output[for="' + field.id + '"]').value = value;
    field.setAttribute('aria-valuetext', value);
  }
  return inputs;
}

let selected;
function update() {
  const inputs = settings();
  const valid = demand.validity.valid;
  demand.setAttribute('aria-invalid', String(!valid));
  find('[data-invalid]').hidden = valid;
  root.querySelectorAll('[data-results]').forEach(el => {el.hidden = !valid;});
  if (!valid) return;
  slider.setAttribute('aria-valuetext', kWh(inputs.demandWh));
  const {minimumWh, recommended, options} = nightStudy(inputs, sizes);
  const best = sizes.indexOf(recommended);
  const index = selected ?? (best < 0 ? sizes.length - 1 : best);
  const choice = options[index];
  // Round the minimum upwards to a hundredth of a kWh.
  find('[data-minimum]').textContent = kWh(Math.ceil(minimumWh / 10)*10);
  find('[data-larger]').hidden = best >= 0;
  find('[data-enough]').hidden = best < 0;
  find('[data-recommend]').textContent = best < 0 ? '' : label(best) + ' · ' + kWh(recommended);
  cards.forEach((card, i) => {
    const option = options[i];
    card.setAttribute('aria-pressed', String(i === index));
    card.querySelector('[data-capacity]').textContent = kWh(option.capacity);
    card.querySelector('[data-cover]').textContent = pct(Math.floor(option.coverage * 1000) / 10);
    card.querySelector('[data-grid]').textContent = kWh(option.grid);
    card.querySelector('.night-bar i').style.width = option.coverage * 100 + '%';
  });
  find('[data-selected]').textContent = label(index);
  find('[data-name]').textContent = label(index);
  plot(inputs, choice);
  find('[data-full]').hidden = !choice.enough;
  find('[data-short]').hidden = choice.enough;
  find('[data-clock]').textContent = choice.enough ? '' : clock(choice.reserveMinute);
  find('[data-delivered]').textContent = kWh(choice.delivered);
  find('[data-missing]').textContent = kWh(choice.grid);
  root.querySelectorAll('[data-product]').forEach(a => {a.hidden = Number(a.dataset.product) !== choice.capacity;});
  const summary = [
    'ROMILUZ · ' + find('#night-title').textContent,
    find('label[for="night-consumption"]').textContent + ' · ' + kWh(inputs.demandWh),
    ...[...root.querySelectorAll('.night-slide')].map(el => el.querySelector('span').textContent + ' · ' + el.querySelector('output').value),
    find('.night-top span').textContent + ' · ' + find('[data-minimum]').textContent,
    label(index) + ' · ' + kWh(choice.capacity),
  ];
  find('[data-night-chat]').href = 'https://wa.me/34617919944?text=' + encodeURIComponent(summary.join('\n'));
}

root.addEventListener('input', event => {
  if (event.target === slider) demand.value = slider.value;
  if (event.target === demand && demand.validity.valid) slider.value = demand.value;
  update();
});
cards.forEach((card, i) => card.addEventListener('click', () => {
  selected = i;
  update();
}));
find('[data-outage]').addEventListener('click', () => {
  const form = document.querySelector('#tool-form');
  const {start, reserve, efficiency} = settings();
  form.elements.capacity.value = Number(find('[aria-pressed="true"]').dataset.wh) / 1000;
  form.elements.soc.value = start;
  form.elements.reserve.value = reserve;
  form.elements.efficiency.value = efficiency;
  form.elements.capacity.dispatchEvent(new Event('input', {bubbles:true}));
  document.querySelector('#tool-result').replaceChildren();
  if (form.checkValidity()) form.requestSubmit();
});
const planned = Number(new URLSearchParams(window.location.search).get('bateria'));
if (sizes.includes(planned)) selected = sizes.indexOf(planned);
update();
root.hidden = false;
