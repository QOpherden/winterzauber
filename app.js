/* Leiser Winterzauber – Lautstärke-Szene für die Klasse.
   Es wird nur der Pegel gemessen, nichts aufgenommen, nichts verlässt das Gerät. */
(() => {
'use strict';

/* ================= Grundlagen ================= */
const W = 1280, CX = 640;
const NS = 'http://www.w3.org/2000/svg';
const params = new URLSearchParams(location.search);
const SPEED = Math.max(1, Number(params.get('speed')) || 1);   // nur zum Testen: ?speed=30
const $ = id => document.getElementById(id);
const S = $('scene'), M = $('mid'), O = $('over');

function el(tag, a, p) { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
function grp(p, a = {}) { return el('g', a, p); }
let seed = 11;
function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
const f1 = n => String(Math.round(n * 10) / 10);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function scallop(x0, x1, yFn, step, depth, bottom) {
  let d = `M${x0} ${bottom} L${x0} ${f1(yFn(x0))}`;
  for (let x = x0; x < x1; x += step) {
    const xe = Math.min(x + step, x1), xm = (x + xe) / 2;
    d += ` Q${f1(xm)} ${f1(yFn(xm) - depth * 2)} ${f1(xe)} ${f1(yFn(xe))}`;
  }
  return d + ` L${x1} ${bottom} Z`;
}
function starPts(cx, cy, R, r, n = 5, rot = -90) {
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? r : R;
    p.push(f1(cx + rr * Math.cos(a)) + ',' + f1(cy + rr * Math.sin(a)));
  }
  return p.join(' ');
}
function qpt(p0, p1, p2, t) { const u = 1 - t; return [u*u*p0[0] + 2*u*t*p1[0] + t*t*p2[0], u*u*p0[1] + 2*u*t*p1[1] + t*t*p2[1]]; }

/* Schneeflocken-Symbol */
(function () {
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3, c = Math.cos(a), s = Math.sin(a);
    d += `M0 0 L${f1(10*c)} ${f1(10*s)} `;
    for (const [r, l] of [[5.5, 3], [8, 2]]) {
      const bx = r*c, by = r*s;
      for (const sg of [1, -1]) { const b = a + sg * 0.75; d += `M${f1(bx)} ${f1(by)} L${f1(bx + l*Math.cos(b))} ${f1(by + l*Math.sin(b))} `; }
    }
  }
  $('flkPath').setAttribute('d', d);
})();

/* ================= Statische Szene ================= */
const TIERS = [  // top, bottom, halbe Breite, Bögen, außen, innen
  [400, 600, 215, 11, '#2C6851', '#3B8166'],
  [322, 515, 170, 9, '#317159', '#428D6D'],
  [252, 425, 125, 7, '#378062', '#4B9A76'],
  [188, 335, 84, 5, '#3E8A69', '#55A680'],
];
const lights = [];

function buildScene() {
  /* Mond, hängende Sterne, Funkeln */
  const moon = grp(S, { filter: 'url(#paper)' });
  el('circle', { cx: 1090, cy: 178, r: 52, fill: '#FFF0C2' }, moon);
  for (const [x, y, r] of [[1070, 160, 10], [1110, 196, 13], [1112, 152, 6], [1074, 204, 5]]) el('circle', { cx: x, cy: y, r, fill: '#F2DEA4' }, moon);

  const hang = [[150, 225, 26, '#F2B544'], [275, 172, 16, '#FFF8EC'], [975, 168, 19, '#F2B544'], [1200, 262, 27, '#FFF8EC']];
  const strings = grp(S);
  hang.forEach(([x, y, r]) => el('line', { x1: x, y1: 0, x2: x, y2: y - r, stroke: '#A07A5A', 'stroke-width': 1.3 }, strings));
  const hs = grp(S, { filter: 'url(#paper)' });
  hang.forEach(([x, y, r, c]) => {
    el('polygon', { points: starPts(x, y, r, r * 0.46), fill: c, 'stroke-linejoin': 'round' }, hs);
    el('polygon', { points: starPts(x, y, r * 0.66, r * 0.3), fill: 'none', stroke: c === '#F2B544' ? '#FFF3C4' : '#E2B866', 'stroke-width': 1.3, 'stroke-dasharray': '2.5 2.5' }, hs);
  });
  const spark = grp(S);
  for (const [x, y, r] of [[80, 130, 6], [390, 120, 5], [480, 200, 4], [820, 130, 6], [740, 215, 4], [1240, 150, 5], [360, 255, 4], [880, 255, 5]])
    el('polygon', { points: starPts(x, y, r, r * 0.3, 4), fill: '#FFF6D8', opacity: 0.9 }, spark);

  /* Berge */
  const mp = [[0,470],[85,395],[160,435],[267,330],[363,415],[459,350],[555,425],[640,375],[725,435],[832,335],[939,415],[1024,355],[1109,425],[1195,365],[1280,415]];
  const mg = grp(S, { filter: 'url(#paper)' });
  el('path', { d: 'M0 800 ' + mp.map(p => `L${p[0]} ${p[1]}`).join(' ') + ' L1280 800 Z', fill: '#C8C4DF' }, mg);
  for (let i = 1; i < mp.length - 1; i++) {
    const [px, py] = mp[i]; if (!(py < mp[i-1][1] && py < mp[i+1][1])) continue;
    const f = 0.34, L = [px + (mp[i-1][0]-px)*f, py + (mp[i-1][1]-py)*f], R = [px + (mp[i+1][0]-px)*f, py + (mp[i+1][1]-py)*f];
    const yb = (L[1] + R[1]) / 2;
    el('path', { d: `M${px} ${py} L${f1(R[0])} ${f1(R[1])} L${f1(px + (R[0]-px)*0.45)} ${f1(yb - 7)} L${f1(px + (R[0]-px)*0.05)} ${f1(yb + 5)} L${f1(px - (px-L[0])*0.45)} ${f1(yb - 8)} L${f1(L[0])} ${f1(L[1])} Z`, fill: '#FFFFFF' }, mg);
  }

  /* Hügel 1 mit Wald */
  const h1 = x => 505 + 26*Math.sin(x/140 + 1) + 10*Math.sin(x/53);
  el('path', { d: scallop(0, W, h1, 48, 5, 800), fill: '#EBC3B7' }, grp(S, { filter: 'url(#paper)' }));
  const fg = grp(S, { filter: 'url(#paper)' });
  for (let x = 15; x < W - 5; x += 30 + rnd()*28) {
    const b = h1(x) + 16, h = 40 + rnd()*36, w = h*0.4, c = rnd() < 0.5 ? '#5E8F79' : '#71A189';
    el('path', { d: `M${f1(x)} ${f1(b-h)} L${f1(x+w)} ${f1(b)} L${f1(x-w)} ${f1(b)} Z`, fill: c }, fg);
    el('path', { d: `M${f1(x)} ${f1(b-h)} L${f1(x+w*0.3)} ${f1(b-h*0.7)} L${f1(x+w*0.1)} ${f1(b-h*0.64)} L${f1(x-w*0.12)} ${f1(b-h*0.72)} L${f1(x-w*0.3)} ${f1(b-h*0.7)} Z`, fill: '#FFFFFF' }, fg);
  }

  /* Hügel 2 mit Dorf */
  const h2 = x => 568 + 20*Math.sin(x/170 + 2.2) + 9*Math.sin(x/61);
  el('path', { d: scallop(0, W, h2, 44, 5, 800), fill: '#B5D6C6' }, grp(S, { filter: 'url(#paper)' }));
  const vg = grp(S, { filter: 'url(#paper)' }), glowG = grp(S), smoke = grp(S, { filter: 'url(#paper)' });
  function house(x, w, wall, roof, lift) {
    const top = h2(x + w/2) - 38 - lift, bottom = 660, ov = 8, peak = top - w*0.55, H = top + 4 - peak;
    const cx = x + w*0.72, cTop = peak + H*0.3 - 16;
    el('rect', { x: f1(cx), y: f1(cTop), width: 11, height: 30, fill: '#8E5A48' }, vg);
    el('rect', { x: f1(cx - 2), y: f1(cTop - 4), width: 15, height: 6, fill: '#FFFFFF' }, vg);
    el('rect', { x, y: f1(top), width: w, height: f1(bottom - top), fill: wall }, vg);
    el('path', { d: `M${x-ov} ${f1(top+4)} L${f1(x+w/2)} ${f1(peak)} L${x+w+ov} ${f1(top+4)} Z`, fill: roof }, vg);
    const ys = peak + H*0.55, k = (ys - peak) / H, xl = x + w/2 - (w/2 + ov)*k, xr = x + w/2 + (w/2 + ov)*k;
    let d = `M${f1(x+w/2)} ${f1(peak-4)} L${f1(xr+3)} ${f1(ys)}`; const n = 4, st = (xr - xl + 6) / n;
    for (let i = 0; i < n; i++) { const a = xr + 3 - st*i, b = a - st; d += ` Q${f1((a+b)/2)} ${f1(ys+9)} ${f1(b)} ${f1(ys)}`; }
    el('path', { d: d + ' Z', fill: '#FFFFFF' }, vg);
    const ww = Math.min(17, w*0.28), wy = top + 14;
    for (const wx of (w > 60 ? [x + w*0.2, x + w*0.6] : [x + w/2 - ww/2])) {
      el('rect', { x: f1(wx), y: f1(wy), width: f1(ww), height: f1(ww*1.15), rx: 2, fill: '#FFD97A', stroke: '#7B5A3A', 'stroke-width': 1.5 }, vg);
      el('path', { d: `M${f1(wx+ww/2)} ${f1(wy)} V${f1(wy+ww*1.15)} M${f1(wx)} ${f1(wy+ww*0.55)} H${f1(wx+ww)}`, stroke: '#C98A3A', 'stroke-width': 1.3 }, vg);
      el('circle', { cx: f1(wx + ww/2), cy: f1(wy + ww*0.6), r: 26, fill: 'url(#warm)' }, glowG);
    }
    [[6, -12, 6], [12, -28, 8], [21, -48, 10]].forEach(([dx, dy, r]) => el('circle', { cx: f1(cx + dx), cy: f1(cTop + dy), r, fill: '#F3EDE6' }, smoke));
  }
  house(48, 64, '#D9534F', '#7B3F35', 0);
  house(126, 52, '#F4E3C9', '#5C4A6E', 10);
  house(192, 70, '#7FA7C9', '#7B3F35', 4);
  house(905, 60, '#F2B544', '#7B3F35', 6);
  house(1085, 56, '#F4E3C9', '#7B3F35', 0);
  house(1160, 70, '#D9534F', '#5C4A6E', 12);
  (function church() {
    const x = 985, w = 70, top = h2(x + w/2) - 50, bottom = 660;
    el('rect', { x: x + 22, y: top - 80, width: 26, height: 90, fill: '#F4E3C9' }, vg);
    el('path', { d: `M${x+18} ${top-78} L${x+35} ${top-128} L${x+52} ${top-78} Z`, fill: '#5C4A6E' }, vg);
    el('path', { d: `M${x+35} ${top-132} L${x+44} ${top-103} Q${x+39} ${top-98} ${x+35} ${top-103} Q${x+31} ${top-98} ${x+26} ${top-103} Z`, fill: '#FFFFFF' }, vg);
    el('polygon', { points: starPts(x + 35, top - 140, 7, 3), fill: 'url(#gold)' }, vg);
    el('rect', { x, y: top, width: w, height: bottom - top, fill: '#C98BB0' }, vg);
    el('path', { d: `M${x-8} ${top+4} L${x+w/2} ${top-26} L${x+w+8} ${top+4} Z`, fill: '#FFFFFF' }, vg);
    el('circle', { cx: x + 35, cy: top - 55, r: 7, fill: '#FFD97A', stroke: '#7B5A3A', 'stroke-width': 1.5 }, vg);
    el('path', { d: `M${x+27} ${top+44} V${top+24} Q${x+35} ${top+12} ${x+43} ${top+24} V${top+44} Z`, fill: '#FFD97A', stroke: '#7B5A3A', 'stroke-width': 1.5 }, vg);
    el('circle', { cx: x + 35, cy: top + 30, r: 30, fill: 'url(#warm)' }, glowG);
  })();

  /* Vordere Schneeschicht */
  const yF = x => 626 + 9*Math.sin(x/190 + 0.5);
  el('path', { d: scallop(0, W, yF, 36, 7, 800), fill: '#FFFFFF' }, grp(S, { filter: 'url(#paper)' }));

  /* Schneemann */
  (function snowman() {
    const g = grp(S, { filter: 'url(#paper)' }), x = 270;
    el('ellipse', { cx: x, cy: 690, rx: 80, ry: 16, fill: '#FFFFFF' }, g);
    el('path', { d: `M${x-30} 590 Q${x-62} 570 ${x-84} 546 M${x-70} 560 L${x-84} 562 M${x+30} 590 Q${x+60} 566 ${x+78} 538 M${x+66} 556 L${x+80} 552`, fill: 'none', stroke: '#7A5236', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
    el('circle', { cx: x, cy: 650, r: 48, fill: 'url(#snowball)' }, g);
    el('circle', { cx: x, cy: 583, r: 35, fill: 'url(#snowball)' }, g);
    el('circle', { cx: x, cy: 531, r: 26, fill: 'url(#snowball)' }, g);
    el('path', { d: `M${x-26} 556 Q${x} 568 ${x+26} 556 L${x+27} 566 Q${x} 578 ${x-27} 566 Z`, fill: '#D9534F' }, g);
    el('path', { d: `M${x+10} 566 L${x+20} 604 L${x+34} 600 L${x+24} 564 Z`, fill: '#D9534F' }, g);
    el('path', { d: `M${x-16} 559 L${x-12} 568 M${x-4} 561 L${x} 571 M${x+8} 561 L${x+12} 570 M${x+18} 584 L${x+30} 581 M${x+21} 594 L${x+32} 591`, stroke: '#9CCFB8', 'stroke-width': 3 }, g);
    el('rect', { x: x - 30, y: 504, width: 60, height: 8, rx: 3, fill: '#3B3F55' }, g);
    el('rect', { x: x - 20, y: 470, width: 40, height: 38, rx: 4, fill: '#3B3F55' }, g);
    el('rect', { x: x - 20, y: 496, width: 40, height: 7, fill: '#D9534F' }, g);
    el('circle', { cx: x + 12, cy: 497, r: 6, fill: '#9CCFB8' }, g);
    for (const [dx, dy, r] of [[-9, 526, 3.6], [9, 526, 3.6], [0, 590, 4], [0, 606, 4], [0, 640, 4.5], [0, 660, 4.5]]) el('circle', { cx: x + dx, cy: dy, r, fill: '#33303A' }, g);
    el('path', { d: `M${x} 533 L${x+26} 538 L${x} 541 Z`, fill: '#F28C38' }, g);
    el('path', { d: `M${x-10} 545 Q${x} 551 ${x+10} 545`, fill: 'none', stroke: '#33303A', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-dasharray': '0.1 4' }, g);
  })();

  /* Weihnachtsbaum mit Lichterketten */
  el('ellipse', { cx: CX, cy: 660, rx: 175, ry: 22, fill: '#FFFFFF' }, grp(S, { filter: 'url(#paper)' }));
  el('rect', { x: CX - 20, y: 585, width: 40, height: 72, rx: 4, fill: '#8A5A3B' }, grp(S, { filter: 'url(#paper)' }));
  const lightCols = [['#FFD56B', 'gY'], ['#FF7A6E', 'gR'], ['#8AD4FF', 'gB'], ['#B8F08A', 'gG']];
  TIERS.forEach(([top, bottom, hw, bumps, outer, inner], ti) => {
    const g = grp(S, { filter: 'url(#paper)' });
    el('path', { d: tierPath(top + 7, bottom + 8, hw + 5, bumps), fill: '#FFFFFF' }, g);
    el('path', { d: tierPath(top, bottom, hw, bumps), fill: outer }, g);
    el('path', { d: tierPath(top + 20, bottom - 16, hw*0.78, bumps), fill: inner }, g);
    const y0 = top + (bottom - top)*0.66, w = hw*0.6;
    const P0 = [CX - w, y0 - 6], P1 = [CX, y0 + 46], P2 = [CX + w, y0 - 18];
    const lg = grp(S);
    el('path', { d: `M${f1(P0[0])} ${f1(P0[1])} Q${P1[0]} ${f1(P1[1])} ${f1(P2[0])} ${f1(P2[1])}`, fill: 'none', stroke: '#1F4536', 'stroke-width': 1.6 }, lg);
    const n = Math.round(w / 22);
    for (let i = 1; i < n; i++) {
      const [lx, ly] = qpt(P0, P1, P2, i / n), [c, gid] = lightCols[(i + ti) % 4];
      el('rect', { x: f1(lx - 2.5), y: f1(ly - 1), width: 5, height: 4, fill: '#2B3A32' }, lg);
      el('ellipse', { cx: f1(lx), cy: f1(ly + 7), rx: 3.6, ry: 5.4, fill: c }, lg);
      el('ellipse', { cx: f1(lx - 1.2), cy: f1(ly + 5.5), rx: 1.1, ry: 1.8, fill: '#fff', opacity: 0.8 }, lg);
      lights.push([lx, ly + 7, gid]);
    }
  });

  /* Geschenke und lauernder Kobold */
  gift(510, 590, 94, 74, '#D9534F', 'pDots', '#9CCFB8');
  (function lurker() {
    const g = grp(S, { filter: 'url(#paper)' }), x = 785, y = 584;
    el('path', { d: `M${x - 20} ${y - 4} L${x - 52} ${y - 22} L${x - 22} ${y + 10} Z`, fill: '#7DB55A' }, g);
    el('path', { d: `M${x + 20} ${y - 4} L${x + 52} ${y - 22} L${x + 22} ${y + 10} Z`, fill: '#7DB55A' }, g);
    el('path', { d: `M${x - 22} ${y - 2} L${x - 42} ${y - 14} L${x - 22} ${y + 6} Z M${x + 22} ${y - 2} L${x + 42} ${y - 14} L${x + 22} ${y + 6} Z`, fill: '#F2A7A0' }, g);
    el('circle', { cx: x, cy: y + 6, r: 24, fill: '#7DB55A' }, g);
    el('path', { d: `M${x - 26} ${y - 8} Q${x - 10} ${y - 70} ${x + 30} ${y - 58} Q${x + 14} ${y - 40} ${x + 26} ${y - 8} Z`, fill: '#D9534F' }, g);
    el('rect', { x: x - 28, y: y - 14, width: 56, height: 10, rx: 5, fill: '#FFF8EC' }, g);
    el('circle', { cx: x + 31, cy: y - 59, r: 7, fill: '#FFF8EC' }, g);
    for (const ex of [-9, 9]) {
      el('ellipse', { cx: x + ex, cy: y + 4, rx: 7, ry: 8, fill: '#FFFFFF' }, g);
      el('circle', { cx: x + ex - 3, cy: y + 5, r: 4, fill: '#2B2A33' }, g);
      el('circle', { cx: x + ex - 4.5, cy: y + 3, r: 1.4, fill: '#FFFFFF' }, g);
    }
    el('path', { d: `M${x - 16} ${y - 6} L${x - 3} ${y - 3} M${x + 16} ${y - 6} L${x + 3} ${y - 3}`, stroke: '#4E7A35', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
  })();
  gift(734, 602, 82, 60, '#9CCFB8', 'pStripes', '#D9534F');
  (function hands() {
    const g = grp(S, { filter: 'url(#paper)' });
    for (const hx of [756, 812]) {
      el('ellipse', { cx: hx, cy: 603, rx: 9, ry: 6, fill: '#7DB55A' }, g);
      el('path', { d: `M${hx - 4} 601 v5 M${hx} 600 v6 M${hx + 4} 601 v5`, stroke: '#4E7A35', 'stroke-width': 1.2 }, g);
    }
  })();
  gift(824, 628, 52, 40, '#F2B544', 'pDotsRed', '#D9534F');
  gift(435, 626, 56, 42, '#7FA7C9', 'pZig', '#FFF8EC');

  /* Schneeverwehungen vorne */
  const dr = grp(S, { filter: 'url(#paper)' });
  el('path', { d: scallop(0, 460, x => 705 + Math.pow(x/460, 2)*100, 34, 6, 820), fill: '#F2F7FB' }, dr);
  el('path', { d: scallop(820, W, x => 705 + Math.pow((W - x)/460, 2)*100, 34, 6, 820), fill: '#F2F7FB' }, dr);

  /* Wimpelkette */
  const bunt = grp(S, { filter: 'url(#paper)' });
  const B0 = [-30, 40], B1 = [CX, 100], B2 = [W + 30, 40];
  const cols = ['#D9534F', '#9CCFB8', '#F2B544', '#7FA7C9', '#F4E3C9', '#C98BB0'];
  const pats = [null, 'pDots', 'pStripes', 'pZig', 'pDotsRed', null];
  for (let i = 0, N = 23; i < N; i++) {
    const t = 0.03 + i * 0.94 / (N - 1), [px, py] = qpt(B0, B1, B2, t);
    const [qx, qy] = qpt(B0, B1, B2, t + 0.001), ang = Math.atan2(qy - py, qx - px) * 180 / Math.PI;
    const fgr = grp(bunt, { transform: `translate(${f1(px)} ${f1(py)}) rotate(${f1(ang + (rnd() - 0.5) * 6)})` });
    el('path', { d: 'M-24 0 L24 0 L0 52 Z', fill: cols[i % 6] }, fgr);
    if (pats[i % 6]) el('path', { d: 'M-24 0 L24 0 L0 52 Z', fill: `url(#${pats[i % 6]})` }, fgr);
    el('path', { d: 'M-24 0 L24 0 L24 5 L-24 5 Z', fill: '#000', opacity: 0.12 }, fgr);
  }
  el('path', { d: `M${B0[0]} ${B0[1]} Q${B1[0]} ${B1[1]} ${B2[0]} ${B2[1]}`, fill: 'none', stroke: '#8A5A3B', 'stroke-width': 2.4 }, S);
}

function tierPath(top, bottom, hw, bumps) {
  const h = bottom - top;
  let d = `M${CX} ${top} Q${f1(CX + hw*0.42)} ${f1(top + h*0.58)} ${f1(CX + hw)} ${bottom}`;
  const st = 2*hw / bumps;
  for (let i = 0; i < bumps; i++) { const a = CX + hw - st*i, b = a - st; d += ` Q${f1((a+b)/2)} ${f1(bottom + st*0.5)} ${f1(b)} ${bottom}`; }
  return d + ` Q${f1(CX - hw*0.42)} ${f1(top + h*0.58)} ${CX} ${top} Z`;
}

function gift(x, y, w, h, col, pat, rib) {
  const g = grp(S, { filter: 'url(#paper)' });
  el('rect', { x, y: y + 12, width: w, height: h - 12, fill: col }, g);
  if (pat) el('rect', { x, y: y + 12, width: w, height: h - 12, fill: `url(#${pat})` }, g);
  el('rect', { x: x - 4, y, width: w + 8, height: 16, rx: 2, fill: col }, g);
  el('rect', { x: x - 4, y: y + 13, width: w + 8, height: 4, fill: '#000', opacity: 0.12 }, g);
  el('rect', { x: x + w*0.5 - 6, y, width: 12, height: h, fill: rib }, g);
  el('rect', { x: x - 4, y: y + 4, width: w + 8, height: 8, fill: rib }, g);
  const bx = x + w*0.5;
  el('path', { d: `M${bx} ${y + 2} C${bx - 30} ${y - 22} ${bx - 26} ${y + 8} ${bx} ${y + 2} Z M${bx} ${y + 2} C${bx + 30} ${y - 22} ${bx + 26} ${y + 8} ${bx} ${y + 2} Z`, fill: rib }, g);
  el('path', { d: `M${bx - 3} ${y + 4} L${bx - 12} ${y + 22} M${bx + 3} ${y + 4} L${bx + 13} ${y + 20}`, stroke: rib, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
  el('circle', { cx: bx, cy: y + 3, r: 5, fill: rib }, g);
}

/* ================= Schmuckplätze am Baum ================= */
function halfWidthAt(y) {
  let best = -1;
  for (const [top, bottom, hw] of TIERS) {
    if (y < top + 26 || y > bottom - 12) continue;
    const h = bottom - top, dy = y - top;
    const t = (1.16 - Math.sqrt(1.3456 - 0.64 * dy / h)) / 0.32;
    best = Math.max(best, hw * (0.84 * t + 0.16 * t * t));
  }
  return best;
}
const SLOTS = (function () {
  const c = []; let row = 0;
  for (let y = 226; y <= 588; y += 26, row++) {
    const hw = halfWidthAt(y); if (hw < 0) continue;
    for (let x = CX - 212 + (row % 2 ? 15 : 0); x <= CX + 212; x += 30) if (Math.abs(x - CX) <= hw - 18) c.push([x, y]);
  }
  // Reihenfolge: jeweils der Platz, der am weitesten von allen bisherigen entfernt ist → Schmuck verteilt sich schön
  let cur = 0, bd = 1e9;
  c.forEach((p, i) => { const d = Math.hypot(p[0] - CX, p[1] - 560); if (d < bd) { bd = d; cur = i; } });
  const used = new Array(c.length).fill(false), md = new Array(c.length).fill(1e9), order = [];
  for (let k = 0; k < c.length; k++) {
    used[cur] = true; order.push(c[cur]);
    let nx = -1, nd = -1;
    for (let i = 0; i < c.length; i++) {
      if (used[i]) continue;
      md[i] = Math.min(md[i], Math.hypot(c[i][0] - c[cur][0], c[i][1] - c[cur][1]));
      if (md[i] > nd) { nd = md[i]; nx = i; }
    }
    if (nx < 0) break; cur = nx;
  }
  return order;
})();
const MAX_SLOTS = Math.min(80, SLOTS.length);

/* ================= Schmuck zeichnen ================= */
const OCOLS = ['#D9534F', '#7FA7C9', '#F2B544', '#9CCFB8', '#C98BB0'];
const OPATS = [null, 'pDots', 'pStripes', 'pZig'];
const OKINDS = ['ball', 'ball', 'star', 'ball', 'heart', 'bell', 'ball', 'cane', 'ball', 'bell', 'heart', 'ball', 'star'];

function drawOrn(g, i, s) {
  const kind = OKINDS[i % OKINDS.length], col = OCOLS[(i * 3) % 5], pat = OPATS[(i >> 1) % 4];
  const hook = (y) => el('path', { d: `M0 ${f1(y)} q-3 -5 0 -9`, fill: 'none', stroke: '#6B4A2A', 'stroke-width': 1.3 }, g);
  if (kind === 'ball') {
    const r = 15 * s;
    hook(-r - 4);
    el('rect', { x: -5, y: f1(-r - 5), width: 10, height: 7, rx: 1.5, fill: 'url(#gold)' }, g);
    el('circle', { r: f1(r), fill: col }, g);
    if (pat) el('circle', { r: f1(r), fill: `url(#${pat})` }, g);
    el('circle', { r: f1(r), fill: 'url(#shade)' }, g);
    el('circle', { r: f1(r), fill: 'url(#shine)' }, g);
  } else if (kind === 'star') {
    const r = 15 * s;
    hook(-r);
    el('polygon', { points: starPts(0, 0, r, r * 0.45), fill: 'url(#gold)', 'stroke-linejoin': 'round' }, g);
    el('polygon', { points: starPts(0, 0, r * 0.62, r * 0.28), fill: 'none', stroke: '#FFF6D0', 'stroke-width': 1.1, 'stroke-dasharray': '2 2' }, g);
  } else if (kind === 'heart') {
    const k = 1.15 * s, k2 = k * 0.7;
    hook(-8 * k);
    el('path', { d: `M0 ${f1(8*k)} C${f1(-15*k)} ${f1(-2*k)} ${f1(-10*k)} ${f1(-14*k)} 0 ${f1(-7*k)} C${f1(10*k)} ${f1(-14*k)} ${f1(15*k)} ${f1(-2*k)} 0 ${f1(8*k)} Z`, fill: '#D9534F' }, g);
    el('path', { d: `M0 ${f1(6*k2)} C${f1(-15*k2)} ${f1(-4*k2)} ${f1(-10*k2)} ${f1(-16*k2)} 0 ${f1(-9*k2)} C${f1(10*k2)} ${f1(-16*k2)} ${f1(15*k2)} ${f1(-4*k2)} 0 ${f1(6*k2)} Z`, fill: 'none', stroke: '#FFE3DC', 'stroke-width': 1.1, 'stroke-dasharray': '2 2' }, g);
  } else if (kind === 'bell') {
    const k = 1.05 * s;
    hook(-13 * k - 6);
    el('path', { d: `M${f1(-12*k)} ${f1(9*k)} Q${f1(-11*k)} ${f1(4*k)} ${f1(-9*k)} ${f1(-2*k)} Q${f1(-8*k)} ${f1(-13*k)} 0 ${f1(-13*k)} Q${f1(8*k)} ${f1(-13*k)} ${f1(9*k)} ${f1(-2*k)} Q${f1(11*k)} ${f1(4*k)} ${f1(12*k)} ${f1(9*k)} Z`, fill: 'url(#gold)' }, g);
    el('circle', { cy: f1(10*k), r: f1(3*k), fill: '#B8802A' }, g);
    el('path', { d: `M${f1(-7*k)} ${f1(-15*k)} q-6 -5 -1 -7 q4 0 8 6 q4 -6 8 -6 q5 2 -1 7 z`, fill: '#D9534F' }, g);
    el('path', { d: `M${f1(-4*k)} ${f1(-8*k)} Q${f1(-6*k)} 0 ${f1(-8*k)} ${f1(6*k)}`, fill: 'none', stroke: '#FFF6D0', 'stroke-width': 2, opacity: 0.8, 'stroke-linecap': 'round' }, g);
  } else {
    const cg = grp(g, { transform: `scale(${f1(s)})` });
    const d = 'M6 20 L6 -6 Q6 -16 -2 -16 Q-10 -16 -10 -8';
    el('path', { d, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 6.5, 'stroke-linecap': 'round' }, cg);
    el('path', { d, fill: 'none', stroke: '#D9534F', 'stroke-width': 6.5, 'stroke-dasharray': '4 4' }, cg);
  }
}

/* ================= Dynamische Ebenen ================= */
const topperG = grp(M, { filter: 'url(#paper)' });
const ornLayer = grp(M);
const driftG = grp(M, { filter: 'url(#paper)' });
el('path', { d: scallop(0, W, x => 806 + 6*Math.sin(x/150), 40, 6, 950), fill: '#FFFFFF' }, driftG);

function setTopper(lit) {
  topperG.innerHTML = '';
  if (lit) {
    el('polygon', { points: starPts(CX, 176, 48, 20), fill: 'url(#gold)', 'stroke-linejoin': 'round' }, topperG);
    el('polygon', { points: starPts(CX, 176, 31, 13), fill: '#FFE9A0', opacity: 0.75 }, topperG);
    el('polygon', { points: starPts(CX, 176, 40, 17), fill: 'none', stroke: '#FFF6D0', 'stroke-width': 1.4, 'stroke-dasharray': '3 3' }, topperG);
  } else {
    el('polygon', { points: starPts(CX, 176, 44, 19), fill: '#EFE4CC', 'stroke-linejoin': 'round' }, topperG);
    el('polygon', { points: starPts(CX, 176, 36, 16), fill: 'none', stroke: '#C9B48E', 'stroke-width': 1.4, 'stroke-dasharray': '3 3' }, topperG);
  }
}

/* Overlay: Lichterglühen, Sternglühen, Pssst-Blase, Kobold, Partikel, Schnee */
const glows = [];
const starGlow = el('circle', { cx: CX, cy: 176, r: 120, fill: 'url(#gStar)', opacity: 0 }, O);
const glowLayer = grp(O);

const bubble = grp(O, { opacity: 0 });
el('path', { d: 'M318 432 h120 a16 16 0 0 1 16 16 v28 a16 16 0 0 1 -16 16 h-84 l-30 22 l6 -22 h-12 a16 16 0 0 1 -16 -16 v-28 a16 16 0 0 1 16 -16 z', fill: '#FFF8EC', stroke: '#C9A47A', 'stroke-width': 2, filter: 'url(#drop)' }, bubble);
const bt = el('text', { x: 378, y: 470, 'text-anchor': 'middle', 'font-size': 26, fill: '#6B4532', class: 'svgtxt' }, bubble);
bt.textContent = 'Pssst …';

const stolenLayer = grp(O);
const kob = buildKobold();
const partLayer = grp(O);
const flakeLayer = grp(O);

function buildKobold() {
  const g = grp(O, { style: 'display:none' });
  const b = grp(g, { filter: 'url(#drop)' });
  const sack = grp(b);
  el('ellipse', { cx: -26, cy: -50, rx: 19, ry: 22, fill: '#B58A5A' }, sack);
  const loot = el('circle', { cx: -25, cy: -70, r: 8, fill: '#F2B544', style: 'display:none' }, sack);
  el('path', { d: 'M-36 -68 Q-26 -62 -16 -68 L-20 -74 Q-26 -71 -32 -74 Z', fill: '#8E6A42' }, sack);
  el('path', { d: 'M-32 -58 Q-28 -42 -38 -36', fill: 'none', stroke: '#8E6A42', 'stroke-width': 2 }, sack);
  const legL = grp(b), legR = grp(b);
  for (const [lg, x] of [[legL, -7], [legR, 7]]) {
    el('path', { d: `M${x} -26 L${x} -6`, stroke: '#4E7A35', 'stroke-width': 8, 'stroke-linecap': 'round' }, lg);
    el('ellipse', { cx: x + 4, cy: -3, rx: 10, ry: 5.5, fill: '#6B3F2A' }, lg);
  }
  el('ellipse', { cx: 0, cy: -44, rx: 20, ry: 23, fill: '#7DB55A' }, b);
  el('path', { d: 'M-19 -50 Q0 -56 19 -50 L21 -32 Q0 -18 -21 -32 Z', fill: '#D9534F' }, b);
  el('rect', { x: -20, y: -40, width: 40, height: 6, fill: '#6B3F2A' }, b);
  el('rect', { x: -4, y: -41.5, width: 8, height: 9, rx: 1.5, fill: 'url(#gold)' }, b);
  el('path', { d: 'M-16 -62 Q0 -50 14 -36', fill: 'none', stroke: '#8E6A42', 'stroke-width': 3 }, b);
  el('path', { d: 'M12 -54 Q26 -50 28 -38', fill: 'none', stroke: '#7DB55A', 'stroke-width': 7, 'stroke-linecap': 'round' }, b);
  const head = grp(b);
  el('path', { d: 'M-14 -86 L-44 -102 L-16 -74 Z M18 -86 L46 -102 L18 -74 Z', fill: '#7DB55A' }, head);
  el('path', { d: 'M-16 -84 L-36 -96 L-17 -78 Z M20 -84 L38 -96 L20 -78 Z', fill: '#F2A7A0' }, head);
  el('circle', { cx: 2, cy: -82, r: 21, fill: '#7DB55A' }, head);
  el('path', { d: 'M-20 -94 Q-8 -142 30 -130 Q14 -114 24 -94 Z', fill: '#D9534F' }, head);
  el('rect', { x: -21, y: -100, width: 46, height: 9, rx: 4.5, fill: '#FFF8EC' }, head);
  el('circle', { cx: 31, cy: -130, r: 6.5, fill: '#FFF8EC' }, head);
  for (const ex of [-5, 10]) {
    el('ellipse', { cx: ex, cy: -83, rx: 5.5, ry: 6.5, fill: '#FFFFFF' }, head);
    el('circle', { cx: ex + 2, cy: -82, r: 3.2, fill: '#2B2A33' }, head);
    el('circle', { cx: ex + 1, cy: -84, r: 1.1, fill: '#FFFFFF' }, head);
  }
  el('path', { d: 'M-12 -92 L-1 -89 M17 -92 L6 -89', stroke: '#4E7A35', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, head);
  el('ellipse', { cx: 4, cy: -75, rx: 4, ry: 3, fill: '#5E9446' }, head);
  const mouth = el('path', { d: '', fill: 'none', stroke: '#2B2A33', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, head);
  return { g, legL, legR, mouth, loot, active: false };
}
function kobFace(scared) {
  if (scared) { kob.mouth.setAttribute('d', 'M3 -70 a3.5 4.5 0 1 0 0.1 0'); kob.mouth.setAttribute('fill', '#2B2A33'); }
  else { kob.mouth.setAttribute('d', 'M-6 -70 Q3 -62 12 -70'); kob.mouth.setAttribute('fill', 'none'); }
}

/* Schneeflocken */
const flakes = [];
for (let i = 0; i < 170; i++) {
  const big = rnd() < 0.1, r = big ? 7 + rnd()*6 : 1.5 + rnd()*3.2;
  const e = big
    ? el('use', { href: '#flk', x: -r, y: -r, width: 2*r, height: 2*r, style: 'color:#FFFFFF' }, flakeLayer)
    : el('circle', { r: f1(r), fill: '#FFFFFF', stroke: 'rgba(70,100,130,.28)', 'stroke-width': 0.7 }, flakeLayer);
  flakes.push({ e, x: rnd()*1340 - 30, y: rnd()*820 - 20, v: 16 + r*6 + rnd()*12, a: 8 + rnd()*22, f: 0.3 + rnd()*0.8, ph: rnd()*6.3, rot: rnd()*360, big });
}

/* Partikel (Funkeln, Konfetti) */
const parts = [];
function spawnPart(x, y, vx, vy, col, shape, life, size, grav) {
  const e = shape === 'star'
    ? el('polygon', { points: starPts(0, 0, size, size * 0.45), fill: col }, partLayer)
    : el('rect', { x: -size/2, y: -size*0.3, width: size, height: size*0.6, fill: col }, partLayer);
  parts.push({ e, x, y, vx, vy, life, max: life, rot: rnd()*360, vr: (rnd() - 0.5)*600, grav, ph: rnd()*6.3 });
}
function sparkle(x, y) {
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2;
    spawnPart(x, y, Math.cos(a)*130, Math.sin(a)*130 - 40, i % 2 ? '#FFE27A' : '#FFFFFF', 'star', 0.8, 5, 120);
  }
}
function confetti() {
  const cs = ['#D9534F', '#F2B544', '#9CCFB8', '#7FA7C9', '#C98BB0', '#FFFFFF'];
  for (let i = 0; i < 150; i++) spawnPart(rnd()*W, -20 - rnd()*300, (rnd() - 0.5)*80, 60 + rnd()*90, cs[i % 6], i % 5 ? 'rect' : 'star', 7, 9 + rnd()*6, 60);
}

/* ================= Einstellungen ================= */
const DEF = { dur: 45, iv: 2, sens: 50, kob: 30, demo: false };
let cfg = Object.assign({}, DEF);
try { Object.assign(cfg, JSON.parse(localStorage.getItem('lwz-cfg') || '{}')); } catch (e) { /* ignorieren */ }
if (params.has('demo')) cfg.demo = true;
const saveCfg = () => { try { localStorage.setItem('lwz-cfg', JSON.stringify(cfg)); } catch (e) { /* ignorieren */ } };
const BAND = 12;     // Breite der „Pssst“-Zone über der Grenze
const BUFFER = 0.85; // Baum ist voll, wenn so viel der Zeit leise war

function planFor(dur, iv) {
  let slots = Math.max(1, Math.floor(dur * BUFFER / iv + 1e-9)), ivSec = iv * 60;
  if (slots > MAX_SLOTS) { slots = MAX_SLOTS; ivSec = dur * BUFFER * 60 / MAX_SLOTS; }
  return { slots, ivSec };
}
const fmtMin = m => (Math.round(m * 10) / 10).toString().replace('.5', '½').replace(/^0½/, '½').replace('.', ',');

/* ================= Mikrofon ================= */
const audio = { ctx: null, an: null, buf: null };
let micReady = false;
async function initMic() {
  if (micReady) return true;
  const msg = $('micMsg');
  if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    msg.textContent = 'Das Mikrofon funktioniert nur, wenn die App über eine sichere Adresse (https) geöffnet oder als Web-App installiert ist. Zum Ausprobieren gibt es den Testmodus.';
    msg.className = 'hint err'; return false;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') await ctx.resume();
    const an = ctx.createAnalyser(); an.fftSize = 2048;
    ctx.createMediaStreamSource(stream).connect(an);
    Object.assign(audio, { ctx, an, buf: new Float32Array(an.fftSize) });
    micReady = true;
    msg.textContent = 'Mikrofon ist an. Der Zeiger zeigt die aktuelle Lautstärke.';
    msg.className = 'hint';
    $('btnMic').textContent = 'Mikrofon ist an';
    return true;
  } catch (e) {
    msg.textContent = 'Kein Zugriff auf das Mikrofon. Bitte in den Browser-Einstellungen erlauben und neu laden.';
    msg.className = 'hint err'; return false;
  }
}
let demoLevel = 20;
function rawLevel() {
  if (cfg.demo) return demoLevel + (Math.random() - 0.5) * 4;
  if (!micReady) return 0;
  audio.an.getFloatTimeDomainData(audio.buf);
  let s = 0; for (let i = 0; i < audio.buf.length; i++) s += audio.buf[i] * audio.buf[i];
  const db = 20 * Math.log10(Math.sqrt(s / audio.buf.length) + 1e-9);
  return clamp((db + 75) * 100 / 60, 0, 100);   // -75 dB → 0, -15 dB → 100
}

/* ================= Spielzustand ================= */
const st = {
  running: false, paused: false, slots: 18, ivSec: 150, durSec: 2700,
  elapsed: 0, quiet: 0, level: 0, state: 'green', cand: 'green', candT: 0,
  loudRun: 0, snow: 0.15, stolen: 0, complete: false, shownCount: -1,
};
const ornEls = [];
const rank = s => ({ green: 0, yellow: 1, red: 2 })[s];
const countNow = () => Math.min(st.slots, Math.floor(st.quiet / st.ivSec + 1e-6));
const ornScale = () => st.slots <= 20 ? 1 : st.slots <= 30 ? 0.85 : st.slots <= 45 ? 0.72 : 0.6;

function makeOrnament(i, parent, animate) {
  const [x, y] = SLOTS[i];
  const g = el('g', { transform: `translate(${x} ${y})` }, parent);
  const inner = grp(g, { class: 'orn' + (animate ? ' pop' : ''), filter: 'url(#drop)' });
  drawOrn(inner, i, ornScale());
  return g;
}
function syncOrnaments(count) {
  for (let i = 0; i < st.slots; i++) {
    if (i < count && !ornEls[i]) { ornEls[i] = makeOrnament(i, ornLayer, true); sparkle(SLOTS[i][0], SLOTS[i][1]); }
    else if (i >= count && ornEls[i]) { ornEls[i].remove(); ornEls[i] = null; }
  }
}
function clearOrnaments() { ornEls.forEach(e => e && e.remove()); ornEls.length = 0; }

/* ================= Kobold-Ablauf ================= */
function startKobold() {
  const idx = countNow() - 1; if (idx < 0) return;
  const [sx, sy] = SLOTS[idx], fromLeft = sx < CX, dir = fromLeft ? 1 : -1;
  Object.assign(kob, { active: true, idx, sx, sy, dir, x: fromLeft ? -90 : W + 90, tx: sx + dir * 26, phase: 'in', pt: 0, clone: null });
  kob.loot.style.display = 'none';
  kobFace(false);
  kob.g.style.display = '';
}
function updateKobold(dt, t) {
  if (!kob.active) return;
  let walking = false, hop = 0;
  if (kob.phase === 'in') {
    if (!st.running || st.state === 'green' || st.paused) { kob.phase = 'flee'; kob.dir *= -1; kobFace(true); }
    else {
      const d = kob.tx - kob.x, step = 170 * dt;   // langsam genug, dass die Klasse ihn noch verscheuchen kann
      if (Math.abs(d) <= step) {
        kob.x = kob.tx; kob.phase = 'shake'; kob.pt = 0;
        // Schmuck vom Baum lösen
        if (ornEls[kob.idx]) { ornEls[kob.idx].remove(); ornEls[kob.idx] = null; }
        kob.clone = makeOrnament(kob.idx, stolenLayer, false);
        st.quiet = Math.min(st.quiet, kob.idx * st.ivSec);
        st.stolen++;
      } else { kob.x += Math.sign(d) * step; walking = true; }
    }
  } else if (kob.phase === 'shake') {
    kob.pt += dt;
    kob.clone.setAttribute('transform', `translate(${kob.sx} ${kob.sy}) rotate(${f1(Math.sin(kob.pt * 40) * 14)})`);
    if (kob.pt > 0.7) { kob.phase = 'drop'; kob.vy = 0; kob.oy = kob.sy; }
  } else if (kob.phase === 'drop') {
    kob.vy += 1500 * dt; kob.oy += kob.vy * dt;
    const target = 690 - 68;
    kob.clone.setAttribute('transform', `translate(${kob.sx} ${f1(Math.min(kob.oy, target))})`);
    if (kob.oy >= target) { kob.clone.remove(); kob.clone = null; kob.loot.style.display = ''; kob.loot.setAttribute('fill', OCOLS[(kob.idx * 3) % 5]); kob.phase = 'cheer'; kob.pt = 0; }
  } else if (kob.phase === 'cheer') {
    kob.pt += dt; hop = Math.abs(Math.sin(kob.pt * 10)) * 16;
    if (kob.pt > 0.8) { kob.phase = 'out'; kob.dir *= -1; }
  } else {
    kob.x += kob.dir * (kob.phase === 'flee' ? 430 : 360) * dt; walking = true;
    if (kob.x < -140 || kob.x > W + 140) { kob.active = false; kob.g.style.display = 'none'; }
  }
  const bob = walking ? -Math.abs(Math.sin(t * 14)) * 5 : -hop;
  kob.g.setAttribute('transform', `translate(${f1(kob.x)} ${f1(690 + bob)}) scale(${kob.dir} 1)`);
  const a = walking ? Math.sin(t * 14) * 28 : 0;
  kob.legL.setAttribute('transform', `rotate(${f1(a)} -7 -26)`);
  kob.legR.setAttribute('transform', `rotate(${f1(-a)} 7 -26)`);
}

/* ================= Anzeigen ================= */
function zoneGradient() {
  const a = cfg.sens, b = Math.min(100, cfg.sens + BAND);
  return `linear-gradient(to right, #8FCBB0 0 ${a}%, #F2C45A ${a}% ${b}%, #E0625C ${b}% 100%)`;
}
function paintBars() { for (const id of ['hudBar', 'setupBar', 'adjBar']) $(id).style.background = zoneGradient(); }
function buildDots() {
  const d = $('progressDots'); d.innerHTML = '';
  const rows = st.slots <= 20 ? Math.ceil(st.slots / 10) : st.slots <= 40 ? 2 : 4;
  d.style.setProperty('--cols', Math.ceil(st.slots / rows));
  d.style.setProperty('--dot', st.slots <= 20 ? '.78em' : st.slots <= 40 ? '.5em' : '.42em');
  for (let i = 0; i < st.slots; i++) d.appendChild(document.createElement('i'));
}
function updateProgressHud(count) {
  $('progText').textContent = `Schmuck: ${count} von ${st.slots}`;
  [...$('progressDots').children].forEach((e, i) => {
    e.className = i < count ? 'on' : '';
    e.style.background = i < count ? OCOLS[(i * 3) % 5] : '';
  });
}
function updateTimeHud() {
  const rem = Math.max(0, st.durSec - st.elapsed);
  $('timeText').textContent = rem >= 60 ? `Noch ${Math.ceil(rem / 60)} Min` : `Noch ${Math.ceil(rem)} Sek`;
}
let lastNextTxt = '', lastNextCls = '';
function updateNextTag() {
  const count = countNow();
  let txt, frac = 1, cls = '';
  if (count >= st.slots) { txt = 'Der Baum ist voll geschmückt!'; cls = 'full'; }
  else {
    const into = st.quiet - count * st.ivSec;
    const s = Math.ceil(Math.max(0, st.ivSec - into) / SPEED);
    const t = s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} Min` : `${s} s`;
    frac = into / st.ivSec;
    const waiting = st.paused || st.state !== 'green';
    txt = waiting ? `Schmuck wartet … noch ${t}` : `Nächstes Schmuckstück in ${t}`;
    if (waiting) cls = 'hold';
  }
  if (cls !== lastNextCls) { $('nextTag').className = 'paper ribbon ' + cls; lastNextCls = cls; }
  if (txt !== lastNextTxt) { $('nextText').textContent = txt; lastNextTxt = txt; }
  $('nextFill').style.width = (clamp(frac, 0, 1) * 100).toFixed(1) + '%';
}

let lastKobTxt = '';
function updateKobTimer() {
  const box = $('kobTimer');
  let show = cfg.kob > 0, txt = '', frac = 0;
  if (kob.active && ['in', 'shake', 'drop'].includes(kob.phase)) txt = 'Ein Kobold ist unterwegs! Schnell leise sein!';
  else if (kob.active && kob.phase !== 'flee') txt = 'Der Kobold hat ein Schmuckstück geklaut!';
  else if (kob.active || countNow() === 0) show = false;
  else {
    frac = 1 - st.loudRun / cfg.kob;
    txt = `Kobold kommt in ${Math.max(0, Math.ceil((cfg.kob - st.loudRun) / SPEED))} s`;
  }
  box.classList.toggle('hide', !show);
  box.classList.toggle('urgent', show && (kob.active || frac < 0.34));
  if (txt !== lastKobTxt) { $('kobText').textContent = txt; lastKobTxt = txt; }
  $('kobFill').style.width = (clamp(frac, 0, 1) * 100).toFixed(1) + '%';
}
let bannerTimer = 0;
function showBanner(text) {
  const b = $('banner'); b.textContent = text; b.classList.add('show');
  clearTimeout(bannerTimer); bannerTimer = setTimeout(() => b.classList.remove('show'), 5000);
}

/* ================= Ablauf ================= */
function startRun() {
  const p = planFor(cfg.dur, cfg.iv);
  Object.assign(st, { running: true, paused: false, adjusting: false, slots: p.slots, ivSec: p.ivSec, durSec: cfg.dur * 60,
    elapsed: 0, quiet: 0, state: 'green', cand: 'green', candT: 0, loudRun: 0, snow: 0.15, stolen: 0, complete: false, shownCount: -1 });
  clearOrnaments(); setTopper(false); starGlow.setAttribute('opacity', 0);
  kob.active = false; kob.g.style.display = 'none';
  stolenLayer.innerHTML = '';
  buildDots(); paintBars(); updateProgressHud(0); updateTimeHud();
  $('setup').classList.remove('show'); $('end').classList.remove('show'); $('rules').classList.remove('show');
  $('hud').classList.add('show'); $('hudTop').classList.add('show'); $('controls').classList.add('show');
  lastNextTxt = ''; lastNextCls = '-'; showPaused();
  $('demoPad').classList.toggle('show', cfg.demo);
  wake(true);
}
function finish(stopped) {
  st.running = false; st.paused = false;
  const count = countNow();
  $('hud').classList.remove('show'); $('hudTop').classList.remove('show'); $('controls').classList.remove('show');
  $('signLoud').classList.remove('show'); $('dim').classList.remove('on'); showPaused();
  let title, text;
  if (st.complete) { title = 'Wunderbar!'; text = 'Der Baum ist komplett geschmückt. Ihr wart super leise!'; }
  else if (stopped) { title = 'Beendet'; text = `${count} von ${st.slots} Schmuckstücken hängen am Baum.`; }
  else if (count >= st.slots * 0.6) { title = 'Gut gemacht!'; text = `${count} von ${st.slots} Schmuckstücken hängen am Baum.`; }
  else { title = 'Die Zeit ist um!'; text = `${count} von ${st.slots} Schmuckstücken hängen am Baum. Nächstes Mal schafft ihr noch mehr!`; }
  $('endTitle').textContent = title; $('endText').textContent = text;
  const stats = [`Leise Zeit: ${Math.round(st.quiet / 60)} Min`];
  if (cfg.kob > 0) stats.push(st.stolen === 1 ? 'Ein Kobold hat Schmuck geklaut' : st.stolen ? `Kobolde haben ${st.stolen}-mal Schmuck geklaut` : 'Kein Kobold hat etwas geklaut');
  $('endStats').innerHTML = ''; stats.forEach(s => { const li = document.createElement('li'); li.textContent = s; $('endStats').appendChild(li); });
  $('end').classList.add('show');
  if (st.complete) confetti();
  wake(false);
}
function togglePause() {
  if (!st.running || st.adjusting) return;
  st.paused = !st.paused;
  if (!st.paused) freshStart();
  showPaused();
}
// Nach Pause oder Anpassen fair neu anfangen: was vorher laut war, zählt nicht weiter
function freshStart() {
  st.state = 'green'; st.cand = 'green'; st.candT = 0; st.loudRun = 0;
  st.level = Math.min(st.level, cfg.sens - 5);
}
function showPaused() {
  const p = st.running && st.paused && !st.adjusting;
  $('signPause').classList.toggle('show', p);
  $('btnPause').classList.toggle('on', st.running && st.paused);
  $('pauseLabel').textContent = st.paused ? 'Weiter' : 'Pause';
  document.querySelector('#hud .meter').classList.toggle('off', st.running && st.paused);
}

/* Lautstärke während der Stunde anpassen – Fortschritt bleibt erhalten */
function openAdjust() {
  if (!st.running || st.adjusting) return;
  st.adjusting = true; st.wasPaused = st.paused; st.paused = true;
  showPaused();
  $('adjSens').value = cfg.sens; paintBars();
  $('adjMsg').textContent = 'Regler nach rechts = es darf lauter sein. Oder „Kalibrieren“, während alle leise sind.';
  $('adjMsg').className = 'hint';
  $('adjust').classList.add('show');
}
function closeAdjust() {
  if (!st.adjusting) return;
  st.adjusting = false; st.paused = st.wasPaused;
  freshStart();
  showPaused();
  $('adjust').classList.remove('show');
}

/* ================= Hauptschleife ================= */
let last = performance.now(), hudTick = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000), t = now / 1000; last = now;
  const sdt = dt * SPEED;

  // Lautstärke glätten
  const raw = rawLevel();
  st.level += (raw - st.level) * (1 - Math.exp(-dt / 0.6));

  let snowing = true;
  if (st.running && !st.paused) {
    st.elapsed += sdt;
    // Zustand mit Verzögerung wechseln, damit kurze Geräusche nicht zählen
    const c = st.level > cfg.sens + BAND ? 'red' : st.level > cfg.sens ? 'yellow' : 'green';
    if (c !== st.state) {
      if (c === st.cand) st.candT += dt; else { st.cand = c; st.candT = 0; }
      if (st.candT >= (rank(c) > rank(st.state) ? 0.8 : 1.5)) { st.state = c; st.candT = 0; }
    } else { st.cand = c; st.candT = 0; }

    if (st.state === 'green') {
      st.quiet = Math.min(st.quiet + sdt, st.slots * st.ivSec);
      st.snow = Math.min(1, st.snow + sdt / 480);
      st.loudRun = 0;
    } else if (st.state === 'red') {
      st.snow = Math.max(0, st.snow - sdt / 90);
      st.loudRun += sdt;
      if (cfg.kob > 0 && st.loudRun >= cfg.kob && !kob.active && countNow() > 0) { startKobold(); st.loudRun = 0; }
    }
    snowing = st.state === 'green';

    const count = countNow();
    if (count !== st.shownCount) { syncOrnaments(count); updateProgressHud(count); st.shownCount = count; }
    const full = count === st.slots;
    if (full && !st.complete) { st.complete = true; setTopper(true); confetti(); showBanner('Der Baum ist fertig geschmückt!'); }
    else if (!full && st.complete) { st.complete = false; setTopper(false); }
    if (st.elapsed >= st.durSec) finish(false);
  } else if (st.running && st.paused) {
    snowing = false;
  }

  const loud = st.running && !st.paused && st.state === 'red';
  $('signLoud').classList.toggle('show', loud);
  if (loud) updateKobTimer();
  if (st.running) updateNextTag();
  $('dim').classList.toggle('on', loud || (st.running && st.paused));
  bubble.setAttribute('opacity', st.running && !st.paused && st.state === 'yellow' ? 1 : 0);
  starGlow.setAttribute('opacity', st.complete ? f1(0.75 + 0.25 * Math.sin(t * 2)) : 0);

  // Schneehöhe
  const dy = -st.snow * 90;
  if (Math.abs((driftG._dy || 0) - dy) > 0.5) { driftG.setAttribute('transform', `translate(0 ${f1(dy)})`); driftG._dy = dy; }

  // Schneefall
  for (const f of flakes) {
    if (f.y > 830) {
      if (!snowing) continue;
      f.y = -20 - Math.random() * 200; f.x = Math.random() * 1340 - 30;
    }
    f.y += f.v * dt;
    const x = f.x + Math.sin(t * f.f + f.ph) * f.a;
    f.e.setAttribute('transform', `translate(${f1(x)} ${f1(f.y)})` + (f.big ? ` rotate(${Math.round(f.rot + t * 25)})` : ''));
  }

  // Lichter funkeln
  for (const g of glows) g.e.setAttribute('opacity', (g.base + (1 - g.base) * Math.abs(Math.sin(t * g.s + g.p))).toFixed(2));

  updateKobold(dt, t);

  // Partikel
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt; p.vy += p.grav * dt; p.x += (p.vx + Math.sin(t * 3 + p.ph) * 30) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    if (p.life <= 0 || p.y > 860) { p.e.remove(); parts.splice(i, 1); continue; }
    p.e.setAttribute('transform', `translate(${f1(p.x)} ${f1(p.y)}) rotate(${Math.round(p.rot)})`);
    p.e.setAttribute('opacity', f1(Math.min(1, p.life / 0.6)));
  }

  // Anzeigen
  const pos = clamp(st.level, 0, 100) + '%';
  $('hudNeedle').style.left = pos; $('setupNeedle').style.left = pos; $('adjNeedle').style.left = pos;
  if ((hudTick += dt) > 0.25) { hudTick = 0; if (st.running) updateTimeHud(); }

  requestAnimationFrame(frame);
}

/* ================= Bildschirm wach halten ================= */
let wakeLock = null;
async function wake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); }
    else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) { /* nicht unterstützt */ }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { if (st.running) wake(true); if (audio.ctx) audio.ctx.resume(); }
});

/* ================= Startbildschirm ================= */
function refreshSetup() {
  $('dur').value = cfg.dur; $('durOut').textContent = `${cfg.dur} Min`;
  $('sens').value = cfg.sens; $('demo').checked = cfg.demo;
  document.querySelectorAll('#presets button').forEach(b => b.classList.toggle('on', Number(b.dataset.min) === cfg.dur));
  document.querySelectorAll('#intervals button').forEach(b => b.classList.toggle('on', Number(b.dataset.iv) === cfg.iv));
  document.querySelectorAll('#kobolds button').forEach(b => b.classList.toggle('on', Number(b.dataset.kob) === cfg.kob));
  const p = planFor(cfg.dur, cfg.iv);
  const every = fmtMin(p.ivSec / 60);
  $('slotInfo').textContent = `→ ${p.slots} Schmuckstücke. Für ${p.ivSec / 60 === 1 ? 'jede Minute' : `je ${every} Minuten`} Ruhe kommt eines an den Baum. ` +
    `Voll ist er nach ${Math.round(p.slots * p.ivSec / 60)} leisen Minuten – so bleibt etwas Puffer.` +
    (p.ivSec / 60 !== cfg.iv ? ` (Mehr als ${MAX_SLOTS} passen nicht an den Baum, darum etwas seltener.)` : '');
  paintBars();
  $('demoPad').classList.toggle('show', cfg.demo);
  saveCfg();
}
document.querySelectorAll('#presets button').forEach(b => b.onclick = () => { cfg.dur = Number(b.dataset.min); refreshSetup(); });
document.querySelectorAll('#intervals button').forEach(b => b.onclick = () => { cfg.iv = Number(b.dataset.iv); refreshSetup(); });
document.querySelectorAll('#kobolds button').forEach(b => b.onclick = () => { cfg.kob = Number(b.dataset.kob); refreshSetup(); });
$('dur').oninput = e => { cfg.dur = Number(e.target.value); refreshSetup(); };
$('sens').oninput = e => { cfg.sens = Number(e.target.value); refreshSetup(); };
$('demo').onchange = e => { cfg.demo = e.target.checked; refreshSetup(); };
$('btnMic').onclick = () => { if (cfg.demo) { cfg.demo = false; refreshSetup(); } initMic(); };
async function calibrate(btn, msg) {
  if (!cfg.demo && !(await initMic())) return;
  let sum = 0, n = 0; const t0 = performance.now();
  btn.disabled = true;
  const iv = setInterval(() => {
    sum += st.level; n++;
    const left = Math.ceil(4 - (performance.now() - t0) / 1000);
    btn.textContent = `Bitte leise … ${Math.max(left, 0)}`;
    if (performance.now() - t0 > 4000) {
      clearInterval(iv); btn.disabled = false; btn.textContent = 'Kalibrieren';
      cfg.sens = clamp(Math.round(sum / n + 10), 15, 88); refreshSetup();
      $('adjSens').value = cfg.sens;
      msg.textContent = 'Fertig! Die Grenze liegt jetzt etwas über der gemessenen Ruhe.'; msg.className = 'hint';
    }
  }, 100);
}
$('btnCal').onclick = () => calibrate($('btnCal'), $('micMsg'));
$('adjCal').onclick = () => calibrate($('adjCal'), $('adjMsg'));
$('adjSens').oninput = e => { cfg.sens = Number(e.target.value); refreshSetup(); };
$('adjDone').onclick = closeAdjust;
$('btnAdjust').onclick = openAdjust;
/* Regeln anzeigen, bevor es losgeht */
function showRules() {
  const p = planFor(cfg.dur, cfg.iv), every = fmtMin(p.ivSec / 60);
  $('rulesSub').textContent = `Wir haben ${cfg.dur} Minuten Zeit.`;
  $('rLeise').textContent = `Solange es leise ist, schneit es. ${p.ivSec / 60 === 1 ? 'Für jede Minute' : `Für je ${every} Minuten`} Ruhe kommt ein neues Schmuckstück an den Baum.`;
  $('rZiel').textContent = `${p.slots} Schmuckstücke – dann leuchtet der Stern ganz oben!`;
  $('rKobRow').style.display = cfg.kob > 0 ? '' : 'none';
  $('rKob').textContent = `Bleibt es ${cfg.kob} Sekunden lang zu laut, kommt ein Kobold und klaut ein Schmuckstück. Werdet ihr vorher leise, läuft er weg!`;
  $('setup').classList.remove('show');
  $('rules').classList.add('show');
}
$('btnStart').onclick = async () => {
  if (!cfg.demo && !(await initMic())) return;
  showRules();
};
$('rulesBack').onclick = () => { $('rules').classList.remove('show'); $('setup').classList.add('show'); };
$('rulesGo').onclick = () => {
  if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
  startRun();
};
$('btnAgain').onclick = () => startRun();
$('btnSettings').onclick = () => { $('end').classList.remove('show'); $('setup').classList.add('show'); $('demoPad').classList.toggle('show', cfg.demo); };
$('btnPause').onclick = togglePause;
$('signPause').onclick = togglePause;
$('btnStop').onclick = () => { if (st.running) finish(true); };
const fsOk = document.fullscreenEnabled || document.webkitFullscreenEnabled;
if (!fsOk) $('btnFull').style.display = 'none';
$('btnFull').onclick = () => {
  const d = document;
  if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
  else { const r = d.documentElement; (r.requestFullscreen || r.webkitRequestFullscreen).call(r); }
};

/* Testmodus */
function setDemo(kind) {
  demoLevel = kind === 'quiet' ? Math.max(5, cfg.sens - 25) : kind === 'pssst' ? cfg.sens + BAND / 2 : Math.min(98, cfg.sens + BAND + 20);
  document.querySelectorAll('#demoPad button').forEach(b => b.classList.toggle('on', b.dataset.lvl === kind));
}
document.querySelectorAll('#demoPad button').forEach(b => b.onclick = () => setDemo(b.dataset.lvl));
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (e.code === 'Space') { e.preventDefault(); togglePause(); }
  if (cfg.demo && e.key === '1') setDemo('quiet');
  if (cfg.demo && e.key === '2') setDemo('pssst');
  if (cfg.demo && e.key === '3') setDemo('loud');
});

/* ================= Los ================= */
buildScene();
lights.forEach(([x, y, gid]) => glows.push({ e: el('circle', { cx: f1(x), cy: f1(y), r: 15, fill: `url(#${gid})` }, glowLayer), s: 1 + rnd()*2, p: rnd()*6.3, base: 0.3 }));
setTopper(false);
setDemo('quiet');
refreshSetup();
requestAnimationFrame(frame);

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  // Kommt eine neue Version, einmal neu laden – aber nie mitten in der Stunde.
  const hadSW = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadSW || reloaded || st.running) return;
    reloaded = true; location.reload();
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
    .then(reg => reg.update()).catch(() => {});
}
})();
