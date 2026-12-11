const panel = document.querySelector('.trydan');
const model = panel.querySelector('model-viewer');
const photo = panel.querySelector('.trydan-photo');
const modes = panel.querySelector('.trydan-modes');
const front = panel.querySelector('.trydan-front');
const garage = panel.querySelector('.trydan-ar');
const retry = panel.querySelector('.trydan-retry');

function showHint(name) {
  for (const hint of panel.querySelectorAll('[data-hint]')) {
    hint.hidden = hint.dataset.hint !== name;
  }
}

function faceForward() {
  // WebXR starts from the orbit chosen in the product viewer.
  model.cameraOrbit = model.getAttribute('camera-orbit');
  model.fieldOfView = 'auto';
  model.cameraTarget = 'auto auto auto';
  model.jumpCameraToGoal();
  front.hidden = true;
}

front.addEventListener('click', faceForward);
model.addEventListener('camera-change', event => {
  if (event.detail.source === 'user-interaction' && photo.hidden) front.hidden = false;
});

function selectView(name) {
  front.hidden = true;
  photo.hidden = name === 'model';
  if (photo.hidden) faceForward();
  for (const button of modes.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.view === name));
  }
  showHint(name);
}

function fallback() {
  front.hidden = true;
  modes.hidden = true;
  garage.hidden = true;
  retry.hidden = true;
  photo.hidden = false;
  showHint('error');
}

modes.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) selectView(button.dataset.view);
});

garage.addEventListener('click', () => openGarage(false));
retry.addEventListener('click', () => openGarage(true));

async function openGarage(useAutomaticPlacement) {
  selectView('model');
  if (!model.canActivateAR) {
    showHint('unsupported');
    return;
  }
  showHint('wall');
  const wallModel = model.iosSrc;
  const quickLook = document.createElement('a').relList.supports('ar');
  retry.hidden = !quickLook;
  garage.disabled = retry.disabled = true;
  try {
    // Quick Look can also place a USDZ generated from the upright GLB on the device.
    if (useAutomaticPlacement) model.iosSrc = null;
    await model.activateAR();
  } catch {
    showHint('camera');
  } finally {
    if (useAutomaticPlacement) model.iosSrc = wallModel;
    garage.disabled = retry.disabled = false;
  }
}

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
