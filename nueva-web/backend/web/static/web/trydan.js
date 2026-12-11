const panel = document.querySelector('.trydan');
const model = panel.querySelector('model-viewer');
const photo = panel.querySelector('.trydan-photo');
const modes = panel.querySelector('.trydan-modes');
const garage = panel.querySelector('.trydan-ar');

function showHint(name) {
  for (const hint of panel.querySelectorAll('[data-hint]')) {
    hint.hidden = hint.dataset.hint !== name;
  }
}

function selectView(name) {
  photo.hidden = name === 'model';
  for (const button of modes.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.view === name));
  }
  showHint(name);
}

function fallback() {
  modes.hidden = true;
  garage.hidden = true;
  photo.hidden = false;
  showHint('error');
}

modes.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) selectView(button.dataset.view);
});

garage.addEventListener('click', async () => {
  selectView('model');
  if (!model.canActivateAR) {
    showHint('unsupported');
    return;
  }
  showHint('wall');
  try {
    await model.activateAR();
  } catch {
    showHint('camera');
  }
});

model.addEventListener('ar-status', event => {
  if (event.detail.status === 'failed') showHint('camera');
  if (event.detail.status === 'not-presenting') showHint('model');
});
model.addEventListener('load', () => {
  modes.hidden = false;
  garage.hidden = false;
  selectView('model');
});
model.addEventListener('error', fallback);
showHint('loading');
import('./vendor/model-viewer-4.4.0.min.js').catch(fallback);
