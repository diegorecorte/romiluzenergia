import {chargingBalance, createMeter} from './charging-balance.mjs?v=2';
import {charge, chargerSpec} from './tools-model.mjs?v=2';

const panel = document.querySelector('#simulador');
const form = document.querySelector('#tool-form');
const {chargers} = JSON.parse(document.querySelector('#tool-config').textContent);
const find = selector => panel.querySelector(selector);
const all = selector => panel.querySelectorAll(selector);
const number = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 2});
const scenes = {sunny:[5.6,1.2], clouds:[1.7,1.2], night:[0,.8], peak:[2,5.6]};
const units = {pv:'kW',home:'kW',contract:'kW',capacity:'kWh',start:'%'};
let mode = 'solar';
const fields = form.elements;
const meter = createMeter(render);

function renderMeter(values, balance, result) {
  const off = result.state === 'tripped' || result.state === 'ready';
  const status = off ? 'off' : result.state === 'overload' ? 'warning' : 'online';
  panel.dataset.meter = status;
  for (const label of all('.ev-reading [data-meter]')) label.hidden = label.dataset.meter !== status;
  find('[data-demand]').hidden = off;
  find('[data-reconnect]').hidden = !off;
  const excess = Math.round((balance.grid - values.contract) * 1000) / 1000;
  find('[data-excess]').textContent = excess > 0 ? ' (+' + number.format(excess) + ' kW)' : '';
  find('[data-import]').textContent = number.format(Math.max(0, balance.grid)) + ' kW';
  find('[data-contract]').textContent = number.format(values.contract) + ' kW';
  find('[data-try-icp]').hidden = status !== 'online';
  find('[data-reduce]').hidden = status !== 'warning' && result.state !== 'tripped';
  find('[data-rearm]').hidden = result.state !== 'ready';
  return status !== 'online';
}

function render() {
  const values = {};
  for (const [key, unit] of Object.entries(units)) {
    const field = find('#ev-' + key);
    values[key] = Number(field.value);
    const label = number.format(values[key]) + ' ' + unit;
    field.setAttribute('aria-valuetext', label);
    find('output[for="ev-' + key + '"]').value = label;
  }
  for (const button of all('[data-mode]')) button.setAttribute('aria-pressed', String(mode === button.dataset.mode));
  for (const note of all('[data-info]')) note.hidden = mode !== note.dataset.info;
  for (const button of all('[data-scene]')) {
    const [pv, home] = scenes[button.dataset.scene];
    button.setAttribute('aria-pressed', String(values.pv === pv && values.home === home));
  }
  const row = chargers.find(item => item.slug === fields.product.value);
  find('[data-charger]').textContent = row?.name ?? '—';
  let limit = 0, phases = 1, issue;
  if (!row || !fields.onboard.validity.valid || !fields.available.validity.valid) {
    issue = 'invalid';
  } else {
    const spec = chargerSpec(row, fields.variant.value);
    phases = spec.phases;
    const result = charge({
      supply: fields.supply.value, available: +fields.available.value, onboard: +fields.onboard.value, metres: 0,
    }, spec);
    if (!result.compatible) issue = 'incompatible';
    limit = result.kw;
  }
  const balance = chargingBalance({...values, mode, limit, phases});
  const result = meter.read(balance, values.contract, values.start);
  const meterAlert = renderMeter(values, balance, result);
  const data = {...values, ...result, limit};
  for (const output of all('[data-value]')) {
    const key = output.dataset.value;
    if (key === 'time') {
      const t = result.minutes;
      output.textContent = t === null ? '—' : Math.floor(t/60) + ' h ' + t%60 + ' min';
    } else if (key === 'afterHour') {
      output.textContent = number.format(result.afterHour) + ' %';
    } else {
      output.textContent = issue && ['minimum','limit'].includes(key) ? '—' : number.format(Math.abs(data[key])) + ' kW';
    }
  }
  const direction = result.grid < 0 ? 'export' : result.grid > 0 ? 'import' : 'idle';
  for (const label of all('[data-direction]')) label.hidden = label.dataset.direction !== direction;
  for (const el of all('[data-flow]')) {
    const key = el.dataset.flow;
    el.classList.toggle('active', data[key] !== 0);
    el.classList.toggle('back', key === 'grid' && result.grid < 0);
  }
  for (const text of all('[data-state]')) text.hidden = text.dataset.state !== (meterAlert ? result.state : issue || result.state);
  const fraction = result.car ? result.solarCar / result.car : 0;
  find('.ev-bar i:first-child').style.width = 100 * fraction + '%';
  find('.ev-bar i:last-child').style.width = result.car ? 100 * (1-fraction) + '%' : '0%';
  find('.ev-meter i:first-child').style.width = values.start + '%';
  find('.ev-meter i:last-child').style.width = (result.afterHour - values.start) + '%';
}

function updateEnergy() {
  if (+find('#ev-pv').value > 0 && !fields.solar.checked) {
    fields.solar.checked = true;
    fields.solar.dispatchEvent(new Event('input', {bubbles:true}));
  }
  render();
}
for (const button of all('[data-mode]')) button.addEventListener('click', () => {
  mode = button.dataset.mode;
  render();
});
for (const button of all('[data-scene]')) button.addEventListener('click', () => {
  const [pv, home] = scenes[button.dataset.scene];
  find('#ev-pv').value = pv;
  find('#ev-home').value = home;
  updateEnergy();
});
find('[data-try-icp]').addEventListener('click', () => {
  find('#ev-pv').value = 0;
  find('#ev-home').value = 3;
  find('#ev-contract').value = 2.4;
  render();
  find('[data-reduce]').focus({preventScroll:true});
});
find('[data-reduce]').addEventListener('click', () => {
  // Drop the example household load without increasing the contract.
  find('#ev-home').value = .8;
  render();
  const next = find('[data-rearm]').hidden ? '[data-try-icp]' : '[data-rearm]';
  find(next).focus({preventScroll:true});
});
find('[data-rearm]').addEventListener('click', () => {
  meter.reset();
  render();
  find('[data-try-icp]').focus({preventScroll:true});
});
panel.addEventListener('input', updateEnergy);
form.addEventListener('input', event => {
  if (event.target === fields.solar) {
    find('#ev-pv').value = fields.solar.checked ? scenes.sunny[0] : 0;
    if (!fields.solar.checked) mode = 'mixed';
  }
  // The configurator updates the variant on change after the product input.
  if (event.target !== fields.product) render();
});
form.addEventListener('change', render);
render();
panel.hidden = false;
