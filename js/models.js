// Modèles 3D construits par le code. Le canon pointe à gauche, unités libres (remises à l'échelle ensuite).
const V = THREE; V.ColorManagement.legacyMode = false; V.ColorManagement.enabled = true;
const mat = (c, m, r) => new V.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
const bump = (k, r) => { const t = new V.CanvasTexture(grain(k)); t.wrapS = t.wrapT = V.RepeatWrapping; t.repeat.set(r, r); return t; };
const MAT = { metal: mat('#4a4f56', .92, .34), dark: mat('#212429', .25, .58), steel: mat('#c3c9ce', .98, .2), wood: mat('#6a4022', .05, .5), glass: new V.MeshStandardMaterial({ color: '#28407c', metalness: 1, roughness: .04 }), gold: mat('#d7a53f', .98, .24), rubber: mat('#17191c', .05, .85), smoke: new V.MeshPhysicalMaterial({ color: '#c9a27a', metalness: 0, roughness: .18, transparent: true, opacity: .42, clearcoat: 1, depthWrite: false }) };
MAT.dark.bumpMap = bump('poly', 1.6); MAT.dark.bumpScale = .012; MAT.metal.bumpMap = bump('brush', .5); MAT.metal.bumpScale = .006; MAT.steel.bumpMap = MAT.metal.bumpMap; MAT.steel.bumpScale = .004;
class Build {
  constructor(skin) { this.g = new V.Group(); this.m = { ...MAT, skin }; }
  add(geo, m, x = 0, y = 0, z = 0) { const o = new V.Mesh(geo, this.m[m]); o.position.set(x, y, z); o.userData.m = m; this.g.add(o); return o; }
  E(m, d, p, b = .045, z = 0, curve, holes) { // silhouette extrudée, biseautée, angles arrondis ; holes = découpes
    const smooth = a => new V.CatmullRomCurve3(pairs(a).map(q => new V.Vector3(q[0], q[1], 0)), true, 'centripetal').getPoints(a.length * 4).map(v => new V.Vector2(v.x, v.y));
    const s = curve ? new V.Shape(smooth(p)) : fillet(new V.Shape(), pairs(p), p.length > 40 ? .02 : .1); for (const h of holes || []) s.holes.push(new V.Path(smooth(h)));
    const e = new V.ExtrudeGeometry(s, { depth: Math.max(.01, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b * .7, bevelOffset: -b * .7, bevelSegments: 3, curveSegments: 10 }); e.translate(0, 0, -(d - 2 * b) / 2); return this.add(e, m, 0, 0, z);
  }
  C(m, x1, x2, y, r, r2 = r, z = 0) { const c = new V.CylinderGeometry(r, r2, Math.abs(x2 - x1), 22); c.rotateZ(Math.PI / 2); return this.add(c, m, (x1 + x2) / 2, y, z); }
  B(m, x, y, w, h, d, z = 0) { return this.add(new V.BoxGeometry(w, h, d), m, x, y, z); }
  guard(x, y, r = .3) { const t = new V.TorusGeometry(r, .045, 8, 18, Math.PI); t.rotateZ(Math.PI); t.scale(1.25, 1, 1); this.add(t, 'dark', x, y); this.E('metal', .1, [x - .06, y, x + .07, y, x + .02, y - .24, x - .07, y - .22], .02); }
  grip(x, y, h = 1.25, w = .56, d = .33, m = 'dark') { // poignée galbée avec stries
    this.E(m, d, [x, y, x + w, y, x + w + .1, y - h * .3, x + w + .3, y - h * .72, x + w + .46, y - h, x + .56, y - h - .1, x + .34, y - h * .68, x + .16, y - h * .42, x + .13, y - h * .2], .09, 0, 1); for (let i = 0; i < 6; i++) { const o = this.B('rubber', x + w * .72 + .06 + i * .05, y - h * .42 - i * h * .08, w * .55, .025, d + .015); o.rotation.z = -.12; }
  }
  screw(x, y, z, r = .06, m = 'steel') { for (const s of [1, -1]) { const c = new V.CylinderGeometry(r, r * 1.12, .03, 16); c.rotateX(Math.PI / 2); this.add(c, m, x, y, s * z); this.B('rubber', x, y, r * 1.5, .016, .012, s * (z + .014)); } }
  rail(x1, x2, y) { this.B('metal', (x1 + x2) / 2, y, x2 - x1, .06, .24); for (let x = x1 + .08; x < x2; x += .17) this.B('metal', x, y + .055, .09, .06, .26); }
}
function fillet(s, P, R) { // arrondit chaque angle d'un polygone
  const n = P.length, at = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.min(d, l * .32) / l; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  P.forEach((p, i) => { const a = at(p, P[(i + n - 1) % n], R), c = at(p, P[(i + 1) % n], R); i ? s.lineTo(a[0], a[1]) : s.moveTo(a[0], a[1]); s.quadraticCurveTo(p[0], p[1], c[0], c[1]); }); s.closePath(); return s;
}
const pairs = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const MODEL = {
  ak(b) { b.screw(-1.1, .1, .235); b.screw(1.5, .1, .235); b.screw(.1, .02, .235, .04); b.screw(2.05, .2, .215, .07); b.screw(4.4, -.7, .215, .05); b.B('steel', .35, .56, .75, .05, .475); for (let i = 0; i < 9; i++) b.B('metal', -.8 + i * .22, .94, .05, .04, .3); b.C('steel', -4.4, -1.9, .06, .035); b.add(new V.TorusGeometry(.09, .025, 8, 16), 'steel', -3.72, .1, 0);
    b.C('metal', -5, -1.4, .32, .085); b.C('metal', -5.15, -4.75, .32, .13); b.C('metal', -3.7, -1.3, .62, .1); b.E('metal', .16, [-4.45, .3, -4.05, .3, -4.15, .95, -4.35, .95]); b.B('metal', -3.72, .47, .16, .42, .2);
    b.E('skin', .52, [-3.35, .02, -1.35, -.08, -1.3, .74, -3.3, .72], .1); for (let i = 0; i < 3; i++) b.B('dark', -2.9 + i * .5, .62, .28, .07, .54);
    b.E('skin', .46, [-1.35, -.16, 1.65, -.2, 1.8, .1, 1.72, .5, 1.35, .74, -1.2, .8, -1.35, .7]); b.E('metal', .4, [-1.2, .74, 1.4, .7, 1.2, .9, -1.1, .93], .05); b.B('metal', -1, 1, .4, .16, .18); b.B('metal', .2, .5, 1, .13, .49); b.C('metal', -.15, .1, .5, .06, .06, .32); b.B('metal', .55, .12, 1.1, .09, .5);
    b.E('skin', .3, [-1.02, -.1, -.1, -.1, -.24, -.8, -.62, -1.55, -1.02, -2.12, -1.72, -1.72, -1.34, -1.12, -1.12, -.6], .05); for (const o of [-.45, -.85, -1.25]) { const q = b.B('metal', -.62 + o * .27, o, .62, .05, .33); q.rotation.z = .35; }
    b.guard(.42, -.18); b.grip(.74, -.13); b.E('skin', .42, [1.68, .52, 2.2, .53, 3, .5, 4.62, .36, 4.74, -.4, 4.76, -1.18, 4.42, -1.28, 3.5, -.82, 2.75, -.4, 2.2, -.2, 1.68, -.18], .13); b.B('metal', 4.76, -.46, .08, 1.4, .4);
  },
  m4(b, s) { b.screw(-.9, .3, .222, .05); b.screw(1.55, .3, .222, .06); b.screw(1.2, .02, .213, .045); b.B('steel', .1, .5, .7, .04, .47); b.C('steel', .75, .95, .42, .07, .07, .22); for (let i = 0; i < 5; i++) b.B('rubber', 4.68, .35 - i * .27, .03, .1, .4); b.E('metal', .5, [-.98, .0, -.75, .0, -.75, .1, -.98, .1], .02);
    if (s) { b.C('skin', -6.3, -3.85, .3, .23); b.C('metal', -6.4, -6.28, .3, .17); b.C('metal', -3.9, -3.75, .3, .25); b.C('metal', -3.8, -3, .3, .1); } else { b.C('metal', -4.8, -3, .3, .09); b.C('metal', -5.1, -4.7, .3, .14); }
    b.E('metal', .16, [-3.85, .3, -3.4, .3, -3.5, 1.02, -3.68, 1.02]); b.E('skin', .56, [-3.35, 0, -1.02, -.05, -1.02, .68, -3.35, .66], .12); if (!s) { b.rail(-3.2, -1.1, .72); b.rail(-3, -1.3, -.08); } else for (let i = 0; i < 5; i++) b.B('dark', -3 + i * .42, .33, .2, .1, .58);
    b.E('skin', .44, [-1.05, .12, 1.72, .12, 1.72, .62, 1.5, .72, -1.05, .72]); b.E('skin', .42, [-1, -.62, -.08, -.62, .02, -.12, 1.72, -.16, 1.75, .16, -1.02, .16]); b.rail(-1, 1.5, .78); b.E('metal', .2, [.9, .85, 1.45, .85, 1.4, 1.2, 1.05, 1.2]); b.B('dark', .1, .42, .75, .2, .46); b.B('metal', 1.4, .55, .3, .1, .3);
    b.E('dark', .28, [-.92, -.55, -.14, -.55, -.16, -1.2, -.32, -1.95, -1.1, -1.82, -.94, -1.15]); for (const y of [-.95, -1.3]) b.B('metal', -.56, y, .5, .05, .31);
    b.guard(.4, -.16); b.grip(.76, -.12, 1.2); b.C('metal', 1.7, 3.2, .36, .15); b.E('skin', .4, [2.6, .6, 3.1, .66, 4.5, .64, 4.62, .1, 4.62, -.98, 4.28, -1, 3.95, -.55, 3.3, -.08, 2.6, .04], .1, 0, 0, [[3.85, -.02, 4.36, 0, 4.4, -.55, 4.22, -.62]]); b.B('dark', 4.62, -.15, .09, 1.5, .38);
  },
  m4s(b) { MODEL.m4(b, 1); },
  awp(b) { b.screw(-2.3, .05, .262); b.screw(.75, -.1, .262); b.screw(2.6, -.1, .262, .05); b.B('rubber', 3.6, .5, 1.3, .08, .34); b.C('steel', -1.7, -1.6, .42, .2); for (let i = 0; i < 5; i++) b.B('rubber', 4.86, .3 - i * .32, .03, .12, .48); for (let i = 0; i < 6; i++) b.B('rubber', -2.2 + i * .22, -.2, .1, .1, .53); b.C('metal', -1.25, -1.05, 1.12, .24); b.C('metal', .95, 1.1, 1.12, .24);
    b.C('metal', -5.7, -1.8, .4, .09); b.C('metal', -5.95, -5.4, .4, .17); b.C('dark', -5.8, -5.72, .4, .18); b.C('metal', -2.1, 1.95, .42, .19);
    b.E('skin', .52, [-2.8, .02, -2.55, -.2, -.2, -.34, .95, -.36, 1.2, -.52, 1.36, -1.05, 1.52, -1.46, 2.06, -1.5, 2.18, -1.1, 2.3, -.84, 2.8, -.74, 4.4, -1.24, 4.75, -1.18, 4.75, .42, 4.4, .54, 2.95, .54, 2.5, .36, 1.95, .22, -2.8, .34], .13, 0, 0, [[2.05, -.02, 2.42, .08, 2.62, -.14, 2.5, -.46, 2.2, -.44]]); b.B('dark', 4.8, -.34, .12, 1.7, .5); for (let i = 0; i < 6; i++) b.B('rubber', 1.68 + i * .02, -.72 - i * .11, .34, .03, .535); b.B('rubber', 3.5, -.52, .5, .06, .53);
    b.E('dark', .32, [-.65, -.3, .35, -.3, .32, -.82, -.62, -.78]); b.guard(.78, -.32, .27);
    b.C('metal', -1.4, 1.35, 1.12, .17); b.C('dark', -2.15, -1.3, 1.12, .32, .2); b.C('dark', 1.15, 1.75, 1.12, .2, .26); b.C('glass', -2.18, -2.13, 1.12, .28); b.C('glass', 1.74, 1.78, 1.12, .22); b.B('metal', -.8, .78, .28, .5, .3); b.B('metal', .7, .78, .28, .5, .3); b.C('metal', -.1, .2, 1.38, .12); { const k = b.C('metal', 0, .3, 1.12, .12); k.rotation.y = Math.PI / 2; k.position.set(.05, 1.12, .2); }
    const h = b.C('steel', 0, .55, 0, .05); h.position.set(1.42, .22, .33); h.rotation.set(0, -1.1, -.5); b.add(new V.SphereGeometry(.1, 14, 10), 'dark', 1.55, .08, .56);
  },
  ssg(b) { b.screw(-2.1, .05, .212); b.screw(.75, .02, .212); b.screw(2.3, .15, .19, .05); for (let i = 0; i < 5; i++) b.B('rubber', -1.3 + i * .2, .12, .1, .12, .43);
    b.C('metal', -5.4, -1.6, .36, .075); b.C('metal', -5.5, -5.1, .36, .12); b.C('metal', -1.9, 1.6, .38, .16); b.E('skin', .42, [-2.5, -.02, -2.3, -.18, .9, -.28, 1.3, -.3, 1.75, -1.3, 2.25, -1.28, 2.1, -.3, 2.6, .02, 2.3, .3, -2.5, .3], .08);
    b.E('skin', .36, [2.1, .28, 4.45, .36, 4.45, .04, 2.6, .0, 2.1, -.05], .08); b.E('skin', .34, [2.1, -.36, 4.3, -.86, 4.45, -1.06, 4.45, -.72, 2.2, -.14], .06); b.E('skin', .36, [4.15, .36, 4.55, .36, 4.55, -1.1, 4.2, -.98], .06); b.B('dark', 4.6, -.36, .1, 1.45, .38);
    b.E('dark', .28, [-.5, -.24, .3, -.26, .28, -.72, -.46, -.68]); b.guard(.8, -.28, .26); b.C('metal', -1.1, 1.2, .95, .13); b.C('dark', -1.7, -1, .95, .24, .15); b.C('dark', 1.05, 1.55, .95, .15, .2); b.C('glass', -1.73, -1.68, .95, .21); b.B('metal', -.6, .68, .22, .4, .24); b.B('metal', .6, .68, .22, .4, .24); b.C('steel', -.1, .16, 1.13, .1); b.add(new V.SphereGeometry(.09, 14, 10), 'dark', 1.4, .2, .45); { const h = b.B('steel', 1.36, .28, .08, .08, .4, .28); h.rotation.z = .3; }
  },
  pistol(b, o) { // glissière, canon visible, carcasse sculptée
    const { l = -1.9, h = .66, sil, big, ham } = o, D = big ? .56 : .5, z = D / 2 + .004, my = (h + .1) / 2;
    b.E('skin', D, big ? [l + .1, .1, 1.5, .1, 1.62, .22, 1.62, h - .1, 1.5, h, l + .75, h, l, my + .04, l, .2] : [l + .06, .1, 1.5, .1, 1.6, .2, 1.6, h - .08, 1.5, h, l + .14, h, l, h - .14, l, .2], .07);
    b.C('metal', l - .1, l + .05, my, .12); b.C('rubber', l - .11, l - .08, my, .075); b.C('steel', l - .02, l + .06, .2, .05);
    b.B('rubber', -.1, h - .1, .72, .2, D + .006); b.B('steel', -.1, h - .1, .64, .13, D + .014); b.B('rubber', .2, h - .1, .03, .13, D + .02);
    for (let i = 0; i < 7; i++) { const q = b.B('rubber', .82 + i * .095, my, .032, h * .66, D + .008); q.rotation.z = -.12; } for (let i = 0; i < 4; i++) { const q = b.B('rubber', l + .34 + i * .095, my - .04, .03, h * .5, D + .008); q.rotation.z = -.12; }
    b.B('metal', l + .24, h + .05, .1, .12, .09); b.B('gold', l + .19, h + .07, .03, .05, .05); b.B('metal', 1.38, h + .055, .2, .13, .34); b.B('rubber', 1.38, h + .09, .22, .07, .09); if (big) for (let i = 0; i < 14; i++) b.B('metal', l + .9 + i * .13, h + .025, .07, .05, .2);
    b.E('dark', .42, [l + .14, .12, l + .14, -.08, l + .3, -.16, .1, -.18, .46, -.24, .6, -.42, .6, -.66, .72, -.86, .74, -1.08, .88, -1.28, .92, -1.5, 1.04, -1.84, 1.74, -1.9, 1.66, -1.5, 1.5, -.98, 1.4, -.6, 1.5, -.34, 1.82, -.16, 1.84, -.04, 1.56, .14], .08);
    b.E('dark', .16, [-.62, -.12, .66, -.12, .7, -.4, .58, -.72, .4, -.82, -.28, -.82, -.46, -.7, -.52, -.4], .04, 0, 0, [[-.38, -.24, .1, -.22, .5, -.26, .54, -.46, .36, -.68, -.2, -.69, -.36, -.52]]); b.E('metal', .1, [.12, -.18, .28, -.18, .24, -.4, .14, -.62, .06, -.6, .12, -.4], .025);
    for (let i = 0; i < 3; i++) b.B('rubber', l + .36 + i * .16, -.14, .07, .07, .3); b.E('skin', .455, [.86, -.6, 1.28, -.6, 1.36, -.98, 1.5, -1.5, 1.12, -1.52, .98, -1.24, .9, -.96], .035); b.screw(1.05, -.74, .23, .05); b.screw(1.3, -1.4, .23, .05);
    for (let i = 0; i < 9; i++) b.B('rubber', 1.44 + i * .03, -.72 - i * .11, .05, .045, .3); b.B('metal', .52, .0, .5, .08, .46); b.B('metal', .72, .03, .1, .13, .47); b.screw(-.35, -.02, .213, .05); b.E('metal', .38, [1, -1.86, 1.8, -1.92, 1.82, -2.02, .98, -1.97], .02);
    if (ham) b.E('metal', .14, [1.56, .18, 1.72, .22, 1.9, .5, 1.8, .6, 1.68, .42, 1.54, .34], .03);
    if (sil) { b.C('metal', l - .3, l, my, .12); b.C('skin', l - 2.3, l - .25, my, .25); for (const x of [l - .42, l - 2.16]) b.C('metal', x - .05, x + .05, my, .256); b.C('metal', l - 2.36, l - 2.28, my, .2); b.C('rubber', l - 2.38, l - 2.35, my, .09); }
  },
  glock(b) { MODEL.pistol(b, { l: -2 }); }, usp(b) { MODEL.pistol(b, { l: -1.9, sil: 1, ham: 1 }); }, deagle(b) { MODEL.pistol(b, { l: -2.7, h: .8, big: 1, ham: 1 }); },
  p250(b) { MODEL.pistol(b, { l: -1.7, h: .7, ham: 1 }); b.B('dark', -1.15, -.2, .8, .14, .34); b.B('metal', -1.15, -.29, .5, .06, .2); },
  famas(b) {
    b.C('metal', -5, -2.6, .1, .09); b.C('metal', -5.2, -4.6, .1, .14); for (const x of [-4.5, -4.35, -4.2, -4.05]) b.C('metal', x, x + .07, .1, .13);
    b.E('skin', .54, [-2.8, .3, -2.7, -.2, -1.2, -.3, -.9, -.45, .2, -.45, 1.3, -.42, 1.6, -.6, 4.35, -1, 4.6, -.9, 4.6, .42, 4.3, .56, -2.6, .5], .13); b.E('dark', .34, [-2.5, .48, -2.2, 1.15, -1.8, 1.32, 1.5, 1.32, 2, 1.1, 2.4, .5], .07, 0, 0, [[-1.9, .66, -1.75, 1.02, -1.4, 1.08, 1.2, 1.08, 1.6, .98, 1.75, .66]]); b.rail(-1.2, .9, 1.34);
    b.grip(-.62, -.42, 1.1); b.E('metal', .12, [-1.7, -.28, -1.6, -.28, -1.5, -1.02, -.3, -1.12, -.3, -1.02, -1.42, -.92], .02); b.E('dark', .28, [1.72, -.5, 2.5, -.6, 2.62, -1.4, 2.58, -2.05, 1.8, -1.95, 1.8, -1.3], .05); for (const y of [-1.05, -1.4, -1.72]) b.B('metal', 2.18, y, .6, .05, .31); b.B('dark', 2.9, .1, .9, .24, .56); b.B('steel', 2.9, .1, .8, .05, .57); b.B('dark', 4.66, -.25, .1, 1.4, .46); for (let i = 0; i < 5; i++) b.B('rubber', -2.3 + i * .24, .1, .12, .34, .555); b.screw(1.2, .2, .272, .06); b.screw(4.2, .2, .272, .06); b.screw(-.4, .2, .272, .05);
  },
  aug(b) {
    b.C('metal', -5, -2.2, .1, .09); b.C('metal', -5.25, -4.7, .1, .15); b.C('metal', -3.4, -1.4, .28, .06); b.E('dark', .3, [-2.5, 0, -2.1, 0, -2, -.5, -2.05, -1.15, -2.42, -1.18, -2.5, -.6], .08);
    b.E('skin', .56, [-1.9, .42, -1.85, -.12, -1.1, -.22, -.7, -.55, -.55, -1.2, -.1, -1.42, .3, -1.3, .42, -.8, .75, -.5, 1.5, -.5, 2.2, -.75, 4.3, -1.12, 4.6, -.95, 4.6, .3, 4.2, .52, 2.4, .56, 1.4, .46], .14, 0, 0, [[-.92, -.2, -.3, -.14, .02, -.3, -.06, -.72, -.36, -.72, -.52, -.42]]); b.E('metal', .4, [-1.7, .4, 1.6, .44, 1.3, .66, -1.6, .66], .06);
    b.E('dark', .3, [-1, .62, -.7, .62, -.55, 1, .75, 1, .9, .62, 1.2, .62, 1, 1.12, -.85, 1.12], .05); b.C('dark', -1.3, 1.25, 1.3, .2); b.C('dark', -1.55, -1.2, 1.3, .27, .21); b.C('dark', 1.1, 1.45, 1.3, .22, .26); b.C('glass', -1.58, -1.53, 1.3, .22); b.C('glass', 1.43, 1.47, 1.3, .19); b.C('metal', -.12, .12, 1.52, .1);
    b.E('smoke', .28, [1.55, -.5, 2.35, -.66, 2.5, -1.35, 2.38, -2.1, 1.55, -1.95, 1.65, -1.25], .06); for (let i = 0; i < 7; i++) { const c = b.C('gold', -.22, .22, 0, .055, .045); c.position.set(2, -.85 - i * .16, 0); c.rotation.z = -.15; } b.B('dark', 2.8, .1, .9, .24, .58); b.B('steel', 2.8, .1, .8, .05, .59); b.B('dark', 4.66, -.32, .1, 1.35, .48); b.screw(1, .1, .282, .06); b.screw(4.2, .1, .282, .06); b.screw(-1.6, .15, .282, .05);
  },
  ump(b) {
    b.C('metal', -3.7, -2.4, .32, .13); b.C('dark', -3.75, -3.45, .32, .17); b.E('skin', .54, [-2.6, -.02, -2.4, -.22, 2, -.26, 2.2, .1, 2.1, .6, 1.8, .74, -2.3, .76, -2.6, .5], .1); b.rail(-2, 1.4, .8); b.E('metal', .16, [-2.3, .8, -2, .8, -2.05, 1.12, -2.2, 1.12]); b.B('dark', 1.6, .98, .22, .26, .24); b.E('skin', .4, [-1.35, -.2, -.5, -.2, -.48, -.75, -1.32, -.75], .06); b.E('dark', .3, [-1.26, -.7, -.58, -.7, -.52, -2.45, -1.2, -2.45], .05); for (let i = 0; i < 6; i++) b.B('metal', -.89, -1 - i * .23, .5, .05, .32); b.guard(.1, -.24, .34); b.grip(.5, -.22, 1.2); b.B('dark', -.35, .34, .85, .22, .56); b.B('steel', -.35, .38, .75, .05, .57); for (let i = 0; i < 6; i++) b.B('rubber', -2.25 + i * .19, .05, .09, .3, .555);
    b.E('dark', .24, [2.1, .5, 4.2, .56, 4.5, .4, 4.5, -.95, 4.2, -.98, 3.9, -.5, 2.1, -.02], .07, 0, 0, [[2.6, .26, 3.9, .3, 4.12, .06, 4, -.32, 2.7, .08]]); b.screw(-1.9, .55, .272, .05); b.screw(1.7, .2, .272, .06); b.screw(1.7, .55, .272, .04);
  },
  mp9(b) {
    b.C('metal', -3, -1.8, .3, .1); b.C('dark', -3.05, -2.55, .3, .16); for (const x of [-2.95, -2.8, -2.65]) b.C('rubber', x, x + .06, .3, .168);
    b.E('skin', .52, [-2.15, .1, -2, -.12, -1.55, -.22, 1.5, -.24, 1.85, -.12, 2, .2, 1.98, .5, 1.75, .74, -1.85, .76, -2.15, .52], .11); b.B('rubber', -.05, .1, 3.75, .025, .525); b.rail(-1.6, 1.3, .8); b.B('metal', -1.75, .92, .1, .18, .1);
    b.grip(-1.95, -.16, .95, .42, .3); b.E('dark', .2, [-.95, -.18, .3, -.18, .22, -.72, -.7, -.76, -.9, -.6], .04, 0, 0, [[-.78, -.3, -.2, -.28, .1, -.3, .06, -.6, -.62, -.62]]); b.E('metal', .1, [-.32, -.22, -.18, -.22, -.24, -.42, -.3, -.58, -.38, -.56], .02);
    b.E('skin', .4, [.08, -.2, .92, -.2, 1, -.62, 1.14, -1.22, .42, -1.28, .28, -.8], .09); for (let i = 0; i < 6; i++) { const q = b.B('rubber', .56 + i * .022, -.42 - i * .125, .48, .028, .41); q.rotation.z = -.08; }
    b.E('smoke', .27, [.46, -1.18, 1.08, -1.18, 1.36, -2.42, .72, -2.48], .05); for (let i = 0; i < 9; i++) { const c = b.C('gold', -.2, .2, 0, .052, .04); c.position.set(.82 + i * .028, -1.36 - i * .12, 0); c.rotation.z = -.1; }
    b.B('dark', -.35, .4, .85, .2, .535); b.B('steel', -.35, .44, .75, .05, .545); b.C('steel', 1, 1.2, .5, .05, .05, .3); b.screw(-1.8, .4, .262, .05); b.screw(1.7, .4, .262, .06); b.screw(1.2, -.05, .262, .045);
    b.E('dark', .2, [1.95, .5, 3.4, .58, 3.72, .6, 3.78, .4, 3.78, -.72, 3.5, -.78, 3.42, -.2, 2, .12], .06, 0, 0, [[2.25, .36, 3.3, .42, 3.4, .2, 3.35, -.02, 2.25, .24]]); for (let i = 0; i < 5; i++) b.B('rubber', 3.8, .3 - i * .2, .03, .1, .22);
  },
  mac(b) {
    b.C('metal', -2.75, -1.6, .3, .12); for (let i = 0; i < 6; i++) b.C('rubber', -2.7 + i * .13, -2.65 + i * .13, .3, .128); b.C('rubber', -2.77, -2.74, .3, .07);
    b.E('skin', .58, [-1.72, -.1, -1.6, -.22, 1.6, -.22, 1.72, -.1, 1.72, .62, 1.6, .74, -1.6, .74, -1.72, .62], .07); b.B('rubber', 0, .24, 3.4, .025, .586); b.B('metal', -.1, .76, 2, .06, .2); b.C('metal', -.11, .11, .92, .13); for (let i = 0; i < 3; i++) b.B('rubber', -.08 + i * .08, 1.04, .025, .04, .26);
    b.B('metal', -1.6, .86, .08, .22, .1); b.B('metal', 1.58, .86, .1, .22, .3); b.B('dark', -.5, .48, .85, .24, .592); b.B('steel', -.5, .5, .74, .06, .6);
    b.E('skin', .42, [-.1, -.2, .74, -.2, .74, -1.34, .66, -1.4, .02, -1.4, -.06, -1.34], .07); for (let i = 0; i < 7; i++) b.B('rubber', .34, -.4 - i * .13, .54, .028, .43); b.E('dark', .28, [.06, -1.32, .62, -1.32, .64, -2.66, .08, -2.66], .05); for (const y of [-1.65, -1.95, -2.25]) b.B('metal', .36, y, .4, .04, .3); b.B('metal', .36, -2.68, .66, .08, .34);
    b.E('dark', .18, [-1.02, -.18, .02, -.18, -.02, -.72, -.8, -.76, -.98, -.6], .04, 0, 0, [[-.86, -.3, -.4, -.28, -.12, -.3, -.14, -.6, -.72, -.62]]); b.E('metal', .1, [-.42, -.2, -.28, -.2, -.34, -.42, -.4, -.56, -.48, -.54], .02); b.E('rubber', .1, [-1.66, -.2, -1.38, -.2, -1.34, -1.1, -1.62, -1.16], .03);
    for (const z of [.2, -.2]) { b.C('metal', 1.7, 3.15, .52, .045, .045, z); const v = b.C('metal', -.42, .42, 0, .045); v.rotation.z = Math.PI / 2; v.position.set(3.15, .1, z); } b.B('metal', 3.15, -.32, .12, .1, .5); b.B('metal', 1.78, .52, .16, .2, .5); b.screw(-1.5, .55, .292, .05); b.screw(1.5, .55, .292, .05); b.screw(1.5, 0, .292, .05); b.screw(-1.5, 0, .292, .05);
  },
  p90(b) {
    b.C('metal', -3.35, -2.3, .4, .1); b.C('dark', -3.5, -3.05, .4, .16); for (const x of [-3.4, -3.25]) b.C('rubber', x, x + .05, .4, .17);
    b.E('skin', .62, [-2.75, .5, -2.62, .1, -2.3, -.3, -2.12, -.85, -1.75, -1.12, -1.35, -1, -1.05, -.62, -.75, -.86, -.45, -1.18, .1, -1.22, .55, -.98, .95, -.78, 2.1, -.95, 3, -1.02, 3.2, -.75, 3.2, .42, 2.95, .66, -2.4, .68], .15, 0, 0, [[-1.62, -.28, -1.2, -.12, -.72, -.2, -.72, -.5, -1.08, -.44, -1.5, -.72, -1.78, -.62], [-.02, -.3, .5, -.2, .66, -.44, .34, -.72, -.02, -.8, -.18, -.56]]);
    b.E('smoke', .3, [-2.35, .68, 2.75, .68, 2.85, .8, 2.75, .97, -2.3, .97], .06); for (let i = 0; i < 24; i++) { const c = b.C('gold', -.13, .13, 0, .055, .04); c.rotation.y = 1.2; c.position.set(-2.1 + i * .195, .82, 0); }
    b.E('dark', .3, [-2, .95, -.6, .95, -.75, 1.22, -1.85, 1.22], .05); b.C('dark', -1.85, -.75, 1.4, .2); b.C('glass', -1.88, -1.84, 1.4, .16); b.C('glass', -.76, -.72, 1.4, .16); b.rail(-1.8, -.8, 1.2); b.B('dark', -1.72, .32, .5, .16, .66); b.B('dark', 1.7, .02, 1.25, .3, .645); b.B('steel', 1.7, .02, 1.05, .05, .66); b.B('dark', 3.24, -.18, .1, 1.35, .52); for (let i = 0; i < 6; i++) b.B('rubber', 3.31, .32 - i * .2, .03, .09, .5); b.screw(2.85, .35, .312, .06); b.screw(-2.4, .45, .312, .05); b.screw(2.85, -.72, .312, .05); b.E('metal', .1, [-.92, -.22, -.8, -.2, -.86, -.42, -.96, -.42], .02);
  },
  nova(b) { b.screw(-.45, .55, .232, .05); b.screw(1.3, .0, .232, .05); b.C('steel', -4.45, -4.3, .2, .14); for (let i = 0; i < 4; i++) b.C('gold', .0 + i * .001, .3, .42, .1, .1, .17); for (let i = 0; i < 5; i++) b.B('rubber', 4.79, 0 - i * .24, .03, .1, .4);
    b.C('metal', -5, 0, .5, .12); b.C('metal', -4.4, 0, .2, .12); b.B('metal', -4.3, .36, .12, .46, .14); b.add(new V.SphereGeometry(.06, 10, 8), 'gold', -4.9, .66, 0); b.E('skin', .5, [-3.5, -.12, -1.5, -.16, -1.4, .36, -3.5, .38], .14); for (let i = 0; i < 6; i++) b.B('dark', -3.2 + i * .3, .1, .1, .42, .53); b.E('skin', .46, [-.6, -.18, 1.6, -.2, 1.8, .3, 1.5, .72, -.6, .72], .07); b.B('dark', .3, .42, .8, .2, .48); b.guard(.85, -.18); b.E('skin', .42, [1.45, .4, 1.95, .28, 2.5, .3, 4.6, .16, 4.7, -1.15, 4.4, -1.2, 2.7, -.55, 2.1, -.85, 1.65, -.75, 1.5, -.15], .1); b.B('dark', 4.72, -.5, .12, 1.4, .42);
  },
  karambit(b) {
    const o = []; for (let i = 0; i <= 14; i++) { const a = 2.95 - i / 14 * 2; o.push(-1 + Math.cos(a) * 2.5, -1.35 + Math.sin(a) * 2.5); } for (let i = 1; i <= 13; i++) { const a = .97 + i / 14 * 2.02; o.push(-.86 + Math.cos(a) * (1.72 + i / 14 * .7), -1.42 + Math.sin(a) * (1.62 + i / 14 * .55)); } b.E('skin', .2, o, .085).userData.bl = 1;
    b.E('dark', .42, [.15, .95, .75, .85, 1.7, .15, 2.35, -.75, 2.6, -1.2, 2.15, -1.5, 1.72, -1.05, 1.1, -.35, .3, .1, -.05, .35], .11, 0, 1); for (const p of [[.65, .45], [1.3, .02], [1.85, -.65]]) { const s = b.C('steel', -.23, .23, 0, .08); s.rotation.y = Math.PI / 2; s.position.set(p[0], p[1], 0); } b.add(new V.TorusGeometry(.43, .13, 12, 28), 'metal', 2.62, -1.68, 0);
  },
  butterfly(b) {
    b.E('skin', .2, [-4.6, .28, -4.2, .02, -3.2, -.22, .1, -.24, .1, .34, -2.6, .42, -3.9, .42], .08).userData.bl = 1;
    for (const [r, m] of [[-.09, 'metal'], [.4, 'dark']]) { const q = new V.Group(); q.position.set(.1, .04, 0); q.rotation.z = -r; for (const z of [-.15, .15]) { const s = new V.Shape([[0, -.2], [3.9, -.16], [4.05, 0], [3.9, .2], [0, .22]].map(p => new V.Vector2(...p))); for (let i = 0; i < 6; i++) { const h = new V.Path(); h.absarc(.7 + i * .56, .02, .11, 0, TAU, true); s.holes.push(h); } const e = new V.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }); const o = new V.Mesh(e, b.m[m]); o.position.z = z - .035 + (r > 0 ? .02 : 0); q.add(o); } b.g.add(q); }
    for (const y of [-.1, .2]) { const s = b.C('gold', -.24, .24, 0, .08); s.rotation.y = Math.PI / 2; s.position.set(.15, y, 0); }
  },
  m9(b) {
    const p = [-4.5, .1, -4.2, -.16, -3.4, -.38, .4, -.4, .4, .42]; for (let i = 0; i < 9; i++) p.push(.1 - i * .2, .42, 0 - i * .2, .33); p.push(-1.9, .42, -3.1, .42, -3.5, .2); b.E('skin', .22, p, .08).userData.bl = 1; b.E('metal', .4, [.4, -.72, .66, -.72, .66, .86, .4, .86], .05); b.C('dark', .66, 3.1, .02, .34, .32); for (let i = 0; i < 8; i++) b.C('metal', .9 + i * .28, .96 + i * .28, .02, .36); b.C('metal', 3.1, 3.4, .02, .37, .34); b.add(new V.TorusGeometry(.17, .05, 8, 18), 'metal', .53, .98, 0);
  },
  stiletto(b) {
    b.E('skin', .2, [-4.55, .1, -4.6, -.0, -3.6, -.17, -.6, -.24, -.5, .3, -3.6, .22], .09).userData.bl = 1; b.C('gold', -.52, -.3, .02, .3, .34); b.E('gold', .34, [-.42, -.62, -.2, -.66, -.18, .66, -.42, .62], .07); b.E('wood', .44, [-.2, -.26, 1, -.22, 2.6, -.28, 3.1, -.16, 3.1, .22, 2.6, .34, 1, .28, -.2, .32], .13); b.C('gold', 3.02, 3.35, .03, .24, .3); for (const x of [.35, 1.4, 2.5]) { const q = b.C('gold', -.235, .235, 0, .08); q.rotation.y = Math.PI / 2; q.position.set(x, .03, 0); } b.B('steel', .9, .3, .5, .08, .12);
  },
  kukri(b) {
    b.E('skin', .24, [-4.5, -.55, -3.9, -1.02, -3, -1.05, -2, -.62, -1.2, -.22, .3, -.12, .3, .42, -1.2, .5, -2, .36, -3, .02, -3.9, -.3], .1).userData.bl = 1; b.E('metal', .4, [.26, -.3, .5, -.32, .5, .62, .26, .6], .05); b.E('dark', .46, [.46, -.24, 1.4, -.14, 2.2, -.24, 2.9, -.5, 3.2, -.42, 3.1, .3, 2.4, .34, 1.5, .36, .46, .46], .13); for (const x of [.95, 1.75, 2.55]) { const q = b.C('steel', -.245, .245, 0, .085); q.rotation.y = Math.PI / 2; q.position.set(x, .06, 0); }
  },
  bowie(b) { b.E('skin', .24, [-4.7, .42, -4.1, -.05, -3.1, -.5, -1.6, -.62, .2, -.5, .2, .42, -2.6, .44, -3.6, .22], .09).userData.bl = 1; b.E('gold', .42, [.2, -.68, .42, -.68, .42, .62, .2, .62], .05); b.E('wood', .46, [.42, -.34, 1.2, -.26, 2.2, -.36, 3, -.5, 3.15, -.3, 3.1, .36, 2.2, .26, 1.2, .3, .42, .34], .12); for (const x of [.95, 1.8, 2.6]) { const s = b.C('gold', -.245, .245, 0, .09); s.rotation.y = Math.PI / 2; s.position.set(x, -.02, 0); } },
  gloves(b) {
    const hand = (dx, dz, f) => {
      const k = new V.Group(); k.position.set(dx, 0, dz); k.rotation.set(0, f * .35, f * .16); const n = b.g.children.length;
      b.E('skin', .8, [-.95, -1.1, .9, -1.1, 1.08, .25, .98, .7, -.98, .7, -1.05, .1], .26);
      [[-.72, 1.25, 1.0, .1], [-.25, 1.45, 1.25, .03], [.25, 1.4, 1.15, -.03], [.72, 1.15, .82, -.12]].forEach(([x, y, l, r]) => { const o = b.add(new V.CapsuleGeometry(.235, l, 6, 14), 'skin', x, y - .1, 0); o.rotation.z = r; const t = b.add(new V.CapsuleGeometry(.2, l * .35, 5, 12), 'dark', x - r * l * .4, y + l * .32, .08); t.rotation.z = r; b.add(new V.SphereGeometry(.2, 14, 10), 'metal', x, .62, .3).scale.set(1, .8, .7); });
      const th = b.add(new V.CapsuleGeometry(.25, .85, 6, 14), 'skin', f * 1.2, .05, .12); th.rotation.z = -f * .65; b.E('dark', .92, [-.92, -1.75, .92, -1.75, .9, -1.05, -.9, -1.05], .2); b.B('metal', 0, -1.4, 1.2, .3, .96); b.E('dark', .2, [-.55, -.6, .55, -.6, .65, .2, -.65, .2], .06, .4);
      b.g.children.slice(n).forEach(o => k.add(o)); b.g.add(k);
    }; hand(-1.45, 0, 1); hand(1.45, -.25, -1);
  }
};
function planarUV(g, box) { // projette le motif de côté sur toute l'arme
  const w = box.max.x - box.min.x, cy = (box.max.y + box.min.y) / 2, v = new V.Vector3(); g.updateMatrixWorld(true);
  g.traverse(o => { if (!o.isMesh || o.userData.m !== 'skin') return; const p = o.geometry.attributes.position, uv = o.geometry.attributes.uv; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); uv.setXY(i, (v.x - box.min.x) / w + v.z * .05, (v.y - cy) / (w / 2) * .95 + .5 + v.z * .08); } uv.needsUpdate = true; });
}
function charmMesh(id) {
  const g = new V.Group(), c = CHARMS[id][1], m = mat(c, id === 'gem' ? .5 : .1, id === 'gem' ? .08 : .35), k = mat('#15161a', .2, .4), A = (geo, mm, x = 0, y = 0, z = 0) => { const o = new V.Mesh(geo, mm); o.position.set(x, y, z); g.add(o); return o; }, S = (r, mm, x, y, z) => A(new V.SphereGeometry(r, 18, 14), mm, x, y, z), sh = (pts, d) => { const e = new V.ExtrudeGeometry(new V.Shape(pts.map(p => new V.Vector2(...p))), { depth: d, bevelEnabled: true, bevelSize: .05, bevelThickness: .06, bevelSegments: 3 }); e.translate(0, 0, -d / 2); return A(e, m); };
  if (id === 'duck') { S(.34, m).scale.set(1.25, .9, 1); S(.24, m, -.24, .36, 0); const q = A(new V.ConeGeometry(.1, .2, 10), mat('#ff7a1a', .1, .4), -.52, .34, 0); q.rotation.z = Math.PI / 2; for (const z of [-.16, .16]) S(.04, k, -.38, .45, z); }
  else if (id === 'dice') { A(new V.BoxGeometry(.62, .62, .62), m).rotation.set(.3, .5, .2); const w = mat('#fff', 0, .4); g.children[0].add(...[[0, 0], [.17, .17], [-.17, -.17], [.17, -.17], [-.17, .17]].map(p => { const o = new V.Mesh(new V.SphereGeometry(.06, 10, 8), w); o.position.set(p[0], p[1], .3); return o; })); }
  else if (id === 'star') sh([...Array(10)].map((_, i) => { const a = i / 10 * TAU + Math.PI / 2, r = i % 2 ? .19 : .43; return [Math.cos(a) * r, Math.sin(a) * r]; }), .12);
  else if (id === 'ghost') { S(.33, m, 0, .1, 0); A(new V.CylinderGeometry(.33, .38, .42, 20), m, 0, -.12, 0); for (const x of [-.12, .12]) S(.055, k, x, .14, .3); }
  else if (id === 'gem') { A(new V.CylinderGeometry(.24, .42, .18, 8), m, 0, .1, 0); A(new V.ConeGeometry(.42, .5, 8), m, 0, -.24, 0).rotation.x = Math.PI; m.flatShading = true; }
  else if (id === 'shroom') { A(new V.SphereGeometry(.4, 20, 12, 0, TAU, 0, Math.PI / 2), m, 0, 0, 0); const w = mat('#fff3df', 0, .6); A(new V.CylinderGeometry(.15, .2, .36, 14), w, 0, -.18, 0); for (const p of [[0, .33, .2], [-.24, .2, .24], [.25, .2, .22]]) S(.075, w, ...p); }
  else if (id === 'bomb') { S(.35, m); A(new V.CylinderGeometry(.1, .1, .14, 12), MAT.metal, 0, .36, 0); S(.07, new V.MeshStandardMaterial({ color: '#ffb020', emissive: '#ff6a00', emissiveIntensity: 2 }), .06, .5, 0); }
  else sh([...Array(28)].map((_, i) => { const t = i / 28 * TAU; return [.026 * 16 * Math.sin(t) ** 3, .026 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }), .16);
  return g;
}
function tex(cv) { const t = new V.CanvasTexture(cv); t.encoding = V.sRGBEncoding; t.anisotropy = 4; t.wrapS = t.wrapT = V.MirroredRepeatWrapping; return t; }
function shade(root) { root.traverse(o => { if (o.isMesh && !o.userData.flat) o.castShadow = o.receiveShadow = true; }); return root; }
// ---------- objets de la forge : volumes massifs, peinture nette, arêtes usées, creux sombres ----------
const FORGE = ['img/forge3.bin', 'img/forge4.bin'], GUN = {}; let armsP;
function loadArms(get) { return armsP = armsP || Promise.all(FORGE.map((u, i) => (get ? get(u, i) : fetch(u).then(r => r.arrayBuffer())).then(async b => { const n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n, D = await new Response(new Blob([new Uint8Array(b, o, J.geo)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  await Promise.all(Object.entries(J.g).map(([k, g]) => new Promise((ok, no) => { g.buf = new Uint8Array(D); g.i = new Image(); g.i.onload = () => { GUN[k] = g; ok(); }; g.i.onerror = no; g.i.src = URL.createObjectURL(new Blob([new Uint8Array(b, o + J.geo + g.img[0], g.img[1])], { type: 'image/webp' })); }))); return 1; }).catch(() => 0))).then(r => r.every(Boolean) || (armsP = 0, false)); }
const GL_N = `float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
function styleMat(m, tA, o) { // tA : creux et arêtes cuits ; o : usure, écaillage, éclat des arêtes, grain
  m.onBeforeCompile = s => { s.uniforms.tA = { value: tA }; s.uniforms.uO = { value: new V.Vector4(o.wear, o.paint ? 1 : 0, o.edge, o.grain || 0) }; s.uniforms.uW = { value: new V.Vector4(...(o.age || [0, 0, 0, 0])) };
    s.vertexShader = 'attribute vec2 uva;varying vec2 vA;varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=uva;vO=position;');
    s.fragmentShader = 'uniform sampler2D tA;uniform vec4 uO,uW;varying vec2 vA;varying vec3 vO;\n' + GL_N + '\n' + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
 vec3 aA=texture2D(tA,vA).rgb;float aE=clamp((1.-aA.g)*1.5,0.,1.),aN=vn(vO*9.)*.55+vn(vO*27.)*.3+vn(vO*70.)*.15,aL=aA.r;
 float th=mix(1.1,.02,pow(uO.x,.6)),chip=smoothstep(th,th+.07,aE*.8+(aN-.5)*.95*step(.02,aE));chip*=uO.y*smoothstep(.5,.8,aL);
 float glint=smoothstep(.25,.85,aE)*uO.z*(1.-chip);
 diffuseColor.rgb*=mix(vec3(.30,.27,.36),vec3(1.),smoothstep(.12,.92,aL))*mix(.62,1.08,aA.b);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.35+.16,glint);
 diffuseColor.rgb*=1.-uO.w*(aN-.5);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.62,.66)*(.8+.4*aN),chip);
 if(uW.w>.07){ // vie de l'arme : peinture passée, éclats jusqu'au métal, rayures ; la place des traces dépend du motif
  vec3 q=vO+uW.xyz,cP=diffuseColor.rgb;float s=pow(clamp((uW.w-.07)/.83,0.,1.),.5),nu=smoothstep(.35,.7,aL);
  float n=vn(q*1.1)*.42+vn(q*2.8)*.38+vn(q*8.)*.2+(vn(q*22.)-.5)*.1+aE*.42,th=mix(.84,.545,s),fw=clamp(fwidth(n)*.7,.006,.07);
  float ec=smoothstep(th-fw,th+fw,n)*nu,bord=smoothstep(th-.03-fw,th-.03+fw,n)*nu;
  float ra=max(smoothstep(0.,.03,vn(vec3(q.x*.8+q.y*.25,q.y*30.-q.x*7.,q.z*3.))-mix(.93,.79,s)),smoothstep(0.,.03,vn(vec3(q.x*1.1-q.y*.4,q.y*24.+q.x*11.,q.z*3.+9.))-mix(.95,.81,s)))*smoothstep(.42,.56,vn(q*.9+5.))*nu;
  float br=vn(vec3(q.x*2.,q.y*46.,q.z*9.));
  cP=mix(cP,vec3(dot(cP,vec3(.3,.59,.11))),s*.3)*(1.-s*.2);cP=mix(cP*vec3(.62,.54,.44),cP,mix(1.,smoothstep(.45,.95,aL),s));
  if(uO.y>.8){cP=mix(cP,cP*.34,bord);cP=mix(cP,mix(vec3(.40,.42,.47)*(1.-fw*9.),vec3(.085,.092,.112)*(.7+.6*br),smoothstep(th+.018-fw,th+.018+fw,n)),ec);cP=mix(cP,vec3(.46,.48,.53),ra*.8);chip=max(chip,max(ec,ra*.8));}
  else cP=mix(cP,mix(cP,vec3(.36,.32,.27),.62)*(.75+.5*br),max(ec,bord*.4)); // tissu : usé jusqu'à la trame
  diffuseColor.rgb=cP;
 }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.3,chip);roughnessFactor=mix(roughnessFactor,max(.16,roughnessFactor*.6),glint);roughnessFactor=min(1.,roughnessFactor+(1.-aL)*.35);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.55,chip);')
      .replace('#include <aomap_fragment>', 'float aX=aA.r*mix(.45,1.,aA.b);reflectedLight.indirectDiffuse*=aX;reflectedLight.indirectSpecular*=aX*aX;reflectedLight.directSpecular*=mix(.35,1.,aA.r);');
  }; m.customProgramCacheKey = () => 'forge'; return m; }
function forgeGeo(g, p) { // [matière, sommets, indices, début] : écarts rangés par plans ; l'autre flanc est le miroir du premier, sauf pièce « pleine »
  if (p.geo) return p.geo; const [, n, ni, o] = p, B = g.buf, F = g.plein ? 1 : 2, K = g.plein ? 7.5 : Math.max(g.w, g.h * 2) / 140, a = new Float32Array(n * 3 * F), b = new Float32Array(n * 3 * F), u = new Float32Array(n * 2 * F), t = new Float32Array(n * 2 * F), x = new Uint32Array(ni * F);
  const C = (at, len) => { const r = new Int16Array(n); let v = 0; for (let i = 0; i < n; i++) r[i] = v += B[at + i] | B[at + len + i] << 8; return r; }, P = [0, 1, 2].map(j => C(o + j * n, 3 * n)), U = [0, 1].map(j => C(o + 6 * n + j * n, 2 * n)), N = [0, 1, 2].map(j => { const r = new Int8Array(n), at = o + (10 + j) * n; let v = 0; for (let i = 0; i < n; i++) r[i] = v += B[at + i]; return r; });
  for (let i = 0; i < n; i++) for (let s = 0; s < F; s++) { const q = i + s * n, X = P[0][i] / 3000, Y = P[1][i] / 3000, Z = P[2][i] / 3000, S = s ? -1 : 1; a[q * 3] = X; a[q * 3 + 1] = Y; a[q * 3 + 2] = Z * S; b[q * 3] = N[0][i] / 127; b[q * 3 + 1] = N[1][i] / 127; b[q * 3 + 2] = N[2][i] / 127 * S; t[q * 2] = X / K + .5 + Z * .02; t[q * 2 + 1] = Y / (K / 2) + .5 + Z * .16; u[q * 2] = U[0][i] / 16383; u[q * 2 + 1] = U[1][i] / 16383; }
  const at = o + 13 * n; let hi = 0; for (let i = 0; i < ni; i++) { const d = B[at + i] | B[at + ni + i] << 8, v = hi - d; if (!d) hi++; x[i] = v; }
  if (F === 2) for (let i = 0; i < ni; i += 3) { x[ni + i] = x[i] + n; x[ni + i + 1] = x[i + 2] + n; x[ni + i + 2] = x[i + 1] + n; }
  const G = new V.BufferGeometry(), A = (k, r, s) => G.setAttribute(k, new V.BufferAttribute(r, s)); A('position', a, 3); A('normal', b, 3); A('uv', t, 2); A('uva', u, 2); G.setIndex(new V.BufferAttribute(x, 1)); return p.geo = G;
}
function accent(sk) { return sk.col.slice().sort((a, b) => { const s = c => { const h = {}; new V.Color(c).getHSL(h); return h.s * (1 - Math.abs(h.l - .55)); }; return s(b) - s(a); })[0]; }
const OLD = []; // matières libérées en différé : sinon la carte graphique les recompile à chaque nouvel objet
// ---------- module StatTrak™ : boîtier vissé sur l'arme, écran orange à segments ----------
const STBOX = { bizon: [-1.32, 0.92, 0.29, 0.42], cz75: [0.13, 1.56, 0.48, 0.6], fiveseven: [0.28, 2.56, 0.49, 0.62], scie: [0.6, 1.44, 0.51, 0.52], m249: [1.4, 0.24, 0.34, 0.5], mag7: [0.28, 1.24, 0.45, 0.58], mp5: [1.75, 1.4, 0.27, 0.52], p2000: [0.28, 2.51, 0.5, 0.62], r8: [0.12, 2.7, 0.46, 0.58], tec9: [-0.15, 1.74, 0.5, 0.6], xm1014: [-1.4, 0.4, 0.31, 0.46], zeus: [0.23, 1.28, 0.55, 0.6], scar20: [0.6, -0.09, 0.23, 0.48], bowie: [0, 0.16, 0.16, 0.48], aug: [0.84, 0.87, 0.25, 0.48], ak: [-0.6, 0.92, 0.31, 0.48], awp: [-0.04, -0.08, 0.21, 0.42], butterfly: [-1.6, -0.25, 0.12, 0.42], duals: [0.28, 2.4, 0.45, 0.56], famas: [0.1, 0.26, 0.27, 0.52], g3sg1: [1.32, 0.37, 0.24, 0.48], galil: [1.11, 0.95, 0.21, 0.5], glock: [0.28, 2.64, 0.52, 0.6], karambit: [0.56, 0.52, 0.29, 0.46], mac: [-0.2, 1.6, 0.67, 0.6], kukri: [0, 0.87, 0.14, 0.46], mp7: [0.36, 1.72, 0.47, 0.58], mp9: [0.42, 1.92, 0.58, 0.6], negev: [1.16, 0.24, 0.3, 0.5], nova: [1.05, 0.8, 0.27, 0.48], p250: [0.28, 2.92, 0.52, 0.58], p90: [0.36, -0.04, 0.39, 0.5], sg553: [-0.84, 0.06, 0.23, 0.48], ssg: [-0.34, -0.1, 0.25, 0.42], stiletto: [-1.12, 0.15, 0.14, 0.42], deagle: [0.94, 2.06, 0.52, 0.6], ump: [0.25, 1.8, 0.32, 0.54], m4: [1.51, 0.4, 0.26, 0.48], m4s: [-0.04, 0.6, 0.3, 0.44], m9: [0, -0.12, 0.14, 0.46], usp: [1.24, 1.52, 0.44, 0.58] }; // x, y, flanc, taille : endroit plat, sans sticker ; un tiers de la carcasse au plus
const SEG = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];
function stScreen(n) {
  const cv = document.createElement('canvas'), x = cv.getContext('2d'), s = String(Math.min(999999, n)).padStart(6, '0'); cv.width = 512; cv.height = 200;
  x.fillStyle = '#0c0705'; x.fillRect(0, 0, 512, 200); const g = x.createRadialGradient(256, 122, 20, 256, 122, 290); g.addColorStop(0, '#4a1d06'); g.addColorStop(1, '#4a1d0600'); x.fillStyle = g; x.fillRect(0, 0, 512, 200);
  x.fillStyle = '#ffb27a'; x.font = '600 56px "Saira Condensed",sans-serif'; x.textAlign = 'center'; x.fillText(ST, 256, 51);
  const W = 50, H = 50, e = 7.5, P = [[0, 0, 1], [W, 0, 0], [W, H, 0], [0, 2 * H, 1], [0, H, 0], [0, 0, 0], [0, H, 1]], lead = s.length - String(Math.min(999999, n)).length;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const on = SEG[+s[i]] >> j & 1, [a, b, h] = P[j], X = 38 + i * 77 + a, Y = 82 + b; x.beginPath(); for (const [u, v] of h ? [[3, 0], [3 + e, -e], [W - 3 - e, -e], [W - 3, 0], [W - 3 - e, e], [3 + e, e]] : [[0, 3], [e, 3 + e], [e, H - 3 - e], [0, H - 3], [-e, H - 3 - e], [-e, 3 + e]]) x.lineTo(X + u, Y + v); x.closePath();
    x.shadowColor = '#ff6a14'; x.shadowBlur = on ? 14 : 0; x.fillStyle = on ? i < lead ? '#b04a12' : '#ff8a2e' : '#2a1207'; x.fill(); }
  return cv;
}
function stModule(n, s, bin) {
  const g = new V.Group(), r = .07, w = .75, h = .31, sh = new V.Shape(), scr = tex(stScreen(n)), glass = new V.MeshBasicMaterial({ map: scr, toneMapped: false }), body = new V.MeshPhysicalMaterial({ color: '#2b2f37', metalness: .55, roughness: .42, clearcoat: .3 }), lip = new V.MeshStandardMaterial({ color: '#0d0f12', metalness: .3, roughness: .6 }), vis = new V.MeshStandardMaterial({ color: '#aeb6c2', metalness: .8, roughness: .3 }); bin.push(scr, glass, body, lip, vis);
  sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.quadraticCurveTo(w, -h, w, -h + r); sh.lineTo(w, h - r); sh.quadraticCurveTo(w, h, w - r, h); sh.lineTo(-w + r, h); sh.quadraticCurveTo(-w, h, -w, h - r); sh.lineTo(-w, -h + r); sh.quadraticCurveTo(-w, -h, -w + r, -h);
  const e = new V.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelOffset: -.035, bevelSegments: 3 }); e.translate(0, 0, -.07); g.add(new V.Mesh(e, body));
  const f = new V.Mesh(new V.PlaneGeometry(1.24, .53), lip), o = new V.Mesh(new V.PlaneGeometry(1.18, .461), glass); f.position.z = .127; o.position.z = .131; f.userData.flat = o.userData.flat = 1; g.add(f, o);
  for (const x of [-.685, .685]) for (const y of [-.2, .2]) { const c = new V.CylinderGeometry(.034, .034, .03, 12); c.rotateX(Math.PI / 2); const m = new V.Mesh(c, vis); m.position.set(x, y, .125); g.add(m); }
  g.scale.setScalar(s); return g;
}
const RELIEF = []; function relief(G) { // le relief d'une arme reste sur la carte graphique : la retrouver ne coûte plus rien
  const i = RELIEF.indexOf(G); if (i >= 0) RELIEF.splice(i, 1); else { const t = G.tA = new V.Texture(G.i); t.needsUpdate = true; t.anisotropy = 8; while (RELIEF.length > 7) { const v = RELIEF.shift(); v.tA.dispose(); v.tA = null; } } RELIEF.push(G); return G.tA;
}
function forged(G, sk, fl, pat, charm, stk, q, st = -1) {
  const gl = sk.g === 'gloves', kn = sk.r === 4 && !gl, g = new V.Group(), tA = relief(G), bin = [];
  const [cv, orm] = skinCanvas(sk, 0, pat, q), t = tex(cv), u = tex(orm); u.encoding = V.LinearEncoding; t.anisotropy = 8; bin.push(t, u);
  const A3 = rng(pat * 7919 + 5), age = [A3() * 60, A3() * 60, A3() * 60, fl]; // traces propres à chaque exemplaire
  const P = (c, m, r, o, x) => styleMat(new V.MeshPhysicalMaterial({ color: c, metalness: m, roughness: r, ...x }), tA, o), M = {
    skin: styleMat(new V.MeshPhysicalMaterial({ map: t, metalnessMap: u, roughnessMap: u, metalness: 1, roughness: .9, clearcoat: gl ? 0 : .8 * Math.max(0, 1 - fl * 2), clearcoatRoughness: .1 + fl * .5 }), tA, { wear: gl ? fl * .5 : fl, paint: gl ? .6 : 1, edge: gl ? .35 : .8, grain: gl ? .25 + fl : fl * .6, age }),
    metal: P('#535a66', .9, .42, { wear: .16 + fl * .5, paint: 1, edge: .9, grain: .3 }), dark: P('#23262d', .1, gl ? .7 : .55, { wear: 0, edge: .55, grain: .3 }),
    steel: P('#a9b3c1', .6, .3, { wear: 0, edge: .5, grain: .12 + fl * .4 }), acc: P(accent(sk), .35, .38, { wear: fl * .7, paint: 1, edge: .8, age }, { clearcoat: .4 }) };
  bin.push(...Object.values(M)); for (const p of G.parts) g.add(new V.Mesh(forgeGeo(G, p), M[p[0]]));
  if (G.bore) { const [x, y, r] = G.bore, h = new V.Mesh(new V.CircleGeometry(r * .62, 28), new V.MeshBasicMaterial({ color: '#050506' })); h.rotation.y = -Math.PI / 2; h.position.set(x - .004, y, 0); h.userData.flat = 1; g.add(h); bin.push(h.material); }
  let k = Math.min(.94, 4.7 / (10 * G.h / G.w)), A = G.hang; const c = new V.Vector3(), sp = G.spot;
  if (sk.g === 'duals') { const d = new V.Group(); for (const o of g.children) d.add(o.clone()); d.position.set(1.5, 1.5, -1.35); g.add(d); c.set(.75, .75, -.6); k = .6; } // la paire : le second pistolet derrière le premier
  if (gl) { const L = new V.Group(), R = new V.Group(); for (const o of g.children.slice()) { R.add(o.clone()); L.add(o); } L.scale.x = -1; L.position.set(-2.45, 0, 0); L.rotation.set(-.12, .28, .13); R.position.set(2.45, -.2, -.25); R.rotation.set(-.12, -.22, -.13); g.add(L, R); c.set(0, .5, -.3); k = .58; A = 0; }
  if (stk && sp && !kn && !gl) stk.forEach((id, i) => { if (!id || !sp[i]) return; const T = +id.slice(-1), st = tex(stickerCanvas(id)), mm = new V.MeshStandardMaterial({ map: st, transparent: true, metalness: [0, .35, .75, .9][T], roughness: [.5, .25, .18, .2][T], polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), p = sp[i], w = /awp|ssg|nova|g3sg1|negev|xm1014|m249|scar20|bizon/.test(sk.g) ? .5 : /glock|deagle|p250|mp9|mac|mp7|duals|p2000|fiveseven|cz75|r8|tec9|zeus|mag7/.test(sk.g) ? .8 : .62; bin.push(st, mm); for (const z of [1, -1]) { const o = new V.Mesh(new V.PlaneGeometry(w, w), mm); o.position.set(p[0], p[1], z * (p[2] + .02)); if (z < 0) o.rotation.y = Math.PI; o.rotation.z = (i % 2 ? -.12 : .1) * z; o.renderOrder = 2; g.add(o); } });
  if (st >= 0 && STBOX[sk.g]) { const [x, y, z, s] = STBOX[sk.g], o = stModule(st, s, bin); o.position.set(x, y, z + .06 * s); g.add(o); }
  const root = new V.Group(); g.position.copy(c).multiplyScalar(-k); g.scale.setScalar(k); root.add(g);
  if (charm && A) { const h = charmMesh(charm), x = (A[0] - c.x) * k, y = (A[1] - c.y) * k - .64; for (let i = 0; i < 5; i++) { const l = new V.Mesh(new V.TorusGeometry(.055, .017, 6, 12), MAT.steel); l.position.set(x, y + .6 - i * .1, 0); l.rotation.y = i % 2 ? Math.PI / 2 : 0; root.add(l); } h.position.set(x, y - .28, 0); h.scale.setScalar(1.1); root.add(h); root.userData.charm = h; }
  shade(root); root.userData.free = () => { for (const d of bin) if (d.onBeforeCompile && d.isMaterial) { d.map = d.metalnessMap = d.roughnessMap = null; OLD.push(d); } else { d.dispose(); if (d.isCanvasTexture) rends(d.image); } while (OLD.length > 24) OLD.shift().dispose(); root.traverse(o => o.geometry && o.geometry.dispose()); }; return root;
}
const NEAR = { p2000: 'usp', fiveseven: 'p250', cz75: 'p250', r8: 'deagle', tec9: 'mac', zeus: 'glock', mag7: 'nova', scie: 'nova', xm1014: 'nova', mp5: 'ump', bizon: 'ump', m249: 'negev', scar20: 'g3sg1' }; // silhouettes de secours
function itemModel(sk, fl = .02, pat = 1, charm, stk, q = 1, st = -1) {
  const kn = sk.r === 4 && sk.g !== 'gloves', gl = sk.g === 'gloves', G = GUN[gl ? 'gants' : sk.g]; if (G) return forged(G, sk, fl, pat, charm, stk, q, st);
  // secours si le fichier des modèles n'a pas pu être chargé
  const m = new V.MeshPhysicalMaterial({ metalness: 1, roughness: 1, clearcoat: gl ? 0 : .6 * Math.max(0, 1 - fl * 2), clearcoatRoughness: .2 + fl * .5 }), b = new Build(m); (MODEL[sk.g] || MODEL[NEAR[sk.g]])(b); const g = b.g, box = new V.Box3().setFromObject(g); planarUV(g, box); const s = box.getSize(new V.Vector3()), k = Math.min(9.4 / s.x, 4.7 / s.y), [cv, orm] = skinCanvas(sk, fl, pat, q), t = tex(cv), u = tex(orm); u.encoding = V.LinearEncoding; m.map = t; m.metalnessMap = m.roughnessMap = u;
  const root = new V.Group(); g.position.copy(box.getCenter(new V.Vector3())).multiplyScalar(-k); g.scale.setScalar(k); root.add(g); shade(root); root.userData.free = () => { [m, t, u].forEach(d => d.dispose()); rends(cv); rends(orm); root.traverse(o => o.geometry && o.geometry.dispose()); }; return root;
}
function keyModel(c) { // clé de caisse
  const g = new V.Group(), k = mat(c, .55, .3), a = (geo, m, x = 0, y = 0, z = 0) => { const o = new V.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; }, cy = (r, l, m, z) => { const q = new V.CylinderGeometry(r, r, l, 20); q.rotateX(Math.PI / 2); return a(q, m, 0, 0, z); };
  cy(.085, 1.5, MAT.steel, -.1); cy(.15, .16, MAT.gold, .62); cy(.12, .08, MAT.gold, .4); for (const [z, h] of [[-.76, .24], [-.6, .16], [-.46, .28]]) a(new V.BoxGeometry(.07, h, .1), MAT.steel, 0, -h / 2 - .04, z);
  const s = new V.Shape([...Array(6)].map((_, i) => new V.Vector2(Math.cos(i * TAU / 6) * .55, Math.sin(i * TAU / 6) * .55))), h = new V.Path(); h.absarc(0, 0, .22, 0, TAU, true); s.holes.push(h); const e = new V.ExtrudeGeometry(s, { depth: .14, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }); e.translate(0, 0, -.07); const o = a(e, k, 0, 0, 1.2); o.rotation.y = Math.PI / 2; const r = a(new V.TorusGeometry(.3, .035, 8, 26), MAT.gold, 0, 0, 1.2); r.rotation.y = Math.PI / 2;
  return shade(g);
}
const CT = new Map(); function crateTex(c) { let t = CT.get(c.id); if (t) CT.delete(c.id); else { const n = c.n.replace(/^(Caisse|Collection) /, ''); t = [tex(crateCanvas(c.c, c.k, n, c.h)), tex(crateSide(c.c, c.k, n))]; for (const [k, v] of CT) { if (CT.size < 3) break; CT.delete(k); finCT(v); } } CT.set(c.id, t); return t; }
const finCT = t => { if (!t.n && ![...CT.values()].includes(t)) for (const q of t) { q.dispose(); rends(q.image); } }; // l'habillage part avec la dernière caisse qui le porte
// La caisse est assemblée une seule fois, puis ses pièces sont soudées par matière : six morceaux mobiles, cinq fois moins d'envois à la carte graphique.
let GAB = null; function gabarit() {
  if (GAB) return GAB; const mk = () => new V.MeshBasicMaterial(), face = mk(), flank = mk(), trim = mk(), acc = mk(), foam = mk(), body = [face, flank], M = [face, flank, trim, acc, foam, MAT.steel, MAT.gold, MAT.rubber], g = new V.Group();
  const sl = (w, h, d, m, x, y, z, p = g, bv = .12) => { const s = new V.Shape([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(q => new V.Vector2(...q))), b = Math.min(w, h, d) * bv, e = new V.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3 }); e.translate(0, 0, -d / 2 + b); const o = new V.Mesh(e, m); o.position.set(x, y, z); p.add(o); return o; };
  const cyl = (r, l, m, x, y, z, p = g, ax = 'x') => { const q = new V.CylinderGeometry(r, r, l, 18); ax === 'x' ? q.rotateZ(Math.PI / 2) : ax === 'z' && q.rotateX(Math.PI / 2); const o = new V.Mesh(q, m); o.position.set(x, y, z); p.add(o); return o; };
  const uv = (o, w, h, v0, v1) => { const G = o.geometry, p = G.attributes.position, u = G.attributes.uv, n = G.attributes.normal, caps = G.groups[0].count; for (let i = 0; i < p.count; i++) { if (i < caps) u.setXY(i, p.getX(i) / w + .5, v0 + (p.getY(i) / h + .5) * (v1 - v0)); else if (Math.abs(n.getY(i)) > .6) u.setXY(i, p.getX(i) / 6 + .5, p.getZ(i) / 3 + .5); else u.setXY(i, p.getZ(i) / 3 + .5, h > 1 ? p.getY(i) / 1.9 + .5 : .9 + p.getY(i) * .08); } }; // faces avant et flancs ont chacun leur dessin
  // cuve : quatre parois et un fond, donc un vrai intérieur
  uv(sl(6, 1.9, .2, body, 0, -.75, 1.4, g, .3), 6, 1.9, 0, .72); uv(sl(6, 1.9, .2, body, 0, -.75, -1.4, g, .3), 6, 1.9, 0, .72); for (const x of [-2.9, 2.9]) uv(sl(.2, 1.9, 2.9, body, x, -.75, 0, g, .3), 1, 1.9, 0, .72); sl(5.9, .2, 2.9, foam, 0, -1.6, 0); sl(5.6, .5, 2.6, foam, 0, -.55, 0);
  const lid = new V.Group(); lid.position.set(0, .25, -1.5); g.add(lid); uv(sl(6.04, .85, 3.04, body, 0, .4, 1.5, lid), 6.04, .85, .72, 1); for (const z of [.55, 1.05, 1.55, 2.05, 2.55]) sl(4.6, .09, .22, trim, 0, .85, z, lid, .3);
  for (const x of [-2.72, 2.72]) { sl(.5, 1.98, 3.12, trim, x, -.75, 0); sl(.5, .93, 3.16, trim, x, .4, 1.5, lid); for (const y of [-1.4, -.75, -.1]) cyl(.075, .05, MAT.steel, x, y, 1.57, g, 'z'); cyl(.075, .05, MAT.steel, x, .52, 3.09, lid, 'z'); const h = new V.Mesh(new V.TorusGeometry(.42, .07, 10, 24, Math.PI), MAT.steel); h.rotation.set(0, Math.PI / 2, 0); h.rotation.z = Math.PI; h.position.set(x + Math.sign(x) * .32, -.45, 0); g.add(h); }
  sl(5, .1, .12, trim, 0, .2, 1.52, g, .3); sl(5, .1, .12, trim, 0, .06, 3.04, lid, .3);
  sl(5.5, .1, 2.6, foam, 0, .0, 1.5, lid, .3);
  const latch = []; for (const x of [-1.6, 1.6]) { sl(.62, .5, .16, trim, x, -.04, 1.56); const q = new V.Group(); q.position.set(x, .42, 3.09); lid.add(q); sl(.4, .72, .13, acc, 0, -.22, .05, q); sl(.28, .1, .1, MAT.steel, 0, -.5, .13, q, .25); cyl(.06, .5, MAT.steel, 0, .12, .04, q); latch.push(q); }
  const lock = new V.Group(); lock.position.set(0, -.12, 1.6); g.add(lock); cyl(.36, .16, trim, 0, 0, 0, lock, 'z'); cyl(.29, .2, MAT.gold, 0, 0, .01, lock, 'z'); const slot = new V.Group(); lock.add(slot); cyl(.075, .24, MAT.rubber, 0, .05, .02, slot, 'z'); const sb = new V.Mesh(new V.BoxGeometry(.07, .2, .24), MAT.rubber); sb.position.set(0, -.06, .02); slot.add(sb); for (const x of [-2.2, 2.2]) sl(.8, .22, 2.6, trim, x, -1.78, 0);
  g.updateMatrixWorld(true); const nds = [g, lid, ...latch, lock, slot], inv = new V.Matrix4(), mx = new V.Matrix4();
  GAB = nds.map(nd => {
    const sac = new Map(); inv.copy(nd.matrixWorld).invert(); const va = o => { for (const e of o.children) { if (e.isMesh) { const G = e.geometry.index ? e.geometry.toNonIndexed() : e.geometry; G.applyMatrix4(mx.multiplyMatrices(inv, e.matrixWorld)); for (const r of Array.isArray(e.material) ? e.geometry.groups : [{ start: 0, count: G.attributes.position.count, materialIndex: 0 }]) { const i = M.indexOf(Array.isArray(e.material) ? e.material[r.materialIndex] : e.material); sac.has(i) || sac.set(i, []); sac.get(i).push([G, r.start, r.count]); } } else if (!nds.includes(e)) va(e); } }; va(nd);
    const parts = [...sac].map(([i, l]) => { const n = l.reduce((a, x) => a + x[2], 0), R = new V.BufferGeometry(); for (const [k, d] of [['position', 3], ['normal', 3], ['uv', 2]]) { const A = new Float32Array(n * d); let at = 0; for (const [G, s, c] of l) { A.set(G.attributes[k].array.subarray(s * d, (s + c) * d), at); at += c * d; } R.setAttribute(k, new V.BufferAttribute(A, d)); } R.computeBoundingSphere(); return [i, R]; });
    return { p: nd.position.clone(), dans: nd === g ? -1 : nds.indexOf(nd.parent), parts };
  }); return GAB;
}
const halo = f => halo[f] || (halo[f] = (() => { // lumières partagées par toutes les caisses, sans bord visible
  const c = document.createElement('canvas'), n = c.width = c.height = f ? 64 : 128, x = c.getContext('2d'); if (!f) { const q = x.createRadialGradient(64, 64, 4, 64, 64, 74); q.addColorStop(0, '#fffbe8'); q.addColorStop(.35, '#ffd878'); q.addColorStop(.75, '#b8701c'); q.addColorStop(1, '#3a1f08'); x.fillStyle = q; x.fillRect(0, 0, n, n); return tex(c); }
  const d = x.createImageData(n, n), s = k => k * k * (3 - 2 * k); for (let i = 0; i < n * n; i++) { const u = (i % n + .5) / n, v = 1 - ((i / n | 0) + .5) / n; d.data.set([255, 214, 120, 205 * s(Math.min(1, Math.min(u, 1 - u) * 3.4)) * s(Math.min(1, v * 5)) * (1 - v) ** 1.5], i * 4); } x.putImageData(d, 0, 0); return tex(c);
})());
const plat = (w, h) => plat[w + '|' + h] || (plat[w + '|' + h] = new V.PlaneGeometry(w, h)); // plans de lumière partagés
function crateModel(c) {
  const t = crateTex(c); t.n = (t.n || 0) + 1; const paint = m => new V.MeshPhysicalMaterial({ map: m, metalness: .32, roughness: .42, clearcoat: .55, clearcoatRoughness: .22 }), face = paint(t[0]), flank = paint(t[1]), trim = mat('#2a2e34', .8, .36), acc = mat(c.k, .6, .32), foam = mat('#17191d', 0, .95), mine = [face, flank, trim, acc, foam], M = [...mine, MAT.steel, MAT.gold, MAT.rubber];
  const nds = []; for (const { p, dans, parts } of gabarit()) { const o = new V.Group(); o.position.copy(p); for (const [i, G] of parts) o.add(new V.Mesh(G, M[i])); if (dans >= 0) nds[dans].add(o); nds.push(o); } const [g, lid, l0, l1, lock, slot] = nds, latch = [l0, l1];
  const bm = new V.MeshBasicMaterial({ map: halo(1), transparent: true, opacity: 0, blending: V.AdditiveBlending, depthWrite: false, side: 2 }); mine.push(bm); for (const [z, w, h] of [[-.7, 5.4, 3.2], [0, 5, 3.8], [.7, 5.4, 3]]) { const o = new V.Mesh(plat(w, h), bm); o.position.set(0, .22 + h / 2, z); o.userData.flat = 1; o.renderOrder = 5; g.add(o); }
  const gm = new V.MeshBasicMaterial({ map: halo(0), transparent: true, opacity: 0, toneMapped: false }); const glow = new V.Mesh(plat(5.6, 2.6), gm); glow.userData.flat = 1; glow.rotation.x = -Math.PI / 2; glow.position.y = .2; g.add(glow);
  const root = new V.Group(); g.position.y = .5; root.add(g); shade(root); root.userData = { lid, latch, lock, slot, glow: gm, beam: bm, g, free() { if (!mine.length) return; mine.splice(0).forEach(m => m.dispose()); gm.dispose(); t.n--; finCT(t); } }; return root;
}
class Stage { // une scène, une caméra, un éclairage de studio avec ombres
  constructor(cv, live) {
    const r = this.r = new V.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: !live, powerPreference: 'high-performance' }); r.outputEncoding = V.sRGBEncoding; r.toneMapping = V.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = V.PCFSoftShadowMap; r.setClearColor(0, 0); this.cv = cv;
    this.s = new V.Scene(); this.cam = new V.PerspectiveCamera(24, 1.6, .1, 100); this.cam.position.set(0, 0, 25);
    const e = new V.Scene(), L = (c, i, x, y, z, w, h) => { const m = new V.Mesh(new V.PlaneGeometry(w, h), new V.MeshBasicMaterial({ color: new V.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new V.Color('#10141a'); L('#ffe9c8', 7, -5, 7, 5, 6, 2); L('#fff6e6', 5, 4, 8, 2, 7, .7); L('#9fc4ff', 4, 9, 2, 4, 1.2, 9); L('#ffffff', 3.2, 0, 3, 10, 10, .5); L('#ffffff', 1.6, -3, -1, 10, .4, 6); L('#5f7fb5', 2, -10, 0, -2, 1.6, 8); L('#c98d4a', 1, 0, -8, 3, 12, 4);
    const p = new V.PMREMGenerator(r); this.s.environment = p.fromScene(e, .015).texture; p.dispose();
    const k = this.key = new V.DirectionalLight('#fff0d8', 1.75); k.position.set(-5, 9, 10); k.castShadow = true; k.shadow.mapSize.set(live ? 2048 : 1024, live ? 2048 : 1024); Object.assign(k.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); k.shadow.bias = -.0006; k.shadow.normalBias = .02; k.shadow.radius = 3; this.s.add(k);
    this.rim = new V.DirectionalLight('#8fb4ff', 1.1); this.rim.position.set(6, 3, -6); this.s.add(this.rim); this.low = new V.PointLight('#ffb870', .0, 30); this.low.position.set(0, -5, 6); this.s.add(this.low); this.pivot = new V.Group(); this.s.add(this.pivot); this.s.add(new V.HemisphereLight('#dfe8f5', '#4a4038', .34));
  }
  set(o) { if (this.o) { this.pivot.remove(this.o); this.o.userData.free && this.o.userData.free(); } this.o = o; if (o) this.pivot.add(o); }
  size(w, h, dpr = 1) { this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; const f = Math.tan(12 * Math.PI / 180) * 2; this.cam.position.z = Math.max(5.6 / f, 10.2 / f / this.cam.aspect); this.cam.updateProjectionMatrix(); }
  lighten() { this.key.shadow.mapSize.set(1024, 1024); if (this.key.shadow.map) { this.key.shadow.map.dispose(); this.key.shadow.map = null; } }
  mood(c) { this.rim.color.set(c || '#8fb4ff'); this.rim.intensity = c ? 3.2 : 1.6; this.low.color.set(c || '#ffb870'); this.low.intensity = c ? 1.1 : .35; } // la lumière prend la couleur de rareté
  draw() { this.r.render(this.s, this.cam); }
}
function backdrop(r) { // décor : ruelle ensoleillée inventée, rendue une seule fois en petit (donc floue et légère)
  const s = new V.Scene(), cam = new V.PerspectiveCamera(58, .5, .1, 120); s.fog = new V.Fog('#d9b98a', 12, 62); s.background = new V.Color('#9db4c0'); cam.position.set(1.2, 1.9, 9); cam.lookAt(0, 3.2, -10); const bin = [], M = c => { const m = new V.MeshStandardMaterial({ color: c, roughness: .95 }); bin.push(m); return m; }, wall = M('#c9a673'), dk = M('#8d6c45'), st = M('#a98a62'), grn = M('#5a6b45'), blu = M('#3f7184'), blk = M('#2a231b');
  const B = (m, x, y, z, w, h, d, ry = 0) => { const o = new V.Mesh(new V.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; s.add(o); return o; };
  B(st, 0, -.5, -20, 60, 1, 90); B(wall, -8, 5, -10, 6, 11, 40); B(dk, -4.9, 10.7, -10, .7, .6, 40); B(wall, 8.6, 4, -14, 6, 9, 26); B(dk, 5.4, 8.7, -14, .8, .5, 26); for (const z of [0, -7, -14]) { B(blk, -4.95, 1.7, z, .2, 3.6, 1.9); B(blu, -4.9, 6.6, z, .3, 2, 1.4); B(dk, -4.7, 5.4, z, .5, .2, 1.9); } for (const z of [-4, -11, -18]) { B(blk, 5.55, 5, z, .2, 1.9, 1.4); B(blu, 5.2, 6.4, z, 1.1, .12, 2.2).rotation.z = .5; }
  B(wall, -3.6, 4.5, -27, 3.4, 10, 3); B(wall, 4, 4.5, -27, 3.6, 10, 3); B(wall, 0, 8.6, -27, 8, 3.6, 3); B(st, 0, 10.8, -27, 12, .8, 3.6); const dome = new V.Mesh(new V.SphereGeometry(3.4, 24, 14, 0, TAU, 0, 1.6), blu); dome.position.set(2, 14.4, -44); s.add(dome); B(wall, 2, 10, -44, 7, 9, 7); B(wall, -9, 13, -48, 3.4, 26, 3.4);
  for (const [x, y, z, k, a, m] of [[3.6, .8, -3, 1.6, .2, dk], [4.2, .8, -5, 1.6, -.1, grn], [3.8, 2.2, -4, 1.2, .5, dk], [-3.6, .7, -9, 1.4, .3, grn], [-3.4, .6, -7.3, 1.2, .8, dk], [2.6, .6, -13, 1.2, .1, dk]]) B(m, x, y, z, k, k, k, a);
  const sun = new V.DirectionalLight('#ffcf90', 2.2); sun.position.set(14, 22, 4); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, far: 80 }); sun.shadow.mapSize.set(1024, 1024); sun.target.position.set(0, 0, -14); s.add(sun, sun.target, new V.HemisphereLight('#a9c6df', '#8a6a44', 1.1));
  r.setPixelRatio(1); r.setSize(240, 480, false); r.render(s, cam); const u = r.domElement.toDataURL('image/jpeg', .86); s.traverse(o => o.geometry && o.geometry.dispose()); bin.forEach(m => m.dispose()); sun.shadow.map && sun.shadow.map.dispose(); return u;
}
