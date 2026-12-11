import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chargingBalance} from '../web/static/web/charging-balance.mjs';
import {chargerSpec} from '../web/static/web/tools-model.mjs';

const calc = partial => chargingBalance({
  pv:5.6, home:1.2, contract:4.6, mode:'solar', limit:7.4, phases:1, capacity:60, start:30, ...partial,
});

test('La casa tiene prioridad y la red solo aporta al coche en modo mixto', () => {
  const sun = calc();
  assert.equal(sun.car, 4.4);
  assert.equal(sun.grid, 0);
  assert.equal(sun.solarCar, 4.4);
  assert.equal(sun.afterHour, 36.6);
  assert.equal(sun.minutes, 455);
  const mixed = calc({mode:'mixed'});
  assert.equal(mixed.car, 7.4);
  assert.equal(mixed.gridCar, 3);
  assert.equal(mixed.grid, 3);
  assert.equal(calc({pv:12}).grid, -3.4);
  const night = calc({pv:0, home:.8, mode:'mixed'});
  assert.equal(night.car, 3.8);
  assert.equal(night.grid, 4.6);
  assert.equal(night.solarCar, 0);
});

test('El umbral de 6 A controla las pausas, la red y los excedentes', () => {
  for (const [phases,minimum] of [[1,1.38],[3,4.14]]) {
    const paused = calc({phases, home:0, pv:minimum-.01});
    assert.equal(paused.state,'waiting');
    assert.equal(paused.car,0);
    assert.equal(paused.minutes,null);
    assert.equal(paused.grid,-Math.round((minimum-.01)*100)/100);
    assert.equal(calc({phases, home:0, pv:minimum}).car,minimum);
  }
  assert.equal(calc({pv:0, home:4, mode:'mixed'}).state,'paused');
  assert.equal(calc({pv:0, home:6, mode:'mixed'}).state,'overload');
  assert.equal(calc({phases:3, limit:3}).state,'limited');
  assert.equal(calc({start:95}).afterHour,95);
  assert.equal(calc({start:80}).minutes,0);
  assert.equal(calc({start:79}).afterHour,80);
});

test('La potencia cuadra sin exceder el límite del coche ni el margen de red', () => {
  for (const mode of ['solar','mixed']) for (const phases of [1,3])
    for (const pv of [0,.5,1.38,4,7.5,12,15]) for (const home of [0,.8,4,7,10])
      for (const contract of [1,3.45,4.6,15]) for (const limit of [0,3.7,7,11,22]) {
        const r = calc({mode, phases, pv, home, contract, limit});
        assert.ok(Math.abs(pv + r.grid - home - r.car) < 1e-8);
        assert.ok(Math.abs(r.gridCar + r.solarCar - r.car) < 1e-8);
        assert.ok(r.car <= limit && (r.car === 0 || r.car >= r.minimum));
        assert.ok(r.grid <= contract || r.car === 0);
        if (mode === 'solar') assert.equal(r.gridCar, 0);
      }
});

test('Se respetan las variantes comerciales y se rechazan datos inválidos', () => {
  assert.deepEqual(chargerSpec({slug:'orbis-viaris-uni'},'7.4'),{kw:7.4,phases:1});
  assert.equal(chargerSpec({slug:'orbis-viaris-uni'},'22').phases,3);
  assert.equal(chargerSpec({slug:'growatt-thor-11-22as'},'11').kw,11);
  assert.throws(()=>chargerSpec({slug:'growatt-thor-11-22as'},'7.4'));
  for (const invalid of [{pv:-1},{home:NaN},{limit:Infinity},{capacity:0},{phases:2},{start:101}]) {
    assert.throws(()=>calc(invalid),RangeError);
  }
});
