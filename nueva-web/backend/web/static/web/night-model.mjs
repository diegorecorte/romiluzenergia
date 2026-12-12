// One night, 20:00–08:00, with no PV input and constant household consumption.
// Use integer Wh and whole percentages for comparisons at the reserve boundary.
export function nightStudy({demandWh, start, reserve, efficiency}, capacities) {
  if (![demandWh, start, reserve, efficiency].every(Number.isInteger) ||
      demandWh < 1 || demandWh > 30000 || start > 100 || reserve < 0 ||
      start <= reserve || efficiency < 1 || efficiency > 100 ||
      !capacities.length || capacities.some(c => !Number.isInteger(c) || c <= 0 || c > 200000)) {
    throw new RangeError('Invalid battery inputs');
  }
  const fraction = (start - reserve) * efficiency;
  const minimumWh = Math.ceil(demandWh * 10000 / fraction);
  const options = capacities.map(capacity => {
    const usable = capacity * fraction / 10000;
    const delivered = Math.min(demandWh, usable);
    const coverage = delivered / demandWh;
    const enough = capacity >= minimumWh;
    const end = enough ? Math.max(reserve, start - 10000 * demandWh / (efficiency * capacity)) : reserve;
    return {capacity, enough, coverage, end, delivered, grid: demandWh - delivered,
      reserveMinute: enough ? null : Math.floor(coverage * 720)};
  });
  const sufficient = options.filter(option => option.enough);
  const recommended = sufficient.length ? Math.min(...sufficient.map(o => o.capacity)) : null;
  return {minimumWh, recommended, options};
}
