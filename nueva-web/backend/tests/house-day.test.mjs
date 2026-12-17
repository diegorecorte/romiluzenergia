import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dayClock} from '../web/static/web/house-day.mjs';

function example(t){
  t.mock.timers.enable({apis:['setTimeout']});
  let now=0;
  const calls=[];
  const clock=dayClock((state,hour)=>calls.push([state,hour]),{now:()=>now});
  return {clock,calls,tick(ms){now+=ms;t.mock.timers.tick(ms);}};
}

test('El recorrido muestra las 24 horas en 30 segundos y puede repetirse', t=>{
  const {clock,calls,tick}=example(t);
  clock.toggle();
  for(let i=0;i<24;i++){
    assert.deepEqual(calls[i],['playing',i]);
    tick(1250);
  }
  assert.deepEqual(calls.at(-1),['end',23]);
  clock.toggle();
  assert.deepEqual(calls.at(-1),['playing',0]);
  clock.stop();
  tick(30000);
  assert.equal(clock.state,'start');
  assert.equal(calls.length,26);
});
test('Pausar conserva la fracción de hora y mover el selector cancela el avance', t=>{
  const {clock,calls,tick}=example(t);
  clock.toggle();
  tick(800);
  clock.pause();
  tick(5000);
  assert.deepEqual(calls.at(-1),['paused',0]);
  clock.toggle();
  tick(449);
  assert.deepEqual(calls.at(-1),['playing',0]);
  tick(1);
  assert.deepEqual(calls.at(-1),['playing',1]);
  clock.seek(18);
  tick(2000);
  assert.deepEqual(calls.at(-1),['paused',18]);
  clock.toggle();
  tick(1250);
  assert.deepEqual(calls.at(-1),['playing',19]);
});
test('Un temporizador que se adelanta una fracción de milisegundo no repite la hora', t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  let now=0;
  const calls=[];
  const clock=dayClock((state,hour)=>calls.push(hour),{now:()=>now});
  clock.toggle();
  now=1249.9;
  t.mock.timers.tick(1250);
  assert.deepEqual(calls,[0]);
  now=1250.9;
  t.mock.timers.tick(1);
  assert.deepEqual(calls,[0,1]);
  clock.stop();
});
