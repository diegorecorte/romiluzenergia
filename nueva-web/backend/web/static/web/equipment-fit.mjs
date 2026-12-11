// Centimetres as hundredths to preserve exact matches such as 24.45 cm.
export function readSize(text) {
  const clean = text.trim().replace(',', '.');
  if (!clean) return null;
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(clean)) return NaN;
  const n = Math.round(Number(clean) * 100);
  return n > 0 && Number.isSafeInteger(n) ? n : NaN;
}

export function compareSize(space, equipment) {
  if (space.some(Number.isNaN) || !space[0] || !space[1]) return null;
  const gaps = equipment.map((value, i) => space[i] == null ? null : space[i] - value);
  let state = gaps[2] == null ? 'front' : 'inside';
  if (gaps.includes(0)) state = 'flush';
  if (gaps.some(gap => gap < 0)) state = 'short';
  return {state, gaps};
}
