import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readSize, compareSize} from '../web/static/web/equipment-fit.mjs';

const vertical = ['46.4', '205', '24.45'].map(readSize);
const y = ['98.5', '166', '24.45'].map(readSize);

test('Las dos distribuciones se comparan con el mismo hueco', () => {
  const opening = ['110', '190', '40'].map(readSize);
  assert.deepEqual(compareSize(opening, vertical), {state: 'short', gaps: [6360, -1500, 1555]});
  assert.deepEqual(compareSize(opening, y), {state: 'inside', gaps: [1150, 2400, 1555]});
  const narrow = ['70', '210', '30'].map(readSize);
  assert.equal(compareSize(narrow, vertical).state, 'inside');
  assert.equal(compareSize(narrow, y).state, 'short');
});

test('El fondo omitido no cuenta como medido y se admite la coma decimal', () => {
  assert.deepEqual(compareSize(['98,5', '180', ''].map(readSize), y), {state:'flush', gaps:[0,1400,null]});
  assert.equal(compareSize(['110', '190', ''].map(readSize), y).state, 'front');
  assert.equal(compareSize(['110', '190', '24,45'].map(readSize), y).state, 'flush');
  assert.equal(compareSize(['110', '190', '24.44'].map(readSize), y).state, 'short');
});

test('No hay resultado con datos incorrectos o incompletos', () => {
  for (const bad of ['0','-1','1e2','cm','1..2','2,334','Infinity']) {
    assert.equal(compareSize(['110', '190', bad].map(readSize), y), null);
  }
  for (const field of [0,1]) {
    const values = ['110', '190', '40'];
    values[field] = '';
    assert.equal(compareSize(values.map(readSize), y), null);
  }
});
