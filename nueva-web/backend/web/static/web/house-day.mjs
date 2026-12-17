// One 1.25 s interval per simulated hour, with a pauseable monotonic clock.
export function dayClock(paint, clock=performance) {
  const step = 1250;
  let timer, origin, elapsed=0, lastHour=-1, state='start';
  function tick() {
    elapsed = Math.min(24*step,clock.now()-origin);
    if (elapsed>=24*step) {
      state='end';
      paint(state,23);
      return;
    }
    const hour=Math.floor(elapsed/step);
    // Timers can wake just before an hour boundary. Don't repeat its render.
    if (hour!==lastHour) {
      lastHour=hour;
      paint(state,hour);
    }
    timer=setTimeout(tick, Math.max(1,Math.ceil(origin+(hour+1)*step-clock.now())));
  }
  function pause() {
    if (state!=='playing') return;
    clearTimeout(timer);
    elapsed=Math.min(24*step,clock.now()-origin);
    state='paused';
    paint(state,Math.min(23,Math.floor(elapsed/step)));
  }
  return {
    toggle() {
      if (state==='playing') return pause();
      if (state!=='paused') elapsed=0;
      state='playing';
      lastHour=-1;
      origin=clock.now()-elapsed;
      tick();
    },
    pause,
    seek(hour) {
      clearTimeout(timer);
      elapsed=hour*step;
      state='paused';
      paint(state,hour);
    },
    stop() {
      clearTimeout(timer);
      state='start';
      elapsed=0;
    },
    get state(){return state;}
  };
}

export function houseDay(root, hour, power, chooseHour, render) {
  const panel=root.querySelector('#house-day');
  const buttons=[...panel.querySelectorAll('[data-load]')];
  const hours=Array.from({length:24},()=>new Set());
  const instant=new Set();
  const sum=selection=>[...selection].reduce((w,el)=>w+Number(el.dataset.load),0)/1000;
  const ticks=hours.map(()=>{
    const tick=document.createElement('i');
    panel.querySelector('.day-ticks').append(tick);
    return tick;
  });
  const player=dayClock((_,value)=>chooseHour(value));
  let live=false;
  const selected=()=>live ? instant : hours[Number(hour.value)];
  for(const button of buttons){
    button.querySelector('small').textContent=power(Number(button.dataset.load)/1000);
    button.addEventListener('click',()=>{
      player.pause();
      const set=selected();
      if (set.has(button)) set.delete(button); else set.add(button);
      render();
    });
  }
  const clear=panel.querySelector('[data-clear-day]');
  const off=panel.querySelector('[data-clear-loads]');
  clear.addEventListener('click',()=>{
    player.pause();
    hours.forEach(set=>set.clear());
    render();
  });
  off.addEventListener('click',()=>{instant.clear();render();});
  for(const button of root.querySelectorAll('[data-day-play]')) button.addEventListener('click',()=>player.toggle());
  panel.querySelector('[data-day-reset]').addEventListener('click',()=>player.seek(0));
  hour.addEventListener('input',()=>player.seek(Number(hour.value)));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)player.pause();});
  function display(row,isPower) {
    live=isPower;
    const h=row.hour, running=player.state==='playing';
    const night=h<7||h>=19;
    const blocked=row.cut&&!live;
    const photo=root.querySelector('#energy-photo');
    photo.classList.toggle('lights-on',night&&row.home>0);
    photo.dataset.light=night?'night':h===7||h===18?'twilight':h===8||h===17?'golden':'day';
    root.dataset.playback=player.state;
    const time=String(h).padStart(2,'0')+':00';
    for (const clock of root.querySelectorAll('[data-day-clock]')) clock.textContent=time;
    for (const el of root.querySelectorAll('[data-play-label]')) el.hidden=player.state!==el.dataset.playLabel;
    root.querySelector('#energy-description').setAttribute('aria-live',running?'off':'polite');
    root.querySelector('#energy-scenario-context').setAttribute('aria-live',running?'off':'polite');
    ticks.forEach((tick,i)=>{
      tick.classList.toggle('scheduled',hours[i].size>0);
      tick.classList.toggle('current',i===h);
    });
    for(const button of buttons) {
      button.disabled=blocked;
      button.setAttribute('aria-pressed',String(!blocked&&selected().has(button)));
    }
    panel.querySelector('[data-house-load]').textContent=power(row.home);
    const note=blocked?'cut':live?(row.cut?'off':'power'):'hour';
    for(const el of panel.querySelectorAll('[data-load-note]')) el.hidden=el.dataset.loadNote!==note;
    clear.hidden=live||!hours.some(set=>set.size);
    off.hidden=!live||!instant.size;
  }
  return {player, display, loads:()=>hours.map(sum), instantKW:()=>sum(instant), clearInstant:()=>instant.clear()};
}
