// Orthographic front views. Positions and sizes are relative to one another,
// not a measurement of the wall in the photograph.
export function layoutParts(layout, single) {
  if (single) return [{x: 0, y: 0, w: single.width, h: single.height}];
  const y = layout === 'y';
  return [
    {x: y ? -31.5 : 0, y: 23, w: 31, h: 46},
    {x: y ? 31.5 : 0, y: y ? 27 : 82.6, w: 40, h: 38},
    {x: 0, y: y ? 120.3 : 159.3, w: 46.4, h: 91.4},
  ];
}

export function bounds(parts) {
  const left = Math.min(...parts.map(p => p.x - p.w/2));
  const top = Math.min(...parts.map(p => p.y - p.h/2));
  const right = Math.max(...parts.map(p => p.x + p.w/2));
  const bottom = Math.max(...parts.map(p => p.y + p.h/2));
  return {left, top, right, bottom, width: right - left, height: bottom - top};
}

const clamp = (v, min, max) => Math.max(min, Math.min(v, max));

export function shift(parts, index, dx, dy, frame) {
  const moving = index < 0 ? parts : [parts[index]];
  const box = bounds(moving);
  const x = clamp(dx, -box.left, frame.width - box.right);
  const y = clamp(dy, -box.top, frame.height - box.bottom);
  for (const p of moving) {
    p.x += x;
    p.y += y;
  }
}

// Size is the fraction of the limiting photo dimension occupied by the group.
export function scaleParts(parts, percent, frame, center = false) {
  const box = bounds(parts);
  const factor = Math.min(frame.width/box.width, frame.height/box.height) * percent/100;
  const cx = box.left + box.width/2;
  const cy = box.top + box.height/2;
  for (const p of parts) {
    p.x = (p.x - cx) * factor + (center ? frame.width/2 : cx);
    p.y = (p.y - cy) * factor + (center ? frame.height/2 : cy);
    p.w *= factor;
    p.h *= factor;
  }
  shift(parts, -1, 0, 0, frame);
}

export function occupancy(parts, frame) {
  const {width, height} = bounds(parts);
  return Math.round(100 * Math.max(width/frame.width, height/frame.height));
}

export function drawAssembly(ctx, parts, images, layout) {
  ctx.save();
  if (parts.length === 3) {
    const [a, b, battery] = parts;
    const run = a.w * 0.24;
    const cross = (Math.max(a.y+a.h/2, b.y+b.h/2) + battery.y-battery.h/2)/2;
    ctx.beginPath();
    if (layout === 'y') {
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(a.x, cross);
      ctx.lineTo(b.x, cross);
      ctx.lineTo(b.x, b.y);
      ctx.moveTo(battery.x, battery.y);
      ctx.lineTo(battery.x, cross);
      ctx.lineTo((a.x+b.x)/2, cross);
    } else {
      for (const [first, second] of [[a,b], [b,battery]]) {
        const mid = (first.y + first.h/2 + second.y - second.h/2) / 2;
        ctx.moveTo(first.x, first.y);
        ctx.lineTo(first.x, mid);
        ctx.lineTo(second.x, mid);
        ctx.lineTo(second.x, second.y);
      }
    }
    for (const [color, width] of [['#8e999f',1], ['#c2c8ca',.94], ['#e9ebeb',.81]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = run * width;
      ctx.stroke();
    }
  }
  ctx.shadowColor = 'rgba(0, 14, 28, .36)';
  parts.forEach((p, i) => {
    const unit = Math.min(p.w,p.h);
    ctx.shadowOffsetX = unit * .026;
    ctx.shadowOffsetY = unit * .04;
    ctx.shadowBlur = unit * .055;
    ctx.drawImage(images[i], p.x - p.w/2, p.y - p.h/2, p.w, p.h);
  });
  ctx.restore();
}
