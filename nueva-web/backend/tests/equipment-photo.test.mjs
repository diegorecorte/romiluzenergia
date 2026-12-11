import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bounds, layoutParts, shift, scaleParts, occupancy} from '../web/static/web/equipment-photo.mjs';

test('La disposición inicial coincide con las medidas de las dos vistas 3D', () => {
  for (const [layout,w,h] of [['column',46.4,205],['y',98.5,166]]) {
    const box = bounds(layoutParts(layout));
    assert.ok(Math.abs(box.width - w) < 1e-6);
    assert.ok(Math.abs(box.height - h) < 1e-6);
  }
});

test('El desplazamiento de una pieza mantiene las demás en su sitio', () => {
  const frame = {width: 900, height: 1200};
  const items = layoutParts('y');
  scaleParts(items, 65, frame, true);
  const old = structuredClone(items);
  shift(items,1,25,30,frame);
  assert.deepEqual(items[0],old[0]);
  assert.deepEqual(items[2],old[2]);
  assert.equal(items[1].x,old[1].x+25);
  assert.equal(items[1].y,old[1].y+30);
  shift(items,-1,-50,20,frame);
  assert.equal(items[1].x,old[1].x-25);
  assert.equal(items[0].y,old[0].y+20);
});

test('El tamaño y los movimientos respetan los bordes en fotos horizontales y verticales', () => {
  for (const frame of [{width:360,height:720},{width:1200,height:690}]) {
    for (const parts of [layoutParts('column'), layoutParts('y'), layoutParts(null,{width:20,height:30})]) {
      const ratio = parts[0].w / parts[0].h;
      for (const pct of [65, 100, 10, 78]) {
        scaleParts(parts,pct,frame);
        assert.equal(occupancy(parts,frame),pct);
        assert.ok(Math.abs(parts[0].w/parts[0].h-ratio)<1e-6);
        for (const index of [-1,0]) {
          shift(parts,index,9999,-9999,frame);
          const box = bounds(parts);
          assert.ok(box.left >= -1e-6 && box.top >= -1e-6);
          assert.ok(box.right <= frame.width+1e-6 && box.bottom <= frame.height+1e-6);
        }
      }
    }
  }
});
