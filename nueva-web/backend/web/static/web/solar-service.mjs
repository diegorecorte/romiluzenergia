import {roof, solar} from './tools-model.mjs?v=3';
import {setupHub} from './service-viewer.mjs';

const hub = document.querySelector('.solar-hub');
const find = selector => hub.querySelector(selector);
const fields = find('#solar-inputs').elements;
const prices = find('#solar-prices').elements;
const count = find('#solar-count');
const selector = find('[data-panel-select]');
const {resources,panels} = JSON.parse(find('#solar-config').textContent);
const showModel = setupHub(hub);
const lang = document.documentElement.lang;
const number = new Intl.NumberFormat(lang,{maximumFractionDigits:3});
const money = new Intl.NumberFormat(lang,{style:'currency',currency:'EUR',maximumFractionDigits:0});
const fmt = value => number.format(value);
const label = input => input.selectedOptions[0].textContent;
const set = (key,value) => {find('[data-'+key+']').textContent = value;};
const plan = find('[data-plan]');
const contact = find('[data-contact]');
const backup = find('[data-backup]');
const backupURL = new URL(backup.href);
const whatsapp = find('[data-whatsapp]');
const whatsappURL = whatsapp.href;
let summary = '';
let manualCount = false;

function shape(type,attrs,parent=plan) {
  const el = document.createElementNS('http://www.w3.org/2000/svg',type);
  for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
  parent.append(el);
  return el;
}
function draw(layout,qty) {
  plan.replaceChildren();
  const scale = Math.min(646/layout.width,292/layout.height);
  const width = layout.width*scale, height = layout.height*scale;
  const x = (700-width)/2, y = (340-height)/2;
  const edge = layout.margin*scale;
  const pw = layout.panelWidth*scale, ph = layout.panelHeight*scale;
  const dx = pw+layout.gap*scale, dy = ph+layout.gap*scale;
  const left = 350-(layout.cols*dx-layout.gap*scale)/2;
  const top = 170-(layout.rows*dy-layout.gap*scale)/2;
  const surface = {x,y,width,height,rx:4};
  shape('rect',{...surface,y:y+8,fill:'#96583e'});
  shape('rect',{...surface,fill:'#e8ab85'});
  shape('rect',{...surface,fill:'url(#tiles)'});
  if (width>2*edge && height>2*edge) {
    shape('rect',{x:x+edge,y:y+edge,width:width-2*edge,height:height-2*edge,
      fill:'none',stroke:'#fff','stroke-width':2,'stroke-dasharray':'7 5'});
  }
  for (let i=0;i<layout.count;i++) {
    const group = shape('g',{transform:'translate('+(left+(i%layout.cols)*dx)+' '+(top+Math.floor(i/layout.cols)*dy)+')'});
    const active = i<qty;
    shape('rect',{width:pw,height:ph,rx:1,fill:active?'url(#glass)':'#ffffff35',stroke:'#edf7ff','stroke-width':1.4},group);
    if (!active) continue;
    const cols = pw<ph ? 6 : 12, rows = pw<ph ? 12 : 6;
    let grid = '';
    for(let k=1;k<cols;k++) grid+='M'+pw*k/cols+' 0v'+ph;
    for(let k=1;k<rows;k++) grid+='M0 '+ph*k/rows+'h'+pw;
    shape('path',{d:grid,stroke:'#d7ecff','stroke-width':.55,opacity:.6},group);
  }
}
function locationChanged() {
  const data = resources[fields.town.value];
  fields.yield.value = data?.yield ?? '';
  fields.yield.closest('details').open = !data;
  set('resource', data?.assumptions ?? '');
}
function update(event) {
  const source = event?.target;
  if (source===fields.town || !event) locationChanged();
  if (source===fields.yield) {
    fields.town.value='manual';
    set('resource','');
  }
  if (source===selector) fields.panel.value=selector.value;
  selector.value=fields.panel.value;
  for (const link of hub.querySelectorAll('[data-product]')) link.hidden = link.dataset.product!==selector.value;
  const panel=panels[fields.panel.value];
  set('panel-name',label(fields.panel));
  set('dimensions',fmt(panel.height)+' × '+fmt(panel.width)+' m');
  showModel(panel.asset,label(fields.panel));
  backupURL.searchParams.set('bateria',prices.battery.value);
  backup.href=backupURL.href;
  if (source===count) manualCount=true;
  else if (source===selector || source?.form===fields.panel.form) manualCount=false;

  const valid = fields.panel.form.checkValidity() && prices.buy.form.checkValidity();
  find('[data-error]').hidden=valid;
  find('[data-price-error]').hidden=valid;
  find('[data-empty]').hidden=true;
  find('[data-limited]').hidden=true;
  summary='';
  whatsapp.href=whatsappURL;
  set('quote','');
  if (!valid) {
    plan.replaceChildren();
    count.disabled=true;
    for (const key of ['count','max','target','kwp','energy','base','plus','direct','stored','area']) set(key,'—');
    for (const meter of hub.querySelectorAll('meter')) meter.value=0;
    return;
  }
  const input = Object.fromEntries(new FormData(fields.panel.form));
  const layout=roof(input,panel);
  const target=Math.ceil(input.consumption*1000/(input.yield*panel.watts));
  const qty=Math.min(layout.count,manualCount ? Number(count.value) : target);
  count.max=Math.max(1,layout.count);
  count.value=Math.max(1,qty);
  count.disabled=layout.count<2;
  set('area',fmt(layout.width)+' × '+fmt(layout.height)+' m');
  set('count',qty);
  set('max',layout.count);
  set('target',target);
  find('[data-empty]').hidden=layout.count>0;
  find('[data-limited]').hidden=!layout.count || target<=layout.count;
  draw(layout,qty);
  const energy=solar({...input,...Object.fromEntries(new FormData(prices.buy.form)),
      battery:Number(prices.battery.value)/1000,monthlyShares:resources[input.town]?.monthlyShares},
    {panels:qty,watts:panel.watts});
  const [base,plus]=energy.cases;
  set('kwp',fmt(energy.kwp)+' kWp');
  set('energy',fmt(energy.annualKWh)+' kWh');
  set('base',money.format(base.saving));
  set('plus',money.format(plus.saving));
  for (const [key,meter,scenario] of [['direct','base',base],['stored','plus',plus]]) {
    const share=scenario.selfKWh/input.consumption;
    find('[data-'+meter+'-bar]').value=share;
    set(key,fmt(scenario.selfKWh)+' kWh · '+Math.round(share*100)+' %');
  }
  if (!qty) return;
  summary=[
    find('h1').textContent+' · '+label(fields.town),
    fields.consumption.labels[0].firstChild.textContent.trim()+' · '+fmt(input.consumption),
    fmt(layout.width)+' × '+fmt(layout.height)+' m · '+qty+' × '+label(fields.panel),
    fmt(energy.kwp)+' kWp · '+fmt(energy.annualKWh)+' kWh',
    find('[data-saving-title]').textContent,
    find('[data-base]').previousElementSibling.textContent+' · '+money.format(base.saving),
    find('[data-plus]').previousElementSibling.textContent+' · '+label(prices.battery)+' · '+money.format(plus.saving)
  ].join('\n');
  set('quote',summary);
  whatsapp.href=whatsappURL+'?text='+encodeURIComponent(summary);
}
for (const form of [fields.panel.form,prices.buy.form]) {
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',update);
}
selector.addEventListener('change',update);
count.addEventListener('input',update);
contact.addEventListener('click',()=>{
  try {
    window.sessionStorage.removeItem('romiluz-solar');
    if (summary) {
      window.sessionStorage.setItem('romiluz-solar',summary);
      contact.hash='estudio-solar';
    } else contact.hash='';
  } catch { contact.hash=''; }
});
update();
