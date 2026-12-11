import {layoutParts, scaleParts, shift, occupancy, drawAssembly} from './equipment-photo.mjs';

const dialog = document.querySelector('#photo-dialog');
const get = selector => dialog.querySelector(selector);
const all = selector => [...dialog.querySelectorAll(selector)];
const canvas = get('canvas');
const ctx = canvas.getContext('2d');
const size = get('#photo-size');
const save = get('[data-save]');
const share = get('[data-share]');
const assets = all('[data-image]');
const single = assets.length === 1 ? {
  width: Number(assets[0].dataset.width), height: Number(assets[0].dataset.height),
} : null;
const name = get('.montage-name').textContent.trim();
const message = get('[data-message]').textContent + ' ' + name;
get('[data-chat]').href += '?text=' + encodeURIComponent(message);

let photo, images, parts, layout, selected, drag, sharedFile, exportTimer, downloadURL;
let loadId = 0;
let editId = 0;

function invalidate() {
  editId++;
  clearTimeout(exportTimer);
  if (downloadURL) URL.revokeObjectURL(downloadURL);
  downloadURL = null;
  save.disabled = true;
  sharedFile = null;
  share.disabled = true;
  get('[data-export-error]').hidden = true;
}

function prepareFile(id) {
  // Prepare before tapping Share so iOS retains the user's activation.
  const output = document.createElement('canvas');
  output.width = canvas.width;
  const footer = Math.ceil(Math.min(canvas.width * .083, canvas.height * .11));
  output.height = canvas.height + footer;
  const out = output.getContext('2d');
  out.drawImage(canvas, 0, 0);
  out.fillStyle = '#054e83';
  out.fillRect(0, canvas.height, output.width, footer);
  out.fillStyle = '#fff';
  out.font = 'bold ' + footer * .38 + 'px sans-serif';
  out.textBaseline = 'middle';
  const label = 'ROMILUZ · ' + get('[data-caption]').textContent + ' · ' + name;
  out.fillText(label, footer * .35, canvas.height + footer/2, canvas.width - footer * .7);
  output.toBlob(blob => {
    if (editId !== id) return;
    if (!blob) {
      get('[data-export-error]').hidden = false;
      return;
    }
    downloadURL = URL.createObjectURL(blob);
    save.disabled = false;
    if (navigator.share && navigator.canShare) {
      const file = new File([blob], save.dataset.download, {type: blob.type});
      if (navigator.canShare({files: [file]})) {
        sharedFile = file;
        share.hidden = false;
        share.disabled = false;
        get('[data-share-hint]').hidden = false;
      }
    }
  }, 'image/jpeg', .92);
}

function paint() {
  invalidate();
  ctx.drawImage(photo, 0, 0);
  drawAssembly(ctx, parts, images, layout);
  if (!drag) {
    const id = editId;
    exportTimer = setTimeout(() => prepareFile(id), 100);
  }
}

function choose(index) {
  selected = index;
  for (const button of all('[data-part]')) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.part) === selected));
  }
}

function reset(preset) {
  layout = preset;
  drag = null;
  choose(-1);
  size.value = '65';
  parts = layoutParts(layout, single);
  scaleParts(parts, Number(size.value), canvas, true);
  for (const button of all('[data-layout]')) {
    button.setAttribute('aria-pressed', String(button.dataset.layout === layout));
  }
  paint();
}

function clearPhoto() {
  loadId++;
  invalidate();
  drag = photo = images = parts = null;
  canvas.width = canvas.height = 1;
  for (const input of all('input[type=file]')) input.value = '';
  for (const el of all('[data-error],[data-loading],[data-editor],[data-share-hint],[data-share]')) el.hidden = true;
  get('[data-picker]').hidden = false;
}

async function decode(url) {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}

