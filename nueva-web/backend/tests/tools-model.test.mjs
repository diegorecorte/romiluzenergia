import {test} from 'node:test';import assert from 'node:assert/strict';import {roof,backup,solar,charge,bill,pricedSolar} from '../web/static/web/tools-model.mjs';
test('La distribución cabe en la cubierta y respeta márgenes',()=>{const r=roof({width:7,height:5,margin:.5,gap:.02,orientation:'auto',planes:2});assert.equal(r.count,r.cols*r.rows*2);assert.ok(r.cols*r.panelWidth+(r.cols-1)*r.gap<=6);assert.ok(r.rows*r.panelHeight+(r.rows-1)*r.gap<=4);assert.equal(roof({width:1,height:1}).count,0);});
test('La autonomía respeta reserva, cero consumo y potencia del inversor',()=>{assert.equal(backup({capacity:10,soc:80,reserve:20,efficiency:90,watts:300,inverter:6}).hours,18);assert.equal(backup({capacity:10,soc:10,reserve:20,watts:100}).hours,0);assert.equal(backup({capacity:10,watts:0}).hours,null);assert.ok(backup({capacity:10,watts:7000,inverter:6}).overloaded);});
test('Ahorro limitado por consumo y amortización pendiente sin presupuesto',()=>{const r=solar({consumption:3600,yield:1733.63,buy:.2,sell:.1,battery:10.24});assert.equal(r.panels,4);for(const c of r.cases){assert.ok(c.saving<=720);assert.ok(c.selfKWh<=3600);assert.equal(c.paybackYears,null);}assert.ok(r.cases[1].selfKWh>=r.cases[0].selfKWh);});
test('Recarga respeta fases, coche, distancia e IVA y no inventa precios',()=>{const d={onboard:7.4,available:4.6,metres:10,supply:'single'};assert.equal(charge(d,{kw:7.4,phases:1}).kw,4.6);assert.equal(charge(d,{kw:22,phases:3}).compatible,false);assert.equal(charge(d,{kw:7.4,phases:1}).estimate,null);assert.equal(charge(d,{kw:7.4,phases:1},{equipment:500,installation:200,included:5,extra:10,vat:21}).estimate,907.5);});
test('Factura compara misma base de impuestos y deja ahorro sin confirmar en blanco',()=>{const t={name:'Test',provider:'Test',energy:[.2,.15,.1],power:[.1,.02],fee:1,includes_taxes:false,url:'https://example.test',conditions:'Test'};const d={days:30,p1:100,p2:100,p3:100,kw1:4,kw2:4,comparable:100,taxes:false,confirmed:false};assert.equal(bill(d,[t]).results[0].saving,null);assert.equal(bill({...d,taxes:true},[t]).results.length,0);});
test('Se rechazan infinitos, números fuera de rango y superficies fraccionadas',()=>{for(const v of [-1,0,NaN,Infinity])assert.throws(()=>solar({consumption:v,yield:1700,buy:.2}));assert.throws(()=>roof({width:7,height:5,planes:1.5}));});

test('Precios solares solo bajo referencia elegida y dentro del rango',()=>{const d={consumption:3600,yield:1733.63,buy:.2,battery:10,autoPrice:true};const p={name:'Test',base:1000,panel:200,batteryBase:100,batteryKWh:100,vat:21,min:2,max:20};assert.equal(pricedSolar(d,p).cases[0].investment,2178);assert.equal(pricedSolar(d,p).cases[1].investment,3509);assert.equal(pricedSolar({...d,autoPrice:false},p).cases[0].investment,null);assert.equal(pricedSolar(d,{...p,max:3}).cases[0].investment,null);});

test('El panel seleccionado cambia tanto la geometría como la energía generada',()=>{
  const sizes={width:7,height:5,orientation:'auto'};
  const load={consumption:3600,yield:1733.63,buy:.2};
  const small={width:1.134,height:1.762,watts:455};
  assert.equal(roof(sizes).count,6);
  assert.equal(roof(sizes,small).count,10);
  assert.equal(roof(sizes,small).kwp,4.55);
  const study=solar(load,{panels:4,watts:455});
  assert.equal(study.kwp,1.82);
  assert.equal(study.annualKWh,3155.2);
  assert.ok(study.cases[0].saving<solar(load).cases[0].saving);
  assert.equal(roof({...sizes,width:1},small).count,0);
  assert.ok(solar(load,{panels:0,watts:455}).cases.every(result=>result.saving===0));
  assert.throws(()=>solar(load,{panels:1.5,watts:455}));
});
