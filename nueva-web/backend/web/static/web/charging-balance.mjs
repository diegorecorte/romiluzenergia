// Instantaneous AC balance in watts. PV serves the household before the car.
// An independent household load can exceed the contract even with the EV paused.
export function chargingBalance({pv, home, contract, mode, limit, phases, capacity, start}) {
  const values = [pv, home, contract, limit, capacity, start];
  if (!values.every(Number.isFinite) || Math.min(...values) < 0 ||
      !contract || !capacity || start > 100 || ![1, 3].includes(phases) ||
      !['solar', 'mixed', 'fixed'].includes(mode)) throw new RangeError('Invalid charging scenario');

  const [solarW, homeW, contractW, limitW] = values.slice(0, 4).map(n => Math.round(n * 1000));
  const surplus = Math.max(0, solarW - homeW);
  // A fixed setpoint has no dynamic load balancing. The meter still sees total import.
  const allowance = mode === 'fixed' ? limitW :
    mode === 'solar' ? surplus : Math.max(0, solarW + contractW - homeW);
  const minimum = 230 * 6 * phases;
  const possible = Math.min(allowance, limitW);
  const carW = start >= 80 || possible < minimum ? 0 : possible;
  const fromSolar = Math.min(carW, surplus);
  const net = homeW + carW - solarW;
  let state;
  if (net > contractW) state = 'overload';
  else if (start >= 80) state = 'complete';
  else if (limitW < minimum) state = 'limited';
  else if (!carW) state = mode === 'solar' ? 'waiting' : 'paused';
  else if (net < 0) state = 'export';
  else state = carW === fromSolar ? 'sun' : 'mixed';

  const need = capacity * Math.max(0, 80 - start) / 100;
  const minutes = need === 0 ? 0 : carW ? Math.ceil(need * 60000 / (carW * .9)) : null;
  return {state, car: carW/1000, grid: net/1000, solarCar: fromSolar/1000,
    gridCar: (carW - fromSolar)/1000, minimum: minimum/1000, minutes,
    afterHour: Math.max(start, Math.min(80, start + carW * .09 / capacity))};
}

// Illustrative delay only. A real meter uses its own power/time curve.
// Keep the requested balance separate from the flow while disconnected.
export function createMeter(onTrip) {
  let timer = null;
  let tripped = false;
  let overload = false;
  function cancel() {
    clearTimeout(timer);
    timer = null;
  }
  return {
    read(balance, contract, start) {
      // Only imported power counts. Exported surplus cannot trip the ICP.
      overload = Math.round(balance.grid * 1000) > Math.round(contract * 1000);
      if (!overload) cancel();
      else if (!tripped && timer === null) {
        timer = setTimeout(() => {
          timer = null;
          tripped = true;
          onTrip();
        }, 3000);
      }
      if (!tripped) return balance;
      // Grid-tied PV without backup also stops feeding the home.
      return {...balance, state: overload ? 'tripped' : 'ready',
        pv: 0, home: 0, grid: 0, car: 0, solarCar: 0, gridCar: 0,
        minutes: start >= 80 ? 0 : null, afterHour: start};
    },
    stop() {
      cancel();
      overload = false;
      tripped = false;
    },
    reset() {
      if (!overload) tripped = false;
    },
  };
}
