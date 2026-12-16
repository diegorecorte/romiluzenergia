const n=(d,k,min,max,def)=>{const v=Number(d[k]??def);if(!Number.isFinite(v)||v<min||v>max)throw Error('Revisa '+k+'.');return v;};
const astroN5 = {width:1.134, height:2.278, watts:595, name:'Astronergy ASTRO N5 · 595 Wp · 2,278 × 1,134 m'};
export function roof(d, panel=astroN5) {
  const width=n(d,'width',1,30), height=n(d,'height',1,30);
  const margin=n(d,'margin',.2,3,.5), gap=n(d,'gap',.01,.5,.02), planes=n(d,'planes',1,2,1);
  if (![1,2].includes(planes)) throw Error('Indica una o dos superficies.');
  const w=n(panel,'width',.5,3), h=n(panel,'height',.5,3), watts=n(panel,'watts',100,1000);
  const candidates=[['portrait',w,h],['landscape',h,w]].map(([orientation,panelWidth,panelHeight]) => {
    const fit=(size,side)=>Math.max(0, Math.floor((size-2*margin+gap+1e-10)/(side+gap)));
    const cols=fit(width,panelWidth), rows=fit(height,panelHeight);
    return {orientation,cols,rows,panelWidth,panelHeight,count:cols*rows*planes};
  });
  const choice=d.orientation==='auto'||!d.orientation
    ? candidates.reduce((a,b)=>b.count>a.count?b:a)
    : candidates.find(c=>c.orientation===d.orientation);
  if (!choice || choice.count>300) throw Error('Revisa la orientación o solicita un estudio para esta superficie.');
  return {...choice,width,height,margin,gap,planes,kwp:choice.count*watts/1000,panel:panel.name};
}
export function backup(d){const c=n(d,'capacity',.5,200),soc=n(d,'soc',0,100,80),reserve=n(d,'reserve',0,90,20),eff=n(d,'efficiency',50,100,90)/100,w=n(d,'watts',0,50000),inv=n(d,'inverter',.1,50,6),e=c*Math.max(0,(soc-reserve)/100)*eff,overloaded=w>inv*1000;return {usableKWh:+e.toFixed(3),watts:w,hours:w&&!overloaded?+(e/(w/1000)).toFixed(2):null,overloaded,socBelowReserve:soc<=reserve,zeroLoad:w===0};}
export function solar(d, system=null){
  const demand=n(d,'consumption',100,100000), y=n(d,'yield',400,2500);
  const watts=system ? n(system,'watts',100,1000) : 595;
  const qty=system ? n(system,'panels',0,300) : Math.ceil(demand/(y*.595));
  if(!Number.isInteger(qty)) throw Error('Revisa el número de paneles.');
  const kwp=qty*watts/1000,gen=kwp*y,buy=n(d,'buy',0,2),sell=n(d,'sell',0,1,0),share=n(d,'direct',0,100,35)/100,cap=n(d,'battery',0,100,10.24),eff=n(d,'efficiency',50,100,90)/100,cost=n(d,'cost',0,500000,0),extra=n(d,'batteryCost',0,500000,0),weights=d.monthlyShares||Array(12).fill(1/12);if(weights.length!==12||weights.some(x=>!Number.isFinite(x)||x<0)||Math.abs(weights.reduce((a,b)=>a+b,0)-1)>.01)throw Error('Perfil mensual no válido.');const cases=[false,true].map(battery=>{let own=0,exp=0,saving=0;for(const weight of weights){const pv=gen*weight,load=demand/12,direct=Math.min(load,pv*share),surplus=Math.max(0,pv-direct),stored=battery?Math.min(load-direct,surplus*eff,cap*.8*(365/12)*eff):0,self=direct+stored,exported=Math.max(0,surplus-(stored?stored/eff:0));own+=self;exp+=exported;saving+=self*buy+Math.min(exported*sell,Math.max(0,load-self)*buy);}const investment=cost+(battery?extra:0),known=cost>0&&(!battery||cap===0||extra>0);return {battery,selfKWh:+own.toFixed(1),exportKWh:+exp.toFixed(1),saving:+saving.toFixed(2),investment:known?investment:null,paybackYears:known&&saving>0?+(investment/saving).toFixed(1):null};});return {panels:qty,kwp:+kwp.toFixed(3),annualKWh:+gen.toFixed(1),cases};}
export function charge(d,s,p){const onboard=n(d,'onboard',1.4,22),available=n(d,'available',1.4,50),metres=n(d,'metres',0,200);if(!['single','three'].includes(d.supply))throw Error('Revisa el suministro.');const compatible=s.phases===1||d.supply==='three',kw=compatible?Math.min(onboard,available,s.kw,d.supply==='single'?7.4:22):0;return {compatible,kw:+kw.toFixed(2),metres,estimate:compatible&&p&&!d.civilWorks?+((p.equipment+p.installation+Math.max(0,metres-p.included)*p.extra)*(1+p.vat/100)).toFixed(2):null,excluded:!!d.civilWorks};}
export function bill(d,tariffs){const days=n(d,'days',1,366),kwh=['p1','p2','p3'].map(k=>n(d,k,0,50000,0)),power=['kw1','kw2'].map(k=>n(d,k,0,50,0)),current=n(d,'comparable',0,100000,0);return {days,kwh:+kwh.reduce((a,b)=>a+b,0).toFixed(2),results:tariffs.filter(t=>!!t.includes_taxes===!!d.taxes).map(t=>{const cost=kwh.reduce((a,v,i)=>a+v*t.energy[i],0)+days*power.reduce((a,v,i)=>a+v*t.power[i],0)+t.fee*days/(365/12);return {name:t.name,provider:t.provider,cost:+cost.toFixed(2),saving:d.confirmed&&current>0?+(current-cost).toFixed(2):null,url:t.url,conditions:t.conditions};}).sort((a,b)=>a.cost-b.cost)};}

export function manualTariff(d){const e=n(d,"manualEnergy",0,5);return {name:"Oferta introducida por ti",provider:"Comparación manual",energy:[e,e,e],power:[n(d,"manualPower1",0,5),n(d,"manualPower2",0,5)],fee:n(d,"manualFee",0,1000),includes_taxes:!!d.taxes,url:"",conditions:"Precios introducidos por el usuario, sin verificación de vigencia por ROMILUZ. Revisa todos los conceptos e impuestos de la oferta."};}

export function pricedSolar(d,p){let r=solar(d);if(!d.autoPrice||!p||r.panels<p.min||r.panels>p.max)return r;const v={...d};if(!v.cost)v.cost=(p.base+p.panel*r.panels)*(1+p.vat/100);if(!v.batteryCost)v.batteryCost=(p.batteryBase+p.batteryKWh*n(d,"battery",0,100,10.24))*(1+p.vat/100);return {...solar(v),priceReference:p.name};}

export function chargerSpec(row, variant) {
  if (row.slug === 'orbis-viaris-uni') {
    if (!['7.4','22'].includes(variant)) throw new RangeError('Variante ORBIS');
    return {kw: Number(variant), phases: variant === '7.4' ? 1 : 3};
  }
  if (row.slug === 'growatt-thor-11-22as') {
    if (!['11','22'].includes(variant)) throw new RangeError('Variante THOR');
    return {kw: Number(variant), phases: 3};
  }
  return row.spec;
}
