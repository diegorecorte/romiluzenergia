const panel = document.querySelector('.equipment-viewer');
const model = panel.querySelector('model-viewer');
const photo = panel.querySelector('.equipment-viewer-photo');
const modes = panel.querySelector('.equipment-viewer-modes');
const front = panel.querySelector('.equipment-viewer-front');
const placeButton = panel.querySelector('.equipment-viewer-ar');
const retry = panel.querySelector('.equipment-viewer-retry');

function showHint(name) {
  for (const hint of panel.querySelectorAll('[data-hint]')) {
    hint.hidden = hint.dataset.hint !== name;
  }
}

function faceForward() {
  // WebXR starts from the orbit chosen in the product viewer.
  model.cameraOrbit = '0deg 90deg 97%';
  model.fieldOfView = 'auto';
  model.cameraTarget = 'auto auto auto';
  model.jumpCameraToGoal();
  front.hidden = true;
}

front.addEventListener('click', () => selectView('model'));
model.addEventListener('camera-change', event => {
  if (event.detail.source === 'user-interaction' && photo.hidden) front.hidden = false;
});

function selectView(name) {
  front.hidden = true;
  photo.hidden = name !== 'photo';
  if (name === 'model') faceForward();
  if (name === 'panel') {
    // Frame the 40 cm enclosure even on narrow phones.
    const distance = 1.05 * Math.max(1, model.clientHeight / model.clientWidth);
    model.cameraTarget = model.dataset.panelTarget;
    model.cameraOrbit = `0deg 90deg ${distance}m`;
    model.fieldOfView = 'auto';
    model.jumpCameraToGoal();
  }
  for (const button of modes.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.view === name));
  }
  showHint(name === 'panel' ? 'model' : name);
}

function fallback() {
  front.hidden = true;
  modes.hidden = true;
  placeButton.hidden = true;
  retry.hidden = true;
  photo.hidden = false;
  showHint('error');
}

modes.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) selectView(button.dataset.view);
});

placeButton.addEventListener('click', () => openPlacement(false));
retry.addEventListener('click', () => openPlacement(true));

async function openPlacement(useAutomaticPlacement) {
  selectView('model');
  if (!model.canActivateAR) {
    showHint('unsupported');
    return;
  }
  showHint(model.arPlacement);
  const nativeModel = model.iosSrc;
  const quickLook = document.createElement('a').relList.supports('ar');
  retry.hidden = !quickLook || model.arPlacement !== 'wall';
  placeButton.disabled = retry.disabled = true;
  try {
    // Quick Look can also place a USDZ generated from the upright GLB on the device.
    if (useAutomaticPlacement) model.iosSrc = null;
    await model.activateAR();
  } catch {
    showHint('camera');
  } finally {
    if (useAutomaticPlacement) model.iosSrc = nativeModel;
    placeButton.disabled = retry.disabled = false;
  }
}

model.addEventListener('ar-status', event => {
  if (event.detail.status === 'failed') showHint('camera');
  if (event.detail.status === 'not-presenting') showHint('model');
});
model.addEventListener('load', () => {
  modes.hidden = false;
  placeButton.hidden = false;
  photo.hidden = true;
  showHint('model');
});
model.addEventListener('error', fallback);
showHint('loading');
import('./vendor/model-viewer-4.4.0.min.js').catch(fallback);
