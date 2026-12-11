import {readSize, compareSize} from './equipment-fit.mjs';

const dialog = document.querySelector('#fit-dialog');
const open = document.querySelector('.fit-open');
const inputs = [...dialog.querySelectorAll('input')];
const labels = inputs.map(input => input.previousElementSibling.textContent);
const contact = dialog.querySelector('.fit-contact');
const options = [...dialog.querySelectorAll('.fit-option')].map(card => ({
  card, size: card.dataset.size.split(' ').map(readSize),
}));
const formatter = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 2});
const cm = value => formatter.format(value / 100);
const delta = gap => gap == null ? '—' : (gap > 0 ? '+' : '') + cm(gap) + ' cm';

function place(rect, [w, h]) {
  rect.setAttribute('x', -w / 2);
  rect.setAttribute('y', -h / 2);
  rect.setAttribute('width', w);
  rect.setAttribute('height', h);
}

function update() {
  const space = inputs.map(input => readSize(input.value));
  const invalid = space.some(Number.isNaN);
  inputs.forEach((input, i) => input.setAttribute('aria-invalid', String(Number.isNaN(space[i]))));
  dialog.querySelector('.fit-error').hidden = !invalid;
  const ready = !invalid && space[0] != null && space[1] != null;
  // Share the same scale between layouts, even when equipment extends past the opening.
  const extent = [0, 1].map(i => Math.max(ready ? space[i] : 0, ...options.map(o => o.size[i])) * 1.12);
  for (const {card, size} of options) {
    const result = compareSize(space, size);
    const svg = card.querySelector('svg');
    svg.setAttribute('viewBox', [-extent[0]/2, -extent[1]/2, ...extent].join(' '));
    place(svg.querySelector('image'), size);
    place(svg.querySelector('.fit-outline'), size);
    place(svg.querySelector('.fit-space'), ready ? space : [0, 0]);
    card.querySelector('.fit-size').textContent = size.map(cm).join(' × ') + ' cm';
    const answer = card.querySelector('.fit-answer');
    answer.hidden = !result;
    card.dataset.state = result?.state || '';
    if (!result) continue;
    answer.querySelector('strong').textContent = dialog.querySelector('span[data-state="' + result.state + '"]').textContent;
    answer.querySelectorAll('dd').forEach((dd, i) => {
      dd.textContent = delta(result.gaps[i]);
      dd.classList.toggle('deficit', result.gaps[i] < 0);
    });
  }
  dialog.querySelector('.fit-key').hidden = !ready;
  contact.hidden = !ready;
  contact.removeAttribute('href');
  if (ready) {
    const lines = [dialog.querySelector('[data-message]').textContent, dialog.querySelector('.fit-variant').textContent];
    options.forEach(({card, size}) => {
      const layout = card.querySelector('h3')?.textContent;
      if (layout) lines.push(layout + ' · ' + size.map(cm).join(' × ') + ' cm');
    });
    space.forEach((value,i) => {
      if (value != null) lines.push(labels[i] + ' ' + cm(value) + ' cm');
    });
    contact.href = 'https://wa.me/34617919944?text=' + encodeURIComponent(lines.join('\n'));
  }
}

function fill(values) {
  inputs.forEach((input, i) => { input.value = values[i] || ''; });
  update();
}

dialog.addEventListener('input', update);
dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
dialog.querySelector('[data-clear]').addEventListener('click', () => {
  fill([]);
  inputs[0].focus();
});
dialog.querySelector('[data-example]').addEventListener('click', () => {
  const example = options.length > 1 ? [110, 190, 40] : options[0].size.map(v => Math.ceil(v / 1000 + 1) * 10);
  fill(example);
});
if (typeof dialog.showModal === 'function') {
  open.hidden = false;
  function showFit() {
    if (dialog.open) return;
    update();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  open.addEventListener('click', showFit);
  if (document.location.hash === '#medidas') showFit();
}
