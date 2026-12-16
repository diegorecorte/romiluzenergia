import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chargingBalance, createMeter} from '../web/static/web/charging-balance.mjs';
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

test('El ICP corta tras un exceso sostenido y exige reducir la demanda y rearmar', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  let trips = 0;
  const meter = createMeter(() => trips++);
  const read = (home, pv=0) => meter.read(calc({home, pv, contract:2.4, mode:'mixed'}), 2.4, 30);
  assert.equal(read(3).grid,3);
  t.mock.timers.tick(2000);
  assert.equal(read(3).state,'overload');
  t.mock.timers.tick(999);
  assert.equal(trips,0);
  t.mock.timers.tick(1);
  assert.equal(trips,1);
  meter.reset();
  assert.equal(read(3).state,'tripped');
  const off = read(1,6);
  assert.equal(off.state,'ready');
  for (const key of ['grid','home','pv','car','solarCar','gridCar']) assert.equal(off[key],0);
  assert.equal(off.afterHour,30);
  assert.equal(off.minutes,null);
  assert.equal(read(3).state,'tripped');
  assert.equal(read(2.4).state,'ready');
  meter.reset();
  assert.equal(read(2.4).grid,2.4);
  assert.equal(read(.8).car,1.6);
  assert.equal(read(.8).grid,2.4);
});

test('El consumo puntual, la potencia cubierta por el sol y el vertido no disparan el ICP', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  const meter = createMeter(() => assert.fail('Corte inesperado'));
  const read = pv => meter.read(calc({pv, home:3, contract:2.4}),2.4,30);
  assert.equal(read(0).state,'overload');
  t.mock.timers.tick(2900);
  assert.equal(read(.6).grid,2.4);
  t.mock.timers.tick(5000);
  assert.equal(read(15).grid,-4.6);
  t.mock.timers.tick(5000);
  assert.equal(read(0).state,'overload');
  t.mock.timers.tick(2000);
  assert.equal(read(1).grid,2);
  t.mock.timers.tick(5000);
});

test('Al bajar el sol, la red completa la carga o el balanceo reduce la potencia', () => {
  const values = {home:.7,contract:2.4,limit:2.3,mode:'mixed'};
  assert.equal(calc({...values,pv:3}).gridCar,0);
  assert.equal(calc({...values,pv:2}).gridCar,1);
  const shaded = calc({...values,pv:0});
  assert.equal(shaded.car,1.7);
  assert.equal(shaded.grid,2.4);
  assert.equal(calc({...values,pv:0,contract:3.45}).car,2.3);
  assert.equal(calc({...values,pv:0,mode:'solar'}).gridCar,0);
  const fixed = calc({...values,pv:0,mode:'fixed'});
  assert.equal(fixed.grid,3);
  assert.equal(fixed.state,'overload');
  assert.equal(calc({...values,pv:.6,mode:'fixed'}).state,'mixed');
});

test('Salir de la simulación cancela el disparo del ICP y limpia el estado del contador', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  let trips=0;
  const meter=createMeter(()=>trips++);
  const fixed=calc({pv:0,home:.7,limit:2.3,contract:2.4,mode:'fixed'});
  meter.read(fixed,2.4,30);
  t.mock.timers.tick(1000);
  meter.stop();
  t.mock.timers.tick(3000);
  assert.equal(trips,0);
  meter.read(fixed,2.4,30);
  t.mock.timers.tick(3000);
  assert.equal(trips,1);
  assert.equal(meter.read(fixed,2.4,30).state,'tripped');
  meter.stop();
  assert.equal(meter.read(fixed,3.45,30).grid,3);
});
