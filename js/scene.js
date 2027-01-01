// L'écran principal : une caisse, un seul bouton, tout en mouvement.
// Une seule horloge anime la caisse, l'ouverture et le gain. Le reste du jeu est rangé dans « Jeux » et derrière le niveau.
(() => {
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg01 = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k, R = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
  const out = k => 1 - (1 - k) ** 3, inn = k => k * k * k, doux = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, back = (k, s = 1.9) => 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2;
  const spring = (t, f = 3.2, d = 5) => t < 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(t * f * Math.PI), now = () => performance.now() / 1000;
  const hex = (c, k) => { const q = new V.Color(c); k < 0 ? q.multiplyScalar(1 + k) : q.lerp(new V.Color('#fff'), k); return '#' + q.getHexString(); };
  const fond = c => `radial-gradient(circle at 50% 46%,${c} 0,${hex(c, -.36)} 36%,${hex(c, -.74)} 74%,${hex(c, -.86)} 100%)`, rayons = c => `repeating-conic-gradient(from 0deg,${c}00 0deg,${c}30 5deg,${c}30 11deg,${c}00 16deg,${c}00 24deg)`;
  // couleur de la pièce : une par caisse, puis une par rareté au moment du gain
  const PIECE = { recrue: '#5c7a2e', mistral: '#1b6a99', bitume: '#93430f', garnison: '#5f7423', kitsune: '#9c1f4a', gants: '#83368a', givre: '#2b7dab', canif: '#35748f', orage: '#4a2fa0', faubourg: '#a86b0c', carnaval: '#961d82', nocturne: '#2c3494', lames: '#80600f', volcan: '#a5300f', abysse: '#0a7275', cathedrale: '#37439f', archives: '#8d5b1a', ecusson: '#3f7a2a', magot: '#8a5a10', origami: '#0b6c75', bestiaire: '#8a1233', teletel: '#127068', capsules: '#6628b0', catch: '#a3162e' };
  const GAIN = ['#2a45c4', '#5f2cc0', '#a51fae', '#b52626', '#b57c10'], piece = c => PIECE[c.id] || c.c;
  const RAYON = [...CASES, ...EXTRAS].filter(c => !c.hidden).sort((a, b) => a.price - b.price), rang = id => Math.max(0, RAYON.findIndex(c => c.id === id));
  I.cadeau = 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C8 7 7 3 9.500 3S12 7 12 7s0-4 2.500-4S16 7 12 7'; I.duel = 'M4 5l9 9M13 11l3 3-3 3-3-3M20 5l-9 9M4 20l4-4M20 20l-4-4'; I.note = 'M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0M19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0'; I.roue = 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 3v18M3 12h18M5.600 5.600l12.800 12.800M18.400 5.600 5.600 18.400'; I.liste = 'M4 7l2 2 3-4M4 16l2 2 3-4M12 7h8M12 17h8'; I.grille = 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'; I.canard = IC.acc; I.vitrine = IC.vit; I.coupe = IC.succes; I.journal = IC.journal; I.stats = IC.stats;

  // ---------- rien ne doit pouvoir bloquer un bouton ----------
  const VERSION = '43.4'; let dernier = ''; const souci = e => { dernier = String(e && (e.message || e.reason && e.reason.message || e.reason) || e).slice(0, 140); console.warn(e); };
  addEventListener('error', souci); addEventListener('unhandledrejection', souci);
  for (const k in SFX) if (typeof SFX[k] === 'function') { const f = SFX[k]; SFX[k] = function () { try { return f.apply(this, arguments); } catch (e) { souci(e); } }; } // un son en panne n'arrête plus le jeu
  // Les gros boutons obéissent au doigt lui-même : ni le clic d'iOS, ni un défilement, ni un calque posé dessus ne peuvent les rendre muets.
  // Les autres boutons gardent le clic normal, avec un rattrapage si iOS l'avale.
  let agi = { t: -1e4, x: 0, y: 0 }; {
    const D9 = new Map(), T9 = new Map(), but = e => { const b = e && e.closest && e.closest('[data-a]'); return b && !b.disabled && !e.closest('input,select,textarea,label') ? b : null; }, cle = b => b.dataset.a + '|' + (b.dataset.v || ''); let clic = { t: 0, k: '' }, force = null, defile = -1e4;
    const vise = (x, y) => { if (!on || !over.hidden || !sheet.hidden || v3) return null; for (const b of $$(mode === 'home' ? '.fl,.bas9 button,.bul9' : mode === 'win' ? '.fl,.fin9 button' : '.rien9', sc)) { const r = b.getBoundingClientRect(); if (!b.hidden && !b.disabled && r.width && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return b; } return null; };
    const pose9 = (M, id, x, y) => { const b = vise(x, y); if (b) { M.set(id, { x, y, t: performance.now(), k: cle(b) }); return b; } M.delete(id); return null; };
    const leve9 = (M, id, x, y) => { const d = M.get(id); M.delete(id); if (!d) return false; const t = performance.now(); if (agi.t >= d.t || t - d.t > 1200 || Math.hypot(x - d.x, y - d.y) > 26) return true; const b = vise(d.x, d.y); if (!b || cle(b) !== d.k) return true; agi = { t, x: d.x, y: d.y }; b.click(); return true; };
    const insiste = b => b && /^open/.test(b.dataset.a) && compteAppui();
    addEventListener('scroll', () => defile = performance.now(), { passive: true, capture: true });
    addEventListener('pointerdown', e => { force = null; if (e.pointerType === 'mouse') return; const g = pose9(D9, e.pointerId, e.clientX, e.clientY); if (g) return insiste(g); agi.t = -1e4; const b = but(e.target), t = performance.now(); if (b && t - defile > 250) D9.set(e.pointerId, { x: e.clientX, y: e.clientY, t, k: cle(b), simple: 1 }); }, { passive: true, capture: true });
    addEventListener('pointercancel', e => D9.delete(e.pointerId), { passive: true, capture: true });
    addEventListener('pointerup', e => { const d = D9.get(e.pointerId); if (d && !d.simple) return void leve9(D9, e.pointerId, e.clientX, e.clientY); D9.delete(e.pointerId); const t = performance.now(); if (!d || t - d.t > 700 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) return; setTimeout(() => { if (clic.t >= t - 5 && clic.k === d.k || defile > d.t) return; const b = but(document.elementFromPoint(d.x, d.y)); if (!b || cle(b) !== d.k) return; b.click(); force = d.k; }, 130); }, { passive: true, capture: true });
    addEventListener('touchstart', e => { for (const c of e.changedTouches) pose9(T9, c.identifier, c.clientX, c.clientY); }, { passive: true, capture: true });
    addEventListener('touchend', e => { for (const c of e.changedTouches) leve9(T9, c.identifier, c.clientX, c.clientY); }, { passive: true, capture: true });
    addEventListener('touchcancel', e => { for (const c of e.changedTouches) T9.delete(c.identifier); }, { passive: true, capture: true });
    addEventListener('click', e => { if (!e.isTrusted) return; const t = performance.now(), b = but(e.target), k = b && cle(b); if (t - agi.t < 600 && Math.hypot(e.clientX - agi.x, e.clientY - agi.y) < 30 || b && force === k) { force = null; e.stopImmediatePropagation(); e.preventDefault(); return; } if (b) clic = { t, k }; }, true);
  }
  // trois appuis sur « Ouvrir » sans rien ouvrir : on remet tout à zéro, on ouvre par le chemin le plus court, et si ça rate on écrit pourquoi
  let appuis = [], ouvertes = -1, images = 0; function compteAppui() {
    const t = performance.now(), v = S.st.open + '|' + S.inv.length + '|' + mode; if (v !== ouvertes) { ouvertes = v; appuis = []; } appuis = appuis.filter(x => t - x < 4000); appuis.push(t); if (appuis.length < 3) return;
    setTimeout(() => { if (S.st.open + '|' + S.inv.length + '|' + mode !== v || !on || !over.hidden || !sheet.hidden) return; appuis = []; debloque(); }, 250);
  }
  function debloque() {
    const code = [VERSION, { home: 'accueil', open: 'ouverture', win: 'gain' }[mode] || mode, busy ? 'occupé' : 'libre', document.hidden ? 'cachée' : 'visible', v3 ? 'vue' : '', chute ? 'chute' : '', file9 ? 'attente' : '', images + ' images', dernier].filter(Boolean).join(' · '), a = S.st.open; let sous = S.coins; console.warn('Déblocage', code);
    try { if (v3) { v3.el.remove(); v3 = null; } busy = false; chute = tire = file9 = null; auto = null; range(); libere(); etat('home'); if (plein()) vider(); sous = S.coins; const t = cible(cur, count); if (!plein()) ouvre(t.id, t.n); } catch (e) { souci(e); secours(); }
    if (S.st.open === a) { S.coins = sous; save(); head(); busy = false; etat('home'); sync(); toast('Blocage. Envoie une capture : ' + code); clearTimeout(tT); } // reste affiché jusqu'au prochain message
  }

  // ---------- décor de la scène ----------
  const sc = document.createElement('div'); sc.id = 'sc'; sc.hidden = true; sc.dataset.m = 'home';
  const grain = () => { const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'), d = x.createImageData(220, 220); for (let i = 0; i < d.data.length; i += 4) { const q = Math.random(); d.data[i] = d.data[i + 1] = d.data[i + 2] = q > .5 ? 255 : 0; d.data[i + 3] = Math.abs(q - .5) * 42; } x.putImageData(d, 0, 0); return c.toDataURL(); };
  sc.innerHTML = `<div class="pf a"></div><div class="pf b"></div><div class="pf c"></div><div class="pf noir"></div><div class="ry9"></div><div class="pf grain9"></div><div class="mots9" aria-hidden="true"></div><div class="hit9"></div>
<button class="fl fg" data-a="glisse" data-v="-1" aria-label="Caisse précédente">${ic('back')}</button><button class="fl fd" data-a="glisse" data-v="1" aria-label="Caisse suivante">${ic('back')}</button>
<button class="bul9" data-a="cadeau" hidden></button>
<div class="bas9"><p class="pt9"></p><div class="pips9" aria-hidden="true">${'<i></i>'.repeat(10)}</div><div class="rang9"><button class="go9" data-a="open"></button><button class="nb9" data-a="nbplus"></button></div></div>
<div class="img9" aria-hidden="true"></div><div class="gn9" aria-live="polite"></div><div class="lots9"></div>
<div class="fin9"><button class="go9 blanc" data-a="openre"></button><div class="duo9"><button data-a="garder">Garder</button><button data-a="sellgain"></button></div></div>
<p class="auto9"></p><div class="eclair9"></div>`;
  $('#veil').after(sc); const q = s => $(s, sc), pa = q('.pf.a'), pb = q('.pf.b'), pc = q('.pf.c'), noir = q('.noir'), ry = q('.ry9'), mots = q('.mots9'), hit = q('.hit9'), go = q('.bas9 .go9'), nbB = q('.nb9'), pips = [...q('.pips9').children], pt = q('.pt9'), bul = q('.bul9'), gn = q('.gn9'), lots = q('.lots9'), re = q('.fin9 .go9'), vend = q('[data-a=sellgain]'), eclair = q('.eclair9'), img9 = q('.img9'), autoT = q('.auto9'); q('.grain9').style.backgroundImage = `url(${grain()})`;
  $('#me').insertAdjacentHTML('afterend', `<button id="chx9" data-a="toutes">${ic('grille')}<b>Choisir</b></button>`);
  const cri = document.createElement('div'); cri.id = 'cri'; cri.setAttribute('role', 'status'); document.body.append(cri);

  // ---------- particules : un seul canevas au-dessus de tout, éteint quand rien ne vole ----------
  const fx = document.createElement('canvas'); fx.id = 'fx9'; fx.hidden = true; document.body.append(fx); const X9 = fx.getContext('2d'); let vols = [], fxw = 0, fxh = 0, fxd = 1;
  function eclats(x, y, col, n, o = {}) { const L9 = []; for (let i = 0; i < n; i++) { const a = o.dir !== undefined ? o.dir + (R() - .5) * (o.fan || 1) : R(6.283), v = (o.v || 900) * R(.25, 1.15) * G.f; L9.push({ vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: (o.s || 7) * R(.4, 1.4) * G.f, l: (o.l || 1) * R(.5, 1.3), c: col[i % col.length], w: (R() - .5) * 18, x: o.large ? (R() - .5) * o.large : 0 }); } vols.push({ t: now() + (o.apres || 0), x, y, L9, o, fin: (o.l || 1) * 1.3 }); }
  function pieces9(x, y, n, d = .75, apres = 0) { const [X1, Y1] = bourse(), L9 = []; for (let i = 0; i < n; i++) { const a = R(6.283), v = R(60, 210); L9.push({ dx: Math.cos(a) * v, dy: Math.sin(a) * v, t: R(.28), w: R(6, 14), p: R(6) }); } vols.push({ t: now() + apres, x, y, X1, Y1, L9, d, or: 1, fin: d + .72 }); }
  const anneau = (x, y, c, r = 420, d = .6, lw = 26, apres = 0) => vols.push({ t: now() + apres, x, y, c, r: r * G.f, d, lw: lw * G.f, rond: 1, fin: d });
  function dessineFx(t) {
    vols = vols.filter(b => t - b.t < b.fin); if (!vols.length) { if (!fx.hidden) { X9.setTransform(1, 0, 0, 1, 0, 0); X9.clearRect(0, 0, fx.width, fx.height); fx.hidden = true; } return; }
    if (fx.hidden || fxw !== innerWidth || fxh !== innerHeight) { fx.hidden = false; fxw = innerWidth; fxh = innerHeight; fxd = Math.min(G.q > 1.6 ? 2 : 1.5, devicePixelRatio || 1); fx.width = fxw * fxd; fx.height = fxh * fxd; }
    X9.setTransform(fxd, 0, 0, fxd, 0, 0); X9.clearRect(0, 0, fxw, fxh);
    for (const b of vols) {
      const u0 = t - b.t; if (u0 < 0) continue;
      if (b.rond) { const k = u0 / b.d; X9.save(); X9.globalCompositeOperation = 'lighter'; X9.strokeStyle = b.c; for (const [w, a] of [[1.5, .18], [.8, .35], [.28, 1]]) { X9.globalAlpha = (1 - k) ** 1.6 * a; X9.lineWidth = b.lw * w * (1 - k) + 1; X9.beginPath(); X9.arc(b.x, b.y, out(k) * b.r, 0, 7); X9.stroke(); } X9.restore(); continue; }
      if (b.or) { for (const p of b.L9) { const u = u0 - p.t * .5; if (u < 0) continue; const k = cl((u - .25 - p.t) / b.d); if (k >= 1) continue; const e = out(cl(u / .35)), g = inn(k) * .4 + k * k * .6, x = mix(b.x + p.dx * e, b.X1, g) + Math.sin(k * 3.14) * p.dx * .4, y = mix(b.y + p.dy * e, b.Y1, g), s = 13 * (1 - .4 * k), w = Math.cos(u * p.w + p.p), aw = Math.abs(w); X9.save(); X9.translate(x, y); for (const [c, rx, r, ox] of [['#a8690c', aw * s + 1.5, s, 2 * Math.sign(w)], ['#ffce45', aw * s + .6, s, 0], ['#ffe99a', aw * s * .66, s * .68, 0]]) { X9.fillStyle = c; X9.beginPath(); X9.ellipse(ox, ox ? 1.5 : 0, rx, r, 0, 0, 7); X9.fill(); } X9.fillStyle = '#c98613'; X9.scale(aw, 1); X9.font = '700 15px "Saira Condensed"'; X9.textAlign = 'center'; X9.fillText('$', 0, 5.2); X9.restore(); } continue; }
      const g = (b.o.g === undefined ? 900 : b.o.g) * G.f, D = b.o.d || 3, e = (1 - Math.exp(-D * u0)) / D, f = Math.exp(-D * u0); X9.save(); X9.lineCap = 'round'; if (!b.o.papier) X9.globalCompositeOperation = 'lighter';
      for (const p of b.L9) { const k = u0 / p.l; if (k > 1) continue; const x = b.x + p.x + p.vx * e, y = b.y + p.vy * e + g * u0 * u0 / 2; X9.globalAlpha = 1 - k * k; X9.fillStyle = X9.strokeStyle = p.c;
        if (b.o.papier) { X9.save(); X9.translate(x, y); X9.rotate(p.w * u0); X9.scale(Math.cos(p.w * u0 * 1.3), 1); X9.fillRect(-p.s, -p.s * .5, p.s * 2, p.s); X9.restore(); } else { X9.lineWidth = p.s * (1 - k) * .6 + .4; X9.beginPath(); X9.moveTo(x, y); X9.lineTo(x - p.vx * f * .028, y - (p.vy * f + g * u0) * .028); X9.stroke(); } }
      X9.restore();
    }
  }

  // ---------- bourse et niveau : l'argent défile, les pièces volent vers lui ----------
  let doigt = { x: 0, y: 0, t: -9 }; addEventListener('pointerdown', e => doigt = { x: e.clientX, y: e.clientY, t: now() }, { passive: true, capture: true });
  const B9 = { v: S.coins, a: S.coins, but: S.coins, t: 0, attend: 0, seul: 0 }, bourse = () => { const r = $('#coins').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  head = () => {
    rankUp(); const me = $('#me'), xpk = cl(S.xp / need(S.lv)); if (!$('.ring9', me)) me.innerHTML = `<svg class="ring9" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="20"/><circle class="xp9" cx="23" cy="23" r="20" transform="rotate(-90 23 23)"/><text x="23" y="30.500" text-anchor="middle"></text></svg>`;
    $('text', me).textContent = S.lv; $('.xp9', me).style.strokeDashoffset = 125.66 * (1 - xpk); me.setAttribute('aria-label', `Niveau ${S.lv}, profil et réglages`); $('#stars').innerHTML = ic('star') + S.stars;
    if (S.coins !== B9.but || !$('#coins').firstChild) { const gros = S.coins - B9.but, clic = tab === 'game' && gameSeg === 'tap' && over.hidden && sheet.hidden; if (gros > 0 && !B9.seul && now() - doigt.t < 1) { pieces9(doigt.x, doigt.y, clic ? 2 : Math.round(cl(4 + Math.log2(1 + gros / 20) * 2.2, 5, 26)), .6); if (!clic) B9.attend = now() + .55; } B9.a = B9.v; B9.but = S.coins; B9.t = 0; B9.d = clic ? .15 : .7; if (!$('#coins').firstChild) { B9.v = B9.but; peintBourse(); } }
  };
  goutte = g => { B9.v += g; B9.a += g; B9.but += g; if (B9.v === B9.but) peintBourse(); };
  const peintBourse = () => { $('#coins').innerHTML = cr(Math.round(B9.v)); };
  function tickBourse(t, dt) { if (S.abs) return; if (B9.attend === 1e9 && sheet.hidden) { B9.attend = now() + .6; pieces9(G.W / 2, G.H * .5, 42, .75); SFX.sell(); setTimeout(SFX.coin, 420); setTimeout(SFX.coin, 640); buzz(2); } if (B9.v === B9.but || t < B9.attend) return; const el = $('#coins'); if (!B9.t) el.classList.toggle('plus9', B9.but > B9.a); B9.t += dt; const k = cl(B9.t / (B9.d || .7)); B9.v = k < 1 ? mix(B9.a, B9.but, out(k)) : B9.but; peintBourse(); if (k === 1) el.classList.remove('plus9'); }

  // ---------- grandes annonces : niveau, rang, caisse débloquée ----------
  const file = []; let criFin = 0; const annonce = (t, s, c, f) => file.push({ t, s, c, f });
  function crier(t) {
    if (t < criFin) return; if (cri.className) { cri.className = ''; criFin = t + .25; return; } if (!file.length || busy || !over.hidden || !sheet.hidden || v3) return; if (tab !== 'case') { const a = file.shift(); toast(`${a.t} ${a.s}`); a.f && a.f(); criFin = t + 2.3; return; }
    if (mode !== 'home' && !(mode === 'win' && o9 && o9.n === 1 && o9.a > o9.T0 + 1.5)) return; const a = file.shift(); cri.style.setProperty('--c', a.c); cri.innerHTML = `<b>${a.t}</b><span>${a.s}</span>`; toise.font = '700 100px "Saira Condensed"'; cri.firstChild.style.fontSize = Math.min(58 * G.f, 100 * (innerWidth - 36) / toise.measureText(a.t.toUpperCase()).width) + 'px'; cri.className = 'on'; criFin = t + 2.4; const r = cri.getBoundingClientRect(), y = r.top + 40; anneau(G.W / 2, y, a.c, 380, .7, 34); eclats(G.W / 2, y, [a.c, '#fff', hex(a.c, .5)], 60, { v: 1100, l: 1.6, s: 7, papier: 1, g: 700, d: 2.4 }); SFX.up(); buzz(2); a.f && a.f();
  }
  onLevel = () => annonce(`Niveau ${S.lv}`, `+${usd(S.lv * 100)}, 2 étoiles, 1 colis`, '#ffd84a');
  rankUp = () => { const i = rankIx(); if (i <= (S.topRank ?? -1)) return; const vieux = S.topRank === undefined && i > 0; S.topRank = i; save(); if (!vieux) annonce(ELO[i][0], 'Nouveau rang', '#8fd0ff'); };
  annonceSucces = () => { const a = aPrendre().find(x => !annonces.has(x.n)); if (a) { annonces.add(a.n); annonce(a.n, `Succès débloqué, +${usd(a.r)}`, '#8fe07f'); } };

  // ---------- retour après une absence : la somme gagnée s'affiche en grand, un toucher la verse dans la bourse ----------
  const duree = s => { const m = Math.max(1, Math.round(s / 60)), h = Math.floor(m / 60); return h ? `${h} h ${String(m % 60).padStart(2, '0')}` : `${m} min`; };
  function accueil() {
    if (!S.abs || busy || chute || file9 || v3 || bomb || mine && !mine.end || mode === 'open' || mode === 'relance' || !over.hidden || !sheet.hidden || cri.className || $('.boot')) return;
    const a = S.abs; delete S.abs; save(); if (!(a.g > 0)) return; if (a.s < 300) { annonce('+' + usd(a.g), 'Gagnés pendant ton absence', '#ffce45'); file.unshift(file.pop()); return; }
    B9.v = B9.a = Math.max(0, S.coins - a.g); B9.but = S.coins; B9.t = 0; B9.d = .9; B9.attend = 1e9; peintBourse();
    show(sheet, `<div class="abs9" style="--f:${G.f};background:${fond('#b57c10')}"><i class="ry9" style="background:${rayons('#ffdf8a')}"></i><img src="${render('case|' + cur)}" alt=""><p>Pendant ton absence</p><h1></h1><p>${duree(a.s)}${a.p ? `, coffre plein au bout de ${capH()} h` : ''}</p><button class="go9" data-a="recolte">Récupérer</button></div>`, '#8a5a10'); compte($('h1', sheet), a.g, 1100); SFX.up(); buzz(2);
  }

  // ---------- mesures et caméra ----------
  const G = { W: 440, H: 956, f: 1, U: 52.3, dx: 0, cote: 0, q: Math.min(2, devicePixelRatio || 1) }, YC = -.5, px9 = (x, y) => [G.W / 2 + G.dx + x * G.U, G.H / 2 - y * G.U];
  function mesure() {
    G.W = sc.clientWidth || innerWidth; G.H = sc.clientHeight || innerHeight; G.cote = +(G.W > G.H && G.H < 560); G.dx = G.cote ? -G.W * .23 : 0; sc.classList.toggle('cote', !!G.cote); G.f = G.cote ? cl(G.H / 560, .5, 1) : cl(Math.min(G.W / 440, G.H / 900), .5, 1.5); G.U = 52.3 * G.f; sc.style.setProperty('--f', G.f); cri.style.setProperty('--f', G.f); sc.style.setProperty('--nb', ($('#nav').offsetHeight || 80) + 'px'); sc.style.setProperty('--tete', ($('header').offsetHeight || 60) + 'px'); const hp = pt.getBoundingClientRect().top; if (hp) serre = G.cote ? 1 : cl((YC - (G.H / 2 - hp + sc.getBoundingClientRect().top) / G.U) / 4.15, .6, 1);
    if (!prise) return; const r = live.r; r.setPixelRatio(G.q); r.setSize(G.W, G.H, false); SG.position.x = G.dx / G.U; live.cam.aspect = G.W / G.H; live.cam.position.set(0, 0, G.H / (2 * Math.tan(12 * Math.PI / 180) * G.U)); live.cam.updateProjectionMatrix(); for (const e of mots.children) taille(e);
  }
  addEventListener('resize', () => { if (on) mesure(); }); document.fonts && document.fonts.ready.then(() => { for (const e of mots.children) taille(e); });

  // ---------- la vue 3D unique est prêtée à l'écran principal, puis rendue aux fiches ----------
  let on = false, prise = false, mode = 'home', t9 = 0; const SG = new V.Group(), cv9 = live.cv;
  const lueur = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new V.CanvasTexture(c); }, GT = lueur();
  const halo = (w, h, c, add = 1) => { const m = new V.Mesh(new V.PlaneGeometry(w, h), new V.MeshBasicMaterial({ map: GT, color: c, transparent: true, opacity: 0, depthWrite: false, blending: add ? V.AdditiveBlending : V.NormalBlending, toneMapped: false })); m.castShadow = m.receiveShadow = false; return m; };
  const ombre = halo(9, 1.7, '#000', 0), H1 = halo(17, 17, '#fff'), H2 = halo(8, 3, '#fff'); ombre.position.set(0, -5.4, -1); H1.position.z = -6; H2.position.z = 2.6; SG.add(ombre, H1, H2);
  const mount9 = mount; mount = (el, obj, s) => { if (el) rendre(); return mount9(el, obj, s); };
  const CAM = {}; function prendre() { if (prise) return; if (L.el) mount9(null); prise = true; const k = live.key, m = k.shadow.camera; for (const n of ['left', 'right', 'top', 'bottom', 'far']) CAM[n] = m[n]; Object.assign(m, { left: -11, right: 11, top: 11, bottom: -11, far: 50 }); m.updateProjectionMatrix(); k.position.set(-8, 14, 16); live.pivot.visible = false; live.s.add(SG); live.mood(null); cv9.className = 'toile9'; sc.insertBefore(cv9, hit); mesure(); }
  function rendre() { if (!prise) return; prise = false; Object.assign(live.key.shadow.camera, CAM); live.key.shadow.camera.updateProjectionMatrix(); live.key.position.set(-5, 9, 10); live.pivot.visible = true; live.s.remove(SG); live.mood(null); cv9.className = ''; cv9.style.transform = ''; cv9.remove(); live.r.setClearColor(0, 0); }

  // ---------- caisses : construites à la demande, copiées quand on en ouvre plusieurs ----------
  const KS = new Map(), RANGE = { 1: [[0, 0, 1.12]], 2: [[0, 1.75, .8], [0, -2.1, .8]], 3: [[0, 1.75, .66], [-1.95, -1.6, .58], [1.95, -1.6, .58]], 4: [[-1.95, 1.5, .58], [1.95, 1.5, .58], [-1.95, -1.6, .58], [1.95, -1.6, .58]], 5: [[-1.95, 2.3, .56], [1.95, 2.3, .56], [0, -.1, .56], [-1.95, -2.5, .56], [1.95, -2.5, .56]] };
  let nbV = 1, serre = 1; const ranger = n => n < 2 || serre === 1 ? RANGE[n] : RANGE[n].map(([x, y, s]) => [x, y * serre, s * serre]); // petit écran : on resserre pour ne pas toucher le texte
  function caisse(id) {
    let k = KS.get(id); if (k) return k;
    const m = crateModel(CASE[id]), u = m.userData; u.lid.name = 'lid'; u.latch.forEach((l, i) => l.name = 'l' + i); k = { id, m, u, subs: [] };
    m.visible = false; k.subs.push(sous(k, u.g)); SG.add(m); KS.set(id, k); if (KS.size > 5) { const i = rang(cur), loin = [...KS.keys()].sort((a, b) => Math.abs(rang(b) - i) - Math.abs(rang(a) - i))[0]; if (loin !== id) jette(loin); } return k;
  }
  const sous = (k, g) => { const P = new V.Group(); P.add(g); k.m.add(P); return { P, g, lid: g.getObjectByName('lid'), latch: [g.getObjectByName('l0'), g.getObjectByName('l1')], x: 0, y: 0, s: 0 }; };
  function jette(id) { const k = KS.get(id); if (!k) return; KS.delete(id); SG.remove(k.m); k.u.free && k.u.free(); }
  function combien(k, n) { while (k.subs.length < n) k.subs.push(sous(k, k.u.g.clone(true))); }

  // ---------- nom géant derrière la caisse ----------
  const toise = document.createElement('canvas').getContext('2d'), nomDe = c => c.n.replace(/^Caisse /, '');
  function taille(e) { toise.font = '700 100px "Saira Condensed"'; const w = toise.measureText(e.textContent.toUpperCase()).width || 300, large = (G.cote ? G.W * .5 : Math.min(G.W, 560 * G.f)) - 30 * G.f; e.style.fontSize = Math.min(196 * G.f, 100 * large / w) + 'px'; }
  const mot = i => { let e = mots.querySelector(`[data-i="${i}"]`); if (!e) { e = document.createElement('b'); e.dataset.i = i; e.textContent = nomDe(RAYON[i]); e.style.color = RAYON[i].k; mots.append(e); taille(e); } return e; };

  // ---------- textes et boutons ----------
  const attente = c => { const p = choix() === 1 && c.price && S.scans[c.id]; return p && S.coins >= claimCost(c.id, lotDe(p).length) && p; }, choix = () => S.ouv | 0;
  // le gros bouton mène toujours à une caisse : moins de caisses si l'argent manque, sinon la meilleure qu'on peut payer (la Recrue est gratuite)
  const possible = (id, n) => { n = Math.min(n, CAP - S.inv.length); while (n > 0 && lack(id, n) > S.coins) n--; return Math.max(0, n); };
  const cible = (id, n) => { const m = possible(id, n); if (m) return { id, n: m }; const c = RAYON.filter(c => possible(c.id, 1)).sort((a, b) => b.price - a.price)[0]; return { id: c ? c.id : 'recrue', n: 1 }; };
  const plein = () => S.inv.length >= CAP, place = () => S.inv.filter(o => !prot(o) && SK[o.s].r < 3 && !(mode === 'win' && o9 && o9.got.includes(o))).sort((a, b) => price(a) - price(b)).slice(0, 50), somme = l => l.reduce((a, o) => a + price(o), 0);
  const prixDe = (id, n) => { const p = lack(id, n); return !CASE[id].price ? 'gratuite' : p ? usd(p) : n > 1 ? 'offertes' : 'offerte'; };
  const texteGo = (id, n, mot) => { if (plein()) { const l = place(); return l.length ? `<b>Vendre ${l.length} objets</b><span>${usd(somme(l))}</span>` : '<b>Trier mes objets</b>'; } const t = cible(id, n); return `<b>${t.id === id ? mot : 'Ouvrir ' + nomDe(CASE[t.id])}</b><span>${prixDe(t.id, t.n)}</span>`; };
  function sync() {
    const c = CASE[cur], w = attente(c), t = cible(cur, count), ici = t.id === cur, tot = plein(); sc.style.setProperty('--k', c.k); document.documentElement.style.setProperty('--fd', hex(piece(c), -.89));
    nbV = ici && !tot ? t.n : 1; go.innerHTML = w ? '<b>Voir le scan</b>' : texteGo(cur, count, 'Ouvrir'); go.classList.toggle('long', !w && (tot || !ici)); nbB.textContent = '×' + (ici ? t.n : count); nbB.hidden = !!w || tot || !ici; nbB.setAttribute('aria-label', `${ici ? t.n : count} caisse${(ici ? t.n : count) > 1 ? 's' : ''} à la fois, toucher pour changer`);
    const n = S.dix.length; pt.textContent = w ? 'Un objet t\'attend dans cette caisse' : tot ? `Inventaire plein : ${S.inv.length} objets` : !ici ? `Il te manque ${usd(lack(cur, 1) - S.coins)} pour celle-ci` : inPromo(cur) && promoLeft() ? `Promo du jour : −30 % sur ${promoLeft()} caisse${promoLeft() > 1 ? 's' : ''}` : n === 9 ? 'Encore une, et la suivante est offerte' : `Caisse offerte dans ${10 - n} ouvertures`; pips.forEach((e, i) => { e.style.background = i < n ? CASE[S.dix[i]].k : ''; if (i < n && i >= vuPips && mode === 'home') { e.classList.remove('pop9'); void e.offsetWidth; e.style.animationDelay = (i - vuPips) * 70 + 'ms'; e.classList.add('pop9'); } }); if (mode === 'home') vuPips = n;
    const i = rang(cur); q('.fg').hidden = i === 0; q('.fd').hidden = i === RAYON.length - 1; bulle();
  }
  let vuPips = 0; S.dix = Array.isArray(S.dix) ? S.dix.filter(c => CASE[c]).slice(0, 9) : []; vuPips = S.dix.length;
  // un seul cadeau montré à la fois, pris d'un doigt
  function cadeau() {
    if (plein()) return null; const Q = quests(), i = Q.l.findIndex(x => !x.c && qv(x) >= x.n), g = S.guide || 0, m = MISS.find(x => S.st[x[0]] >= goal(x)), c = CASES.find(x => !x.hidden && msTodo(x.id)), pris = () => { if (!sheet.hidden) close(sheet); };
    if (S.st.open && S.free <= Date.now()) return ['Caisse offerte', () => { aller('mistral'); file9 = () => openCase('mistral', 1, 1); }];
    if (S.pack) return [S.pack > 1 ? `${S.pack} colis à ouvrir` : 'Colis à ouvrir', () => ACT.pack()];
    if (g < STEPS.length && STEPS[g][1]()) return ['Cadeau : une caisse', () => ACT.gclaim()];
    if (i >= 0) return ['Défi réussi', () => ACT.qget(i)]; if (!Q.c && Q.l.every(x => x.c)) return ['3 défis réussis', () => ACT.qall()];
    if (c) return ['Collection : une caisse', () => ACT.msget(c.id)]; if (passTodo().length) return ['Cadeau du passe', () => { ACT.passall(); pris(); }];
    if (m) return [`Mission : ${m[3]} étoiles`, () => ACT.claim(m[0])]; const a = aPrendre()[0]; if (a) return [`Succès : ${usd(a.r)}`, () => { ACT.achget(a.n); pris(); }];
    if (S.st.open > 4 && S.wheel !== today()) return ['Roue du jour', () => ACT.wheel()]; return null;
  }
  let don = null, file9 = null; function bulle() { don = mode === 'home' ? cadeau() : null; if (!don) { bul.hidden = true; return; } const h = ic('cadeau') + `<b>${don[0]}</b>`; if (bul.dataset.h !== don[0]) { bul.dataset.h = don[0]; bul.innerHTML = h; } bul.hidden = false; }
  let debut = 0; const etat = m => { mode = m; debut = now(); sc.dataset.m = document.body.dataset.m = m; };

  // ---------- passer d'une caisse à l'autre ----------
  let P9 = rang(cur), V9 = 0, but9 = P9, tire = null, bgT = 0;
  function aller(id) { const i = rang(id); if (Math.abs(P9 - i) > 1.2) P9 = i - Math.sign(i - P9) * 1; but9 = i; if (cur !== id) { cur = id; clearTimeout(bgT); bgT = setTimeout(() => setBg(cur), 450); SFX.flick(); buzz(1); } sync(); }
  let gagne = null; // rotation du gain au doigt
  hit.addEventListener('pointerdown', e => { if (e.button) return; try { hit.setPointerCapture(e.pointerId); } catch (x) { } tire = { x: e.clientX, y: e.clientY, p: P9, b: Math.round(but9), t: now(), dx: 0, vx: 0, lx: e.clientX, lt: now() }; if (auto) { auto = null; tire = null; autoT.textContent = ''; toast('Ouverture auto arrêtée'); if (chute && chute.f) { chute.f = null; busy = false; tombe0(); return; } } if (mode === 'open') frappe(e.clientX, e.clientY); });
  hit.addEventListener('pointermove', e => { if (!tire) return; const t = now(), dx = e.clientX - tire.x; tire.vx = mix(tire.vx, (e.clientX - tire.lx) / Math.max(.004, t - tire.lt), .5); if (mode === 'win' && gagne) { gagne.v = (e.clientX - tire.lx) * .5; gagne.y += (e.clientX - tire.lx) * .011; } tire.lx = e.clientX; tire.lt = t; tire.dx = dx; if (mode === 'home') { let p = tire.p - dx / (G.W * .82); if (p < 0) p *= .3; if (p > RAYON.length - 1) p = RAYON.length - 1 + (p - RAYON.length + 1) * .3; P9 = cl(p, tire.p - 1, tire.p + 1); V9 = 0; } });
  const lache = e => { if (!tire) return; const d = tire; tire = null; const tap = Math.abs(d.dx) < 9 && now() - d.t < .4 && e.type === 'pointerup'; if (mode === 'home') { if (tap) return e.clientY > px9(0, 3.4)[1] ? (SFX.ui(), ACT.fiche()) : (SFX.ui(), ACT.toutes()); const s = -Math.sign(d.dx), loin = Math.abs(d.dx), vif = now() - d.lt < .09 ? -d.vx * s : 0, i = d.b + (loin > 24 && vif > 220 || loin > G.W * .2 && vif > -220 ? s : 0); aller(RAYON[cl(i, 0, RAYON.length - 1)].id); } else if (mode === 'win' && tap && o9 && !busy) { const w = armes.map(a => [a, Math.hypot(...px9(a.x, a.y).map((v, i) => v - [e.clientX, e.clientY][i]))]).sort((a, b) => a[1] - b[1])[0]; if (w && w[1] < 170 * G.f && S.inv.includes(w[0].o)) { SFX.ui(); inspect(w[0].o); } } };
  for (const n of ['pointerup', 'pointercancel']) hit.addEventListener(n, lache);
  addEventListener('keydown', e => { if (!on || !over.hidden || !sheet.hidden) return; const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (d) ACT.glisse(d); });

  // ---------- ouverture ----------
  let o9 = null, armes = [], sortie = [], chute = null; const TOURS = [1, 1.5, 2.2];
  // une ou plusieurs armes, posées entre la bourse et les boutons quelle que soit la taille de l'écran
  const LARG = { 2: .7, 3: .52, 4: .43, 5: .43 }; function POSE(n) {
    if (n === 1) return [[0, G.cote ? 0 : 2.1, G.cote ? .74 : .82, 0]];
    const u = G.U, haut = G.H / 2 / u - (G.cote ? 14 : ($('header').offsetHeight || 64) + 8) / u, bas = -(G.H / 2 / u - (G.cote ? 10 : 152 * G.f + 96) / u), r = { 2: [1, 1], 3: [1, 1, 1], 4: [2, 2], 5: [2, 1, 2] }[n], h = Math.min((haut - bas) / r.length, 5.4), y0 = (haut + bas) / 2 + h * r.length / 2, s = Math.min(LARG[n], (h - 1) / 4.9), l = [];
    r.forEach((k, j) => { for (let i = 0; i < k; i++) l.push([k > 1 ? i * 4.1 - 2.05 : 0, y0 - h * j - (h - 1) / 2, s, Math.min((h - 1) / 2 + .02, 2.6 * s)]); }); return l;
  }
  const ancien = openCase;
  openCase = function (cid, n = 1, free) { if (choix() || !on || mode === 'open' || busy) return ancien(cid, n, free); if (!over.hidden) { over._back = null; close(over); }
    const sous = S.coins, deja = S.st.open; try { return ouvre(cid, n, free); } catch (e) { souci(e); if (S.st.open === deja) S.coins = sous; // rien d'ouvert, rien de payé
      if (mode === 'open') secours(); else { busy = false; B9.seul = 0; etat('home'); save(); head(); sync(); } } // jamais un jeu bloqué
  };
  function ouvrir() {
    if (mode === 'win') return ACT.openre(); if (mode !== 'home') return; if (busy) { if (chute && chute.f) return; busy = false; } if (attente(CASE[cur])) return openCase(cur, count); if (plein()) return vider(); const t = cible(cur, count);
    if (t.id === cur) return openCase(cur, t.n); aller(t.id); file9 = () => openCase(t.id, t.n);
  }
  // inventaire plein : un toucher vend les moins chers, le nombre et la somme sont écrits sur le bouton
  function vider() { const l = place(); if (!l.length) { ACT.tab('inv'); return toast('Tout est protégé : retire une protection pour vendre'); } const [x, y] = [G.W / 2, G.H - 190 * G.f]; B9.seul = 1; sell(l.map(o => o.i)); save(); SFX.sell(); setTimeout(SFX.coin, 420); buzz(2); B9.attend = now() + .72; head(); B9.seul = 0; pieces9(x, y, 30, .75, .1); eclats(x, y, ['#ffce45', '#ffe99a', '#fff'], 50, { v: 1200, l: .7, s: 6 }); mode === 'win' ? fini() : sync(); }
  function ouvre(cid, n, free) {
    const c = CASE[cid]; if (busy) return; if (S.inv.length + n > CAP) { refus(); return toast('Inventaire plein : vends quelques objets.'); }
    if (!free) { const p = lack(cid, n); if (!payCase(cid, n)) { refus(); return toast(`Il te manque ${usd(p - S.coins)} : vends un objet.`); } } else S.free = Date.now() + 6e5;
    file9 = null; busy = true; if (cur !== cid) { cur = cid; setBg(cid); } but9 = P9 = rang(cid); V9 = 0; tire = null; const got = [...Array(n)].map(() => rollCase(cid)); NEW.clear(); B9.seul = 1; for (const o of got) { if (!S.seen[o.s]) NEW.add(o.i); gain(o); } S.st.open += n; if (c.price) dixieme(cid, n);
    save(); head(); B9.seul = 0; const r = Math.max(...got.map(o => SK[o.s].r)), C = r > 3 ? 1.75 : 1.5, v = auto ? 2.2 : TOURS[(S.sp || 1) - 1] || 1; o9 = { cid, n, free, got, r, a: S.fast ? C + (r > 3 ? .5 : 0) - .1 : 0, C, T0: C + (r > 3 ? .62 : 0), v, ev: [], niv: 0, coup: 0 }; libere(); etat('open'); live.mood(null); combien(caisse(cid), n);
    const E = o9.ev, at = (t, f) => E.push([t, f]), [x, y] = px9(0, YC), lat = i => .25 + (C - .25) * [.36, .59][i]; anneau(G.W / 2 - G.dx, G.H - 160 * G.f, c.k, 260, .45, 16); SFX.keyin(); buzz(2); if (!auto) autoT.textContent = S.st.open - n < 3 && !S.fast ? 'Tape la caisse pour la forcer !' : '';
    got.forEach((o, i) => at(.32 + i * .09, () => arme(o, i, n)));
    for (const i of [0, 1]) at(lat(i), () => { SFX.latch(); buzz(1); ranger(n).forEach(([a, b, s]) => { const [u, w] = px9(a + (i ? 1.6 : -1.6) * s, YC + b); eclats(u, w, ['#fff3c4', c.k], n === 1 ? 26 : 9, { v: 700, l: .5 }); }); o9.coup = 1; });
    for (let i = 1; i <= r; i++) at(.25 + (C - .25) * i / (r + 1.4), () => { o9.niv = i; o9.coup = 1.2; i > 1 ? SFX.hint(i) : SFX.tick(); buzz(1); anneau(x, y, RAR[i].c, 330, .45, 26); eclats(x, y, [RAR[i].c, '#fff'], 20 + i * 8, { v: 900, l: .6 }); });
    if (r > 3) at(C, () => { noir.style.opacity = .72; SFX.heart(); }); at(o9.T0, boum); at(o9.T0 + .16, () => { SFX.win(r); if (S.mkOn && r > 2) jouerKit(S.mkOn, 1200); }); at(o9.T0 + (n > 1 ? .85 : .62), textes); at(o9.T0 + (v > 1.6 ? 1 : 1.45), fini);
    E.sort((a, b) => a[0] - b[0]);
  }
  const refus = () => { SFX.no(); buzz(2); (mode === 'win' ? re : go).animate([0, -10, 9, -7, 5, 0].map(x => ({ transform: `translateX(${x}px)` })), 320); };
  // toutes les 10 caisses payées : une offerte, choisie d'après le prix moyen des dix
  function dixieme(cid, n) { for (let i = 0; i < n; i++) S.dix.push(cid); if (S.dix.length < 10) return; const l = S.dix.splice(0, 10), m = l.reduce((a, c) => a + CASE[c].price, 0) / 10, g = RAYON.filter(c => c.price && c.price <= m + .5).sort((a, b) => b.price - a.price)[0] || CASE.mistral; giveKey(g.id); vuPips = 0; annonce('Caisse offerte', nomDe(g), g.k); }
  function frappe(x, y) { if (!o9 || o9.a > o9.C) return; o9.a = Math.min(o9.C, o9.a + .14); o9.coup = 1.4; SFX.tap(); buzz(1); eclats(x, y, ['#fff', RAR[o9.niv].c], 16, { v: 800, l: .45 }); anneau(x, y, '#ffffff', 90, .3, 12); }
  function arme(o, i, n) { const [x, y, s] = POSE(n)[i], g = SK[o.s].g, p = new V.Group(), h = halo(10, 7, RAR[SK[o.s].r].c); let m; if (OWNIMG[g]) { m = new V.Mesh(new V.PlaneGeometry(8, 6), new V.MeshBasicMaterial({ transparent: true, map: new V.TextureLoader().load(OWNIMG[g]), toneMapped: false })); m.userData.free = () => { m.material.map.dispose(); m.material.dispose(); m.geometry.dispose(); }; } else m = mdl(o); p.add(m); p.scale.setScalar(.001); h.position.z = -3; SG.add(p); if (n > 1) SG.add(h); armes.push({ o, p, m, h, x, y, s, i }); }
  const jeteArme = w => { SG.remove(w.p); SG.remove(w.h); w.h.geometry.dispose(); w.h.material.dispose(); w.m.userData.free && w.m.userData.free(); }, libere = () => { armes.forEach(jeteArme); armes = []; gagne = null; };
  function boum() {
    const { r, n, cid } = o9, c = RAR[r].c, k = CASE[cid].k, [x, y] = px9(0, YC), F = [.5, .7, .9, 1, 1.35][r]; noir.style.opacity = 0; if (!auto) autoT.textContent = ''; SFX.lid(); SFX.big(); buzz(3); live.mood(c); pc.style.background = fond(GAIN[r]); pc.style.opacity = 1; ry.style.background = rayons(hex(c, .25));
    eclair.style.background = hex(c, .6); eclair.animate([{ opacity: 1, background: '#fff' }, { opacity: .55 * F, offset: .22 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' }); anneau(x, y, '#ffffff', 620, .7, 46 * F); anneau(x, y, c, 560, .8, 60 * F, .08);
    eclats(x, y, ['#fff', c, hex(c, .5), '#ffd98a'], Math.round(110 * F), { v: 2300, l: 1.1, s: 9 }); eclats(x, y - 30, [c, k, '#fff', hex(c, -.3)], Math.round(56 * F), { v: 1700, l: 2.1, s: 8, papier: 1, g: 620, d: 2.2 }); if (r > 2) eclats(G.W / 2, -20, [c, hex(c, .5), '#fff', k], 70, { v: 300, l: 3, s: 9, papier: 1, g: 420, d: 1.4, large: G.W * 1.1, apres: .5 }); if (r > 3) for (const i of [0, 1, 2]) { anneau(x, y - 80, '#ffe99a', 520, .8, 40, .5 + i * .28); eclats(x + (i - 1) * 130 * G.f, y - 160, ['#ffd84a', '#fff3c4', '#fff'], 46, { v: 1300, l: 1.1, apres: .55 + i * .28 }); }
    const m = [6, 9, 13, 18, 24][r]; o9.tremble = m;
  }
  const decoupe = o => { const l = name(o).split(/\s\| /); return l[1] ? l : [l[0], l[0]]; };
  const lettres = t => { let i = 0; return t.split(' ').map(w => `<span>${[...w].map(l => `<b style="--i:${i++}">${esc(l)}</b>`).join('')}</span>`).join(' '); };
  const compte = (e, v, d = 850) => anim(d, k => { if (!e.isConnected) return false; e.textContent = usd(v * out(k)); }).then(() => { if (e.isConnected) { e.textContent = usd(v); e.classList.add('pop9'); } });
  // 3D en panne : la vignette de l'objet prend la place du modèle
  const mort = () => { try { return rates > 2 || live.r.getContext().isContextLost(); } catch (e) { return true; } };
  function textes() {
    const { got, n } = o9; if (mort()) { cv9.style.visibility = 'hidden'; const P = POSE(n); img9.innerHTML = got.map((o, i) => { const [x, y, z] = P[i], [u, w] = px9(x, y); return `<div style="left:${u}px;top:${w}px;width:${n > 1 ? 480 * z * G.f : 380 * G.f}px">${th(o.s + '|' + wearOf(o.f))}</div>`; }).join(''); hyd(img9); } if (n === 1) { const o = got[0], k = SK[o.s], [arm, peau] = decoupe(o), c = RAR[k.r].c, nv = NEW.has(o.i); gn.style.setProperty('--c', hex(c, .62)); gn.innerHTML = `<p>${esc(arm)} · ${WEAR[wearOf(o.f)].n}</p><h2>${lettres(peau || arm)}</h2><strong></strong>${nv ? `<em>Nouveau ! Collection : ${seenN(k.c)} sur ${CASE[k.c].items.flat().length}</em>` : ''}`; const l = (peau || arm).length; $('h2', gn).style.fontSize = (l > 26 ? 42 : l > 17 ? 50 : 58) * G.f + 'px'; compte($('strong', gn), price(o)); }
    else { const P = POSE(n); lots.innerHTML = got.map((o, i) => { const [x, y, , bas] = P[i], [u, w] = px9(x, y - bas), k = SK[o.s]; return `<div style="left:${u}px;top:${w}px;width:${(n > 3 ? 205 : 380) * G.f}px;--c:${hex(RAR[k.r].c, .7)};--i:${i}"><small>${esc(decoupe(o)[1])}</small><b>${usd(price(o))}</b></div>`; }).join(''); gn.innerHTML = '<strong class="tot9"></strong>'; compte($('strong', gn), got.reduce((a, o) => a + price(o), 0)); }
  }
  function fini() {
    busy = false; etat('win'); const { cid, got, n, r } = o9, l = got.filter(o => S.inv.includes(o) && !prot(o)); re.innerHTML = texteGo(cid, o9.free ? count : n, 'Encore'); re.classList.toggle('long', plein() || cible(cid, o9.free ? count : n).id !== cid); vend.textContent = l.length ? `${n > 1 ? 'Tout vendre' : 'Vendre'} ${usd(l.reduce((a, o) => a + price(o), 0))}` : 'Protégé'; vend.disabled = !l.length; gagne = { y: 0, v: 0 }; if (auto) suite(got, cid, r);
  }
  function suite(got, cid, r) { // ouverture automatique
    auto.n--; const why = r >= auto.stop ? `Arrêt : objet ${RAR[r].n} !` : auto.n <= 0 ? 'Série terminée' : S.coins < lack(cid, 1) ? 'Plus assez d’argent' : S.inv.length >= CAP ? 'Inventaire plein' : ''; if (why) { auto = null; autoT.textContent = ''; return toast(why); }
    const me = auto; autoT.textContent = `Auto, encore ${auto.n}. Touche pour arrêter.`; setTimeout(() => { if (auto !== me || mode !== 'win' || !on) return; const o = got[0]; if (S.sellb && r === 0 && !NEW.has(o.i) && !prot(o)) sell([o.i]); encore(1); }, 700);
  }
  function range() { gn.innerHTML = lots.innerHTML = img9.innerHTML = ''; cv9.style.visibility = ''; pc.style.opacity = 0; noir.style.opacity = 0; ry.dataset.c = ''; live.mood(null); stopKit(); }
  function partir(sens) { for (const w of armes) { SG.remove(w.h); sortie.push({ ...w, t: 0, sens, x0: w.p.position.x, y0: w.p.position.y, s0: w.p.scale.x, r0: w.p.rotation.y }); } armes = []; gagne = null; }
  function encore(a) { if (mode !== 'win' || busy) return; if (plein()) return vider(); const t = cible(o9.cid, a ? 1 : o9.free ? count : o9.n); partir(1); range(); if (t.id !== cur) { cur = t.id; setBg(cur); P9 = but9 = rang(cur); V9 = 0; } tombe(() => openCase(t.id, t.n)); }
  function tombe(f, d = .16) { etat(f ? 'relance' : 'home'); chute = { t: -d, f, bruit: 0 }; busy = !!f; sync(); }

  Object.assign(ACT, {
    open: ouvrir, openre() { auto = null; encore(); }, nbplus() { const m = cible(cur, count).n, n = m % 5 + 1; if (possible(cur, n) === n) return ACT.count(n); if (m > 1) return ACT.count(1); SFX.no(); toast(S.inv.length + n > CAP ? 'Inventaire presque plein' : `Il te manque ${usd(lack(cur, n) - S.coins)} pour en ouvrir ${n}`); }, count(v) { if (busy) return; count = S.nb = +v; save(); buyAgain(); if (on) { nbB.classList.remove('pop9'); void nbB.offsetWidth; nbB.classList.add('pop9'); sync(); } },
    recolte() { close(sheet); },
    garder() { if (mode !== 'win') return; auto = null; partir(1); range(); tombe(); setTimeout(() => $('#nav [data-v=inv] svg')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.7) rotate(-8deg)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.2,1.5,.4,1)' }), 330); },
    sellgain() { if (mode !== 'win' || busy) return; auto = null; const l = o9.got.filter(o => S.inv.includes(o) && !prot(o)); if (!l.length) return refus(); B9.seul = 1; const t = sell(l.map(o => o.i)); save(); SFX.sell(); setTimeout(SFX.coin, 420); setTimeout(SFX.coin, 640); buzz(2); B9.attend = now() + .72; head(); B9.seul = 0; const n = Math.round(cl(10 + Math.log2(1 + t / 20) * 4, 14, 52)); for (const w of armes) { const [x, y] = px9(w.x, w.y); pieces9(x, y, Math.ceil(n / armes.length), .75, .16); eclats(x, y, ['#ffce45', '#ffe99a', '#fff'], Math.ceil(60 / armes.length), { v: 1300, l: .7, s: 6, apres: .16 }); anneau(x, y, '#ffce45', 330 / Math.sqrt(armes.length), .5, 30, .16); } partir(-1); range(); tombe(null, .42); },
    glisse(v) { const i = cl(Math.round(but9) + +v, 0, RAYON.length - 1); if (mode === 'home') return aller(RAYON[i].id); if (mode !== 'win' || busy) return; auto = null; partir(1); range(); P9 = but9 = i; V9 = 0; cur = RAYON[i].id; setBg(cur); SFX.flick(); buzz(1); tombe(); }, cadeau() { if (mode !== 'home' || !don || busy) return; const f = don[1], [x, y] = [G.W / 2, bul.getBoundingClientRect().top + 20]; eclats(x, y, ['#fff', CASE[cur].k, '#ffce45'], 40, { v: 1000, l: .8 }); anneau(x, y, CASE[cur].k, 240, .5, 22); bul.hidden = true; f(); sync(); },
    case(v) { if (busy) return; sheet.hidden || (sheet.hidden = true, sheet.innerHTML = '', L.el && !L.el.isConnected && mount9(null)); const ici = tab === 'case'; tab = 'case'; aller(v); ici && on ? prendre() : draw(); },
    fiche() {
      const c = CASE[cur], promo = inPromo(cur) && promoLeft(); show(sheet, `<div data-re="fiche" class="fiche9">${X('sheet')}<div class="tete9"><img src="${render('case|' + cur)}" alt=""><div><h1 class="ttl">${nomDe(c)}</h1><p>${c.items.flat().length} objets, dont ${c.items[4].length} spéciaux rares</p><p>${!c.price ? 'Gratuite' : promo ? `${usd(boxPrice(cur))} au lieu de ${usd(c.price)}, encore ${promo} fois` : usd(c.price) + ' la caisse'}</p></div></div>
<div class="duo gap"><button class="btn tall" data-a="toutes">Toutes les caisses</button><button class="btn tall" data-a="auto">Ouverture auto</button></div>${c.w ? '' : collBox(cur) + gauge()}<div class="pan"><h3>Chances de tirage</h3>${odds(c.w || RAR.map(r => r.p))}<p class="mut gap">${c.w ? '' : 'En plus : la jauge de chance, et '}10 % de chances d'avoir une arme ${ST}${c.id === 'gants' ? ' (jamais sur les gants)' : ''}.</p></div><div class="gap"><h3>Contenu</h3><div class="grid">${c.items.flat().map(s => plain(s, S.seen[s] ? 'Déjà obtenu' : '')).join('')}</div></div></div>`, piece(c)); },
    toutes() { show(sheet, `<div data-re="toutes" class="fiche9">${X('sheet')}<h1 class="ttl">Toutes les caisses</h1><div class="rayon9 gap">${RAYON.map((c, i) => { const b = S.box[c.id] || 0; return `<button data-a="case" data-v="${c.id}" style="--p:${hex(piece(c), -.25)};--k:${c.k};--i:${Math.min(i, 14)}">${th('case|' + c.id)}<b>${nomDe(c)}</b><small>${!c.price ? 'gratuite' : b ? `${b} offerte${b > 1 ? 's' : ''}` : usd(boxPrice(c.id))}</small></button>`; }).join('')}</div></div>`, piece(CASE[cur])); },
    ouv(v) { S.ouv = +v; S.roue = S.ouv === 2 ? 1 : 0; save(); profile(); sync(); },
    defis() { show(sheet, `<div data-re="defis" class="fiche9">${X('sheet')}<h1 class="ttl">Défis</h1>${guide()}${questBox()}<div class="pan"><h3>Missions</h3>${missions()}</div></div>`, '#3c7a35'); }
  });
  const missions = () => MISS.map(m => { const v = S.st[m[0]], g = goal(m), ok = v >= g; return `<div class="up"><div><b>${m[1]}</b><br><small>${nf(Math.min(v, g))} sur ${nf(g)}</small><div class="bar"><i style="width:${Math.min(100, v / g * 100)}%"></i></div></div><button class="btn ${ok ? 'go' : ''}" data-a="claim" data-v="${m[0]}" ${ok ? '' : 'disabled'}>${ic('star')}${m[3]}</button></div>`; }).join('');

  // ---------- une image ----------
  const T1 = new V.Color(), lent = { n: 0, s: 0 };
  function pose(dt) {
    t9 += dt; const t = t9, W = Math.max(13, G.W / G.U * .5 + 5);
    // ressort du rayon de caisses
    if (mode === 'home' && !tire) { for (let i = 0; i < 2; i++) { V9 += ((but9 - P9) * 210 - V9 * 23) * dt / 2; P9 += V9 * dt / 2; } if (Math.abs(but9 - P9) < .0006 && Math.abs(V9) < .004) { P9 = but9; V9 = 0; } }
    const cale = P9 === but9 && !tire; if (cale && file9 && mode === 'home' && !chute) { const f = file9; file9 = null; f(); }
    const lo = cl(Math.floor(P9), 0, RAYON.length - 1), hi = Math.min(lo + 1, RAYON.length - 1), fr = cl(P9 - lo), calé = Math.round(P9), ci = RAYON[cl(calé, 0, RAYON.length - 1)];
    if (pa.dataset.i !== '' + lo) { pa.dataset.i = lo; pa.style.background = fond(piece(RAYON[lo])); } if (fr > 0 && pb.dataset.i !== '' + hi) { pb.dataset.i = hi; pb.style.background = fond(piece(RAYON[hi])); } pb.style.opacity = fr;
    // les voisines se préparent quand rien ne bouge
    if (cale && mode === 'home' && !chute) { cale9 += dt; if (cale9 > .5) for (const d of [1, -1]) { const c = RAYON[calé + d]; if (c && !KS.get(c.id)) { caisse(c.id); cale9 = .2; break; } } } else cale9 = 0;

    // avancée de l'ouverture
    const o = o9, ouv = mode === 'open' || mode === 'win'; let ch = 0, a = 0, C = 1, T0 = 1, u = -1;
    if (ouv) { o.a += dt * (o.a < o.C ? o.v : o.v > 1.6 ? 1.5 : 1); while (o.ev.length && o.ev[0][0] <= o.a) o.ev.shift()[1](); a = o.a; C = o.C; T0 = o.T0; ch = seg01(a, .25, C); u = a - T0; o.coup *= Math.exp(-dt * 11); }
    if (chute) { chute.t += dt; if (chute.t > .35 && !chute.bruit) { chute.bruit = 1; const [x] = px9(0, 0), y = px9(0, YC - 4.1)[1]; eclats(x, y, ['#cfc7b8', '#8f897d'], 26, { v: 900, l: .5, s: 9, dir: -1.57, fan: 3, g: 400 }); SFX.stop(); buzz(2); } if (chute.f && chute.t > .5) { const f = chute.f; chute = null; busy = false; etat('home'); f(); if (mode !== 'open') tombe0(); } else if (chute && chute.t > 1.3) chute = null; }

    // caisses
    const charge = ouv && a < C, tenue = ouv && a >= C && a < T0, bob = Math.sin(t * 2.6) * .16, am = ch ** 1.7 * (charge ? 1 : 0), fermee = !ouv; for (const [id, k] of KS) {
      const d = rang(id) - P9, vis = Math.abs(d) < .98 && (!ouv || id === o.cid) && (!ouv || u < 1.05); k.m.visible = vis; if (!vis) continue; const n = ouv ? o.n : nbV, L9 = ranger(n); combien(k, n); k.m.position.set(d * W, 0, 0);
      k.u.glow.opacity = !ouv ? 0 : u < 0 ? ch * .9 : 1; k.u.beam.opacity = ouv && u > 0 ? .7 : 0; if (ouv) { const c = RAR[u > 0 ? o.r : o.niv].c; k.u.beam.color.set(hex(c, .35)); k.u.glow.color.set(hex(c, .5)); }
      k.subs.forEach((s, i) => {
        const [bx, by, bs] = L9[Math.min(i, n - 1)], e = 1 - Math.exp(-dt * 13), vu = i < n; s.x += (bx - s.x) * (s.s < .01 ? 1 : e); s.y += (by - s.y) * (s.s < .01 ? 1 : e); s.s += ((vu ? bs : 0) - s.s) * e; s.P.visible = s.s > .012; if (!s.P.visible) return;
        const ph = i * 1.7, tb = t + ph; let x = s.x, y = YC + s.y + (ouv ? 0 : Math.sin(tb * 2.6) * .16 * Math.min(1, bs)), rx = .34, ry_ = -.42 + d * 1.75 + Math.sin(tb * 1.1) * .06, rz = 0, sx = s.s, sy = s.s, lid = 0;
        if (ouv) {
          const pr = a < .3 ? Math.sin(cl(a / .26) * 3.14) * .13 : 0; sy *= 1 - pr; sx *= 1 + pr * .5; const co = o.coup;
          if (charge) { x += Math.sin(tb * 71) * (.22 * am + .08 * co) * bs; y += (Math.sin(tb * 57) * .16 * am - .3 * Math.sin(ch * 3.14)) * bs; rz = Math.sin(tb * 63) * (.07 * am + .05 * co); const pu = Math.sin(ch * ch * 30) * .05 * am + co * .035; sx *= 1 + pu + ch * .12; sy *= 1 - pu + ch * .12; ry_ = mix(ry_, -.05, doux(ch)); lid = ch > .55 ? Math.abs(Math.sin(tb * 40)) * .1 * seg01(ch, .55, 1) : 0; if (ch > .9 && o.r < 4) { const z = seg01(ch, .9, 1); sy *= 1 - .24 * z; sx *= 1 + .1 * z; } }
          if (tenue) { const z = seg01(a, C, T0), fr = seg01(z, .72, 1); ry_ = -.05; sx *= 1.12 + fr * .1; sy *= 1.12 - fr * .3; x += Math.sin(tb * 90) * .12 * fr; y -= fr * .4; lid = .03 * (1 + Math.sin(tb * 7)); }
          s.latch.forEach((l, j) => l.rotation.x = -1.9 * back(seg01(a, .25 + (C - .25) * [.36, .59][j], .25 + (C - .25) * [.36, .59][j] + .14)));
          if (u >= 0) { const w = Math.max(0, u - i * .05); sx *= 1.1; sy *= 1.1; lid = 2.1 * spring(w, 5, 8); y += -1.1 * bs * Math.sin(cl(w * 6, 0, 3.14)) - Math.max(0, w - .18) ** 2 * 34; ry_ = -.05 + w * .6; rz = w * .5 * (i % 2 ? -1 : 1); rx = .34 + w * .5; }
        } else s.latch.forEach(l => l.rotation.x = 0);
        if (chute && Math.abs(d) < .5) { const w = chute.t - i * .06, z = seg01(w, 0, .35), b = w > .35 ? w - .35 : 0, sq = b ? Math.exp(-b * 7) * Math.cos(b * 24) * .24 : 0; y = mix(16 + s.y, y, z * z) - sq * 1.1 * bs; sy *= 1 - sq; sx *= 1 + sq * .6; }
        s.P.position.set(x, y, 0); s.P.rotation.set(rx, ry_, rz); s.P.scale.set(sx, sy, sx); s.lid.rotation.x = -lid;
      });
    }
    for (const c of [RAYON[lo], fr > 0 && RAYON[hi]]) if (c) caisse(c.id);
    // nom géant
    for (const e of [...mots.children]) if (Math.abs(+e.dataset.i - P9) >= .99) e.remove(); const part = ouv ? inn(seg01(a, .12, .42)) : 0, ret = chute && !chute.f ? out(seg01(chute.t, .3, .6)) : chute ? 0 : 1; for (const i of fr > 0 ? [lo, hi] : [lo]) { const e = mot(i), d = i - P9; e.style.transform = `translate(calc(-50% + ${G.dx + d * G.W * 1.35}px),${-part * 440 * G.f}px) scale(${mix(1.6, 1, back(ret, 1.2))})`; e.style.opacity = ouv ? 1 - part : ret; }
    // lumières, rayons, ombre
    const cc = ouv && (u > 0 || a > .3) ? RAR[u > 0 ? o.r : o.niv].c : ci.k; if (!(ouv && u > 0) && ry.dataset.c !== cc) { ry.dataset.c = cc; ry.style.background = rayons(cc); } if (ouv && u > 0) ry.dataset.c = ''; ry.style.transform = `rotate(${t * 9 + ch ** 2 * 150 + (u > 0 ? u * 10 : 0)}deg) scale(${1 + ch * .15})`; ry.style.opacity = tenue ? .15 : ouv ? 1 : chute ? .7 : .58;
    T1.set(cc); H1.material.color.copy(T1); H1.material.opacity = !ouv ? .1 : u < 0 ? tenue ? .06 : .15 + ch * .5 : .55 * Math.exp(-u * 1.1) + .2; const hs = 1 + ch * .2; H1.scale.set(hs, hs, 1); H2.position.y = YC + .5; H2.material.color.copy(T1); H2.material.opacity = charge ? ch ** 2 * .85 * (o.n > 1 ? .4 : 1) : 0; H2.scale.set(1.1, .5 + ch, 1);
    const os = ouv ? a < .3 ? .6 : .6 * (1 - seg01(u, 0, .1)) : chute ? seg01(chute.t, .05, .35) * .6 : .6; ombre.material.opacity = Math.max(0, os - (ouv ? 0 : bob * .4)) * (1 - Math.abs(P9 - calé) * 1.2); ombre.scale.setScalar(1 - bob * .25);
    // gain
    const n = armes.length; for (const w of armes) { const z = u - w.i * .07; w.p.visible = u < 0 ? a < .9 : z > 0; if (z <= 0) { w.p.scale.setScalar(.001); w.h.material.opacity = 0; continue; } const up = out(cl(z / .5)), s = w.s * mix(.15, 1, spring(z, 3.4, 5.5)), tour = (1 - out(cl(z / .95))) * 9.4; w.p.position.set(w.x * out(cl(z / .4)), mix(YC, w.y, spring(z, 2.6, 5)) + Math.sin(z * 2.2 + w.i) * .1, 4 * Math.sin(up * 3.14)); w.p.rotation.set(Math.sin(z * 1.7) * .05, tour - .16 + Math.sin(z * 1.3 + w.i) * .16 + (gagne ? gagne.y : 0), (n > 1 ? .04 : .1) + (1 - up) * .8); w.p.scale.setScalar(s); w.h.position.set(w.x, w.y, -3); w.h.scale.setScalar(w.s * 1.25); w.h.material.opacity = seg01(z, .1, .5) * .42; }
    if (gagne && !tire) { gagne.v *= Math.exp(-dt * 3); gagne.y += gagne.v * dt; gagne.y -= gagne.y * (1 - Math.exp(-dt * 1.2)) * (Math.abs(gagne.v) < .3 ? 1 : 0); }
    sortie = sortie.filter(w => { w.t += dt; const k = w.t / (w.sens > 0 ? .34 : .2); if (k >= 1) { jeteArme(w); return false; } if (w.sens > 0) { const e = k * k; w.p.position.set(mix(w.x0, -G.dx / G.U, e), mix(w.y0, -G.H / G.U / 2 + .6, e) + Math.sin(k * 3.14) * 1.4, 0); w.p.rotation.y = w.r0 + k * 6; w.p.scale.setScalar(w.s0 * mix(1, .08, e)); } else { w.p.position.x = w.x0 + Math.sin(t * 90) * .18 * k; w.p.scale.setScalar(w.s0 * (1 + k * .22)); } return true; });
    // l'écran tremble
    let tr = 0; if (ouv && u > 0) tr = o.tremble * Math.exp(-u * 7); else if (chute && chute.t > .35) tr = 9 * Math.exp(-(chute.t - .35) * 12); else if (ouv) tr = o.coup * 3; cv9.style.transform = tr > .3 ? `translate(${Math.sin(t * 83) * tr}px,${Math.cos(t * 97) * tr}px)` : '';
  }
  let cale9 = 0; const tombe0 = () => { etat('home'); sync(); };
  let av = 0, repos = 0, sec = 0, lourd = 0, rates = 0; const essai = (f, a, b) => { try { f(a, b); } catch (e) { souci(e); } };
  const dessine = () => { try { live.draw(); rates = 0; } catch (e) { rates++; souci(e); } };
  function image(ms) {
    requestAnimationFrame(image); const brut = Math.max(0, (ms - av) / 1000); av = ms; if (cachee()) return; images++; lourd = brut > .12 ? lourd + 1 : 0; const dt = Math.min(brut, mode === 'home' ? .05 : lourd > 2 ? .6 : .12), t = now(); essai(tickBourse, t, dt); essai(dessineFx, t); essai(crier, t); essai(accueil);
    if (!on || !sheet.hidden || !over.hidden || v3) return; if (!prise) essai(prendre);
    if (t - sec > 1) { sec = t; if (mode === 'home') essai(() => { bulle(); if ($('.pt9') && inPromo(cur) && !promoLeft()) sync(); }); }
    // au repos : moitié moins d'images, puis pause après deux minutes
    const oisif = t - doigt.t; if (mode === 'home' && !chute && !tire && !file9 && V9 === 0 && oisif > 12) { if (oisif > 120 || (repos ^= 1)) return; essai(pose, dt * 2); return dessine(); }
    if (brut < 1) { lent.s += brut; if (++lent.n === 45 || lent.s > 2) { const m = lent.s / lent.n; lent.n = lent.s = 0; if (m > .0235 && G.q > (m > .05 ? .8 : 1.3)) { G.q = m > .05 ? Math.max(.8, G.q - .6) : Math.max(1.3, G.q - .35); if (G.q < 1.7) live.lighten(); mesure(); } } }
    try { pose(dt); } catch (e) { souci(e); secours(); } dessine();
  } requestAnimationFrame(image);
  // l'animation s'est arrêtée en route : l'objet est déjà gagné, on montre le résultat et on rend la main
  function secours() { chute = null; tire = null; if (mode === 'open' && o9) { o9.ev = []; o9.a = o9.T0 + 2; noir.style.opacity = 0; try { if (!armes.length) o9.got.forEach((o, i) => arme(o, i, o9.n)); } catch (e) { souci(e); rates = 9; } try { textes(); } catch (e) { souci(e); } try { fini(); } catch (e) { souci(e); busy = false; etat('home'); sync(); } } else if (mode === 'relance') { busy = false; etat('home'); sync(); } }
  // un gardien hors de la boucle d'images : rien ne reste occupé, ouvert ou caché plus longtemps que prévu
  let coince = 0, perdu = 0; setInterval(() => {
    if (cachee() || !on) return; const t = now(); if (v3 && !v3.el.isConnected) v3 = null; for (const e of [over, sheet]) if (!e.hidden && !e.firstElementChild) e.hidden = true;
    if (busy && mode === 'home' && !chute && !v3 && over.hidden && sheet.hidden) { if (++coince > 4) { coince = 0; busy = false; sync(); } } else coince = 0;
    if (mode === 'open' && t - debut > 6 || mode === 'relance' && t - debut > 2) secours();
    // la carte graphique a lâché (retour d'arrière-plan) : on recharge, la partie est déjà enregistrée
    let p = false; try { p = live.r.getContext().isContextLost(); } catch (e) { } perdu = p ? perdu + 1 : 0; if (perdu > 12 && !busy && mode === 'home' && over.hidden && sheet.hidden) { perdu = 0; try { const d = +sessionStorage.getItem('gpu') || 0; if (Date.now() - d < 6e4) return; sessionStorage.setItem('gpu', Date.now()); } catch (e) { return; } save(); location.reload(); }
  }, 250);

  // ---------- entrée, sortie ----------
  // une arme de chaque matière dessinée derrière l'écran de démarrage : la première ouverture ne se fige plus
  function chauffe() {
    try {
      const L = Object.values(SK), g = L.find(k => k.g === 'glock'), l = [[g, 0], [g, 1], [L.find(k => k.g === 'gloves'), 0]].map(([k, x]) => mdl({ s: k.id, f: .2, p: 1, x, q: 5 }));
      for (const m of l) { m.scale.setScalar(.001); SG.add(m); } live.draw();
      for (const m of l) { SG.remove(m); m.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); for (const t of ['map', 'roughnessMap', 'metalnessMap']) o.material[t] && o.material[t].dispose(); }); } // les matières restent, sinon la carte graphique les oublie
    } catch (e) { console.warn(e); }
  }
  // un objet scanné restait en attente de paiement et bloquait tout (avant la 43.2) : il est offert, une seule fois
  function offre() { const p = S.scan; if (!p || !on) return; const l = lotDe(p); if (S.inv.length + l.length > CAP) return; delete S.scan; B9.seul = 1; l.forEach(gain); save(); head(); B9.seul = 0; sync(); annonce(l.length > 1 ? `${l.length} objets offerts` : decoupe(l[0])[1], 'Ton scan en attente est offert', RAR[SK[p.o.s].r].c); SFX.ok(); }
  VIEW.case = () => { main.innerHTML = '<div id="buy" hidden></div>'; if (!on) { on = true; sc.hidden = false; const neuf = !KS.size; P9 = but9 = rang(cur); V9 = 0; mesure(); prendre(); caisse(cur); if (S.scan) setTimeout(offre, 2400); if (neuf) chauffe(); tombe(null, neuf ? .25 : .02); } prendre(); if (mode === 'home') { if (!tire && RAYON[Math.round(but9)].id !== cur) aller(cur); sync(); } else if (mode === 'win' && o9) { const l = o9.got.filter(o => S.inv.includes(o)); if (!l.length) { range(); partir(-1); tombe(); } else if (l.length < o9.n || l.some(prot)) fini(); } };
  function quitte() { if (!on) return; on = false; sc.hidden = true; if (cri.className) { cri.className = ''; criFin = now() + .3; } if (mode !== 'home') { range(); libere(); etat('home'); } sortie.forEach(jeteArme); sortie = []; chute = null; o9 = null; rendre(); }

  // ---------- trois onglets : le reste est rangé dans « Jeux » ----------
  TABS.splice(0, TABS.length, ['case', 'Caisses', 'case'], ['inv', 'Objets', 'bag'], ['game', 'Jeux', 'game']);
  const DEDANS = ['kit', 'ech', 'ars'], dArs = DOT.ars, dKit = DOT.kit, dCad = () => dArs() || homeTodo() || aPrendre().length > 0 || (S.guide || 0) < STEPS.length && !!STEPS[S.guide || 0][1](); DOT.case = () => false; DOT.game = () => dCad() || dKit();
  const ars9 = VIEW.ars; VIEW.ars = () => { ars9(); for (const e of main.querySelectorAll('.passb,.kitbar,[data-a=pack],[data-a=wheel],[data-a=claim]')) (e.dataset.a === 'claim' ? e.closest('.pan') : e).remove(); }; // chaque chose n'est qu'à un seul endroit
  const draw9 = draw; draw = keep => {
    if (tab !== 'case') quitte(); const f = main.dataset.t !== tab + gameSeg; main.dataset.t = tab + gameSeg; draw9(keep); if (DEDANS.includes(tab)) { $('#nav [data-v=game]').setAttribute('aria-current', 'page'); main.insertAdjacentHTML('afterbegin', `<button class="ret9" data-a="tab" data-v="game">${ic('back')}<b>${{ kit: 'Équipe', ech: 'Jeux', ars: 'Cadeaux' }[tab]}</b></button>`); }
    if (f && tab !== 'case') { main.classList.remove('neuf9'); void main.offsetWidth; main.classList.add('neuf9'); setTimeout(() => main.classList.remove('neuf9'), 900); } const e = !sheet.hidden && $('[data-re]', sheet); if (e && ACT[e.dataset.re]) { const y = sheet.scrollTop; ACT[e.dataset.re](); sheet.scrollTop = y; }
  };
  const tab9 = ACT.tab; ACT.tab = (v, e, b) => { if (v === 'game' && b && b.closest('nav') && !busy && !bomb && !(mine && !mine.end)) gameSeg = 'menu'; if (v === 'case' && tab === 'case' && mode === 'win') return ACT.garder(); tab9(v); };
  const ligne = (a, v, i, n, s, c, d) => `<button class="li9" data-a="${a}" data-v="${v}" style="--c:${c}">${ic(i)}<span><b>${n}</b><small>${s}</small></span>${d ? '<i class="dot"></i>' : ''}</button>`, page = (n, h) => `<h1 class="ttl gros9">${n}</h1><div class="lis9" style="--n:${h.split('class="li9"').length - 1}">${h}</div>`, tuilesJeux = GAME.menu;
  gameTop = () => { if (gameSeg === 'menu') return ''; const g = G9.find(x => x[0] === gameSeg); return `<button class="ret9" data-a="gseg" data-v="${g ? 'jouer' : 'menu'}">${ic('back')}<b>${g ? g[1] : 'Jeux'}</b></button>`; };
  Object.assign(GAME, {
    menu: () => page('Jeux', ligne('gseg', 'jouer', 'duel', 'Mini-jeux', '9 façons de miser', '#e0433f') + ligne('gseg', 'cadeaux', 'cadeau', 'Cadeaux', dCad() ? 'À prendre maintenant' : 'Passe, roue, défis, succès', '#b57c0c', dCad()) + ligne('gseg', 'equipe', 'kit', 'Équipe', dKit() ? 'Ton opération est finie' : 'Kit, opérations, vitrine', '#3f86e0', dKit()) + ligne('tab', 'ech', 'swap', 'Échanges', 'Troc, marché, contrat', '#43a047')),
    jouer: () => tuilesJeux().replace('<h1 class="ttl">Jeux</h1>', '<h1 class="ttl gros9">Mini-jeux</h1>'),
    cadeaux: () => { const n = passTodo().length, a = aPrendre().length, d = homeTodo() || MISS.some(m => S.st[m[0]] >= goal(m)); return page('Cadeaux', (S.pack ? ligne('pack', '', 'cadeau', 'Colis de niveau', `${S.pack} à ouvrir`, '#6cc25f', 1) : '') + ligne('pass', '', 'star', 'Passe', n ? `${n} cadeau${n > 1 ? 'x' : ''} à prendre` : `Palier ${passAt().t} sur 40`, '#3f86e0', n) + ligne('wheel', '', 'roue', 'Roue du jour', S.wheel === today() ? 'Reviens demain' : 'Un tour gratuit', '#b57c0c', S.wheel !== today()) + ligne('defis', '', 'liste', 'Défis et missions', d ? 'À prendre maintenant' : `${quests().l.filter(x => x.c).length} défis sur 3 aujourd'hui`, '#43a047', d) + ligne('succes', '', 'coupe', 'Succès', a ? `${a} à prendre` : `${Object.keys(S.ach).length} sur ${ACH.length}`, '#c24fd0', a) + ligne('tab', 'ars', 'case', 'Arsenal', 'Terminal, stickers, porte-bonheurs', '#e0433f')); },
    equipe: () => page('Équipe', ligne('tab', 'kit', 'kit', 'Kit et opérations', dKit() ? 'Ton opération est finie' : `Tu gagnes ${perMin(autoGain())}, même absent`, '#3f86e0', dKit()) + ligne('vit', '', 'vitrine', 'Vitrine', 'Tes plus belles pièces', '#b57c0c') + ligne('acc', '', 'canard', 'Accessoires', 'Pour décorer tes armes', '#43a047') + ligne('kits', '', 'note', 'Kits de musiques', S.mkOn ? KITS[S.mkOn][0] + ' est équipé' : 'Ton hymne de victoire', '#c24fd0'))
  });
  const profil9 = profile; profile = () => { profil9(); const a = $('.pan', sheet); a.insertAdjacentHTML('beforebegin', `<div class="tuiles">${[['ranks', 'stats', 'Rangs'], ['pass', 'star', 'Passe'], ['succes', 'coupe', 'Succès'], ['stats', 'liste', 'Stats'], ['journal', 'journal', 'Journal']].map(([k, i, n]) => `<button data-a="${k}">${ic(i)}${n}</button>`).join('')}</div><div class="pan"><h3>Ouverture des caisses</h3>${seg('ouv', String(choix()), [['0', 'Rapide'], ['1', 'Scanner'], ['2', 'Roulette']])}<small>${['La caisse explose, l\'objet surgit. Touche-la pour aller plus vite.', 'Tu vois l\'objet aux rayons X avant de payer.', 'La bande défile et s\'arrête sur ton objet.'][choix()]}</small></div>`); sheet.insertAdjacentHTML('beforeend', `<p class="mut">Version ${VERSION}${dernier ? '. Dernier souci : ' + esc(dernier) : ''}</p>`); }; ACT.profile = profile;
  if (tab === 'case' && over.hidden && sheet.hidden && !$('.boot')) draw(1); else head();
  window.SCENE = { get mode() { return mode; }, get o() { return o9; }, G, KS, RAYON, get p() { return P9; }, aller, annonce, get prise() { return prise; } }; // pour les tests
})();
