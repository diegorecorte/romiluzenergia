import {chargingBalance,createMeter} from './charging-balance.mjs?v=3';

// A snapshot, separate from the 24-hour study. No domestic battery or backup.
export function housePower(panel, render, power, appliances) {
  const find = selector => panel.querySelector(selector);
  const fields = [...panel.querySelectorAll('input[type="range"]')];
  const meter = createMeter(render);
  let mode = 'mixed';
  function select(key, value) {
    for (const el of panel.querySelectorAll('[data-'+key+']')) el.hidden = el.dataset[key] !== value;
  }
  function read() {
    const values = {};
    for (const field of fields) {
      values[field.id.slice(3)] = field.valueAsNumber;
      const label = power(field.valueAsNumber);
      field.setAttribute('aria-valuetext',label);
      find('output[for="'+field.id+'"]').value = label;
    }
    values.home += appliances.instantKW();
    const balance = chargingBalance({...values,mode,phases:1,capacity:60,start:30});
    const result = meter.read(balance,values.contract,30);
    const off = result.state === 'tripped' || result.state === 'ready';
    const warning = result.state === 'overload';
    const reduced = mode === 'mixed' && result.car>0 && result.car<values.limit;
    const state = reduced ? 'reduced' : result.state;
    const status = off ? 'off' : warning ? 'warning' : 'online';
    panel.dataset.meter = status;
    select('state',state);
    select('icp',status);
    select('hint',mode);
    const excess = balance.grid-values.contract;
    find('[data-excess]').textContent = excess>.0005 ? '+'+power(excess) : '';
    find('[data-test-icp]').hidden = warning || off;
    find('[data-reduce-load]').hidden = !warning && state!=='tripped';
    find('[data-reset-icp]').hidden = state!=='ready';
    for (const button of panel.querySelectorAll('[data-charge]')) {
      button.setAttribute('aria-pressed',String(mode===button.dataset.charge));
    }
    for (const output of panel.querySelectorAll('[data-kw]')) {
      output.textContent = power(output.dataset.kw==='import' ? Math.max(0,result.grid) : result[output.dataset.kw]);
    }
    for (const [i,key] of ['solarCar','gridCar'].entries()) {
      find('.hp-bar').children[i].style.width = (result.car ? 100*result[key]/result.car : 0)+'%';
    }
    return {
      hour:12, pv:off ? 0 : values.pv, home:off ? 0 : values.home, car:result.car,
      gridImport:Math.max(0,result.grid), gridExport:Math.max(0,-result.grid),
      cut:off, charge:0, discharge:0
    };
  }
  panel.addEventListener('input',render);
  for (const button of panel.querySelectorAll('[data-charge]')) {
    button.addEventListener('click',()=>{mode=button.dataset.charge; render();});
  }
  function start(test) {
    meter.stop();
    appliances.clearInstant();
    mode = test ? 'fixed' : 'mixed';
    for (const field of fields) field.value=field.defaultValue;
    if (test) find('#hp-pv').value=0;
    render();
  }
  find('[data-test-icp]').addEventListener('click',()=>{
    start(true);
    find('[data-reduce-load]').focus({preventScroll:true});
  });
  find('[data-restart]').addEventListener('click',()=>start(false));
  find('[data-reduce-load]').addEventListener('click',()=>{
    // Keep the contract unchanged. Stop the EV drawing grid power and reduce the home load.
    mode='solar';
    appliances.clearInstant();
    find('#hp-home').value=Math.min(find('#hp-home').valueAsNumber,.7);
    render();
    find(panel.dataset.meter==='off'?'[data-reset-icp]':'[data-test-icp]').focus({preventScroll:true});
  });
  find('[data-reset-icp]').addEventListener('click',()=>{
    meter.reset();
    render();
    find('[data-test-icp]').focus({preventScroll:true});
  });
  return {read,stop:meter.stop};
}
