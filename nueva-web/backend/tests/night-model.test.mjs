import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nightStudy} from '../web/static/web/night-model.mjs';

const capacities = [5120,10240,16000];
const study = (demandWh, overrides={}) => nightStudy({
  demandWh, start:100, reserve:20, efficiency:90, ...overrides,
}, capacities);

test('Una noche de 6 kWh necesita al menos 8334 Wh nominales', () => {
  const {minimumWh, recommended, options} = study(6000);
  assert.equal(minimumWh, 8334);
  assert.equal(recommended, 10240);
  assert.equal(options[0].end,20);
  assert.equal(options[0].reserveMinute,442);
  assert.equal(options[0].delivered,3686.4);
  assert.equal(options[1].reserveMinute,null);
  assert.equal(options[1].grid,0);
  assert.equal(options[1].end.toFixed(2),'34.90');
});

test('El umbral exacto respeta reserva, carga inicial y pérdidas', () => {
  assert.equal(study(3686).recommended,5120);
  assert.equal(study(3687).recommended,10240);
  assert.equal(study(6000,{start:80}).recommended,16000);
  assert.equal(study(11520).recommended,16000);
  assert.equal(study(11521).recommended,null);
  assert.equal(study(6000,{start:50,reserve:40}).recommended,null);
  for (const demand of [100,2200,6400,12000,30000]) {
    for(const option of study(demand).options) {
      assert.ok(Math.abs(option.delivered + option.grid - demand) < 1e-6);
      assert.ok(option.end >= 20 && option.end <= 100);
      assert.equal(option.grid===0,option.enough);
    }
  }
});

test('Se descartan entradas incoherentes y solo se consideran capacidades disponibles', () => {
  for (const d of [NaN,-1,0,Infinity,30001]) assert.throws(()=>study(d), RangeError);
  assert.throws(()=>study(6000,{start:20}), RangeError);
  assert.throws(()=>study(6000,{efficiency:0}), RangeError);
  const input = {demandWh:6000,start:100,reserve:20,efficiency:90};
  assert.equal(nightStudy(input,[16000,5120]).recommended,16000);
  assert.equal(nightStudy(input,[5120]).recommended,null);
});