async function load(file) {
  if (!file) return;
  const id = ++loadId;
  get('[data-error]').hidden = true;
  get('[data-loading]').hidden = false;
  let url;
  try {
    if (!file.size || file.size > 25 * 1024 * 1024 || !/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type)) {
      throw new Error('Unsupported file');
    }
    url = URL.createObjectURL(file);
    const [image, ...sprites] = await Promise.all([decode(url), ...assets.map(el => decode(el.dataset.image))]);
    if (id !== loadId) return;
    // Browser decoding honours EXIF orientation. Only flattened pixels enter the JPEG.
    const ratio = Math.min(1, 1800 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
    photo = document.createElement('canvas');
    photo.width = canvas.width;
    photo.height = canvas.height;
    const background = photo.getContext('2d');
    background.fillStyle = '#fff';
    background.fillRect(0, 0, photo.width, photo.height);
    background.drawImage(image, 0, 0, photo.width, photo.height);
    images = sprites;
    reset(dialog.dataset.start);
    get('[data-picker]').hidden = true;
    get('[data-editor]').hidden = false;
    dialog.scrollTop = 0;
    canvas.focus({preventScroll: true});
  } catch {
    if (id === loadId) get('[data-error]').hidden = false;
  } finally {
    if (url) URL.revokeObjectURL(url);
    if (id === loadId) get('[data-loading]').hidden = true;
  }
}

for (const [i, input] of all('input[type=file]').entries()) {
  get(i === 0 ? '[data-camera]' : '[data-gallery]').addEventListener('click', () => input.click());
  input.addEventListener('change', () => {
    const file = input.files[0];
    input.value = '';
    load(file);
  });
}
for (const button of all('[data-layout]')) {
  button.addEventListener('click', () => reset(button.dataset.layout));
}
for (const button of all('[data-part]')) {
  button.addEventListener('click', () => choose(Number(button.dataset.part)));
}
get('[data-reset]').addEventListener('click', () => reset(layout));
get('[data-remove]').addEventListener('click', () => {
  clearPhoto();
  get('[data-gallery]').focus();
});
size.addEventListener('input', () => {
  scaleParts(parts, Number(size.value), canvas);
  paint();
});

function move(dx, dy) {
  const rect = canvas.getBoundingClientRect();
  shift(parts, selected, dx * canvas.width / rect.width, dy * canvas.height / rect.height, canvas);
  size.value = occupancy(parts, canvas);
  paint();
}
canvas.addEventListener('pointerdown', event => {
  if (drag || !parts || event.button !== 0) return;
  canvas.setPointerCapture(event.pointerId);
  drag = event;
});
canvas.addEventListener('pointermove', event => {
  if (drag?.pointerId !== event.pointerId) return;
  move(event.clientX - drag.clientX, event.clientY - drag.clientY);
  drag = event;
});
function release(event) {
  if (drag?.pointerId !== event.pointerId) return;
  drag = null;
  paint();
}
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, release);
canvas.addEventListener('keydown', event => {
  const step = event.shiftKey ? 10 : 2;
  const delta = {ArrowLeft:[-step,0], ArrowRight:[step,0], ArrowUp:[0,-step], ArrowDown:[0,step]}[event.key];
  if (delta) {
    event.preventDefault();
    move(...delta);
  }
});

save.addEventListener('click', () => {
  if (!downloadURL) return;
  const link = document.createElement('a');
  link.href = downloadURL;
  link.download = save.dataset.download;
  dialog.append(link);
  link.click();
  link.remove();
});
share.addEventListener('click', async () => {
  if (!sharedFile) return;
  try {
    await navigator.share({files: [sharedFile]});
  } catch (error) {
    if (error.name !== 'AbortError') {
      share.hidden = true;
      get('[data-share-hint]').hidden = true;
      save.focus();
    }
  }
});
get('[data-close]').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', clearPhoto);
window.addEventListener('pagehide', clearPhoto);
if (ctx && typeof dialog.showModal === 'function') {
  const open = document.querySelector('.photo-open');
  open.hidden = false;
  open.addEventListener('click', () => dialog.showModal());
  if (document.location.hash === '#foto') dialog.showModal();
}
