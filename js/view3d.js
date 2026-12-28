// Inspection en plein écran : tourner, retourner, zoomer. Ouverte depuis la fiche d'un skin ou le marché.
const VIEWS = { face: [.1, -.25, 1], dos: [.1, Math.PI - .25, 1], dessus: [1.05, -.2, 1], pres: [.12, -.5, 1.9] };
let v3 = null; // { el, obj, back }
function setView(n) { const [x, y, z] = VIEWS[n]; L.spin = 0; L.vy = 0; L.z = z; live.pivot.rotation.set(x, y, 0); live.pivot.scale.setScalar(z); L.touch = performance.now(); }
function open3d(o) { if (v3) close3d();
  const k = SK[o.s], c = RAR[k.r].c, el = document.createElement('div'), own = OWNIMG[k.g];
  el.id = 'insp'; el.style.setProperty('--c', c); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = `<button class="x" data-a="v3close" aria-label="Fermer">${ic('x')}</button><header3><span class="tag">${RAR[k.r].n}</span><h2>${name(o)}</h2><small>${WEAR[wearOf(o.f)].n} · usure ${o.f.toFixed(6).replace('.', ',')} · motif ${o.p}</small></header3><div class="stage full"></div>${own ? '' : `<button class="btn v3look" data-a="v3look">Examiner</button><div class="v3bar">${[['face', 'Face'], ['dos', 'Dos'], ['dessus', 'Dessus'], ['pres', 'Gros plan']].map(([n, l]) => `<button class="btn" data-a="v3view" data-v="${n}">${l}</button>`).join('')}<button class="btn go" data-a="v3spin" aria-pressed="true">Rotation</button></div><p class="v3tip">Glisse pour tourner, pince pour zoomer</p>`}`;
  document.body.append(el); v3 = { el, obj: o }; const m = mdl(o); mount($('.stage', el), m, 2); live.mood(c); SFX.draw(k.g);
}
function close3d() { if (!v3) return; const o = v3.obj; mount(null); v3.el.remove(); v3 = null; const s = $('.stage', sheet); if (!sheet.hidden && s) mount(s, mdl(o)); }
ACT.v3open = v => { const o = find(v) || market().find(q => q.key === v); if (o) open3d(o); };
ACT.v3close = close3d;
ACT.v3view = v => setView(v);
let looking = 0;
ACT.v3look = () => {
  if (!v3 || looking) return; const g = SK[v3.obj.s].g, knife = KNIVES.includes(g); setView('face'); looking = 1; let mid = 0; knife ? SFX.flick() : SFX.draw(g);
  anim(knife ? 2600 : 3000, k => {
    if (!v3 || L.ptr.size) return false; const e = k * k * (3 - 2 * k), bump = Math.sin(k * Math.PI), P = live.pivot; L.touch = performance.now();
    if (knife) P.rotation.set(.1 + bump * .7, -.25 + e * TAU * 2, Math.sin(k * TAU) * .45);
    else P.rotation.set(.1 + bump * .55, -.25 + Math.sin(k * TAU) * 1.15, Math.sin(k * TAU * 1.5) * .22 * bump);
    P.scale.setScalar(1 + bump * .18);
    if (!mid && k > .55) { mid = 1; knife ? SFX.draw(g) : SFX.latch(); }
  }).then(() => { looking = 0; });
};
ACT.v3spin = (v, e, b) => { L.spin = L.spin === 2 ? 0 : 2; L.touch = performance.now(); b.setAttribute('aria-pressed', L.spin === 2); };
addEventListener('keydown', e => { if (e.key === 'Escape' && v3) { e.stopImmediatePropagation(); close3d(); } }, true);
