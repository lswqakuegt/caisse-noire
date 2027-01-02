// L'écran principal : une caisse, un seul bouton, tout en mouvement.
// Une seule horloge anime la caisse, l'ouverture et le gain. Le reste du jeu est rangé dans « Jeux » et derrière le niveau.
(() => {
  let ECO = false; // l'iPhone bride les images (économie d'énergie)
  // Filet de sécurité : un jeu fermé de force en pleine ouverture repart plus léger au lancement suivant.
  const mets9 = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) { } }, lit9 = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, garde9 = v => mets9('cn9-ouvre', v && '1');
  const VERSION = '52'; if (lit9('cn9-ouvre')) mets9('cn9-leger', VERSION); const LEGER = lit9('cn9-leger') === VERSION; garde9(0); if (LEGER) live.lighten();
  addEventListener('pagehide', () => garde9(0)); document.addEventListener('visibilitychange', () => { if (document.hidden) garde9(0); });
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg01 = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k, R = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
  const out = k => 1 - (1 - k) ** 3, inn = k => k * k * k, doux = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, back = (k, s = 1.9) => 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2;
  const spring = (t, f = 3.2, d = 5) => t < 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(t * f * Math.PI), now = () => performance.now() / 1000;
  const HEX = new Map(), hex = (c, k) => { const i = c + k; let v = HEX.get(i); if (!v) { if (HEX.size > 900) HEX.clear(); HEX.set(i, v = hex1(c, k)); } return v; }, hex1 = (c, k) => { const q = new V.Color(c); k < 0 ? q.multiplyScalar(1 + k) : q.lerp(new V.Color('#fff'), k); return '#' + q.getHexString(); };
  const fond = c => `radial-gradient(circle at 50% 46%,${c} 0,${hex(c, -.36)} 36%,${hex(c, -.74)} 74%,${hex(c, -.86)} 100%)`, rayons = c => `repeating-conic-gradient(from 0deg,${c}00 0deg,${c}30 5deg,${c}30 11deg,${c}00 16deg,${c}00 24deg)`;
  // Mouvement confié au compositeur : il reste à 60 images par seconde même quand l'iPhone bride les images du jeu (économie d'énergie) ou que le jeu calcule.
  const EN = {}, joue = (el, kf, o) => { try { return el.animate(kf, o) || null; } catch (e) { return null; } }, arrete = n => { if (EN[n]) { try { EN[n].cancel(); } catch (e) { } EN[n] = null; } }, seul = (n, el, kf, o) => { arrete(n); return EN[n] = joue(el, kf, o); }, trace = (f, n = 24) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i % 2 ? 1 : -1)), cale_ = (a, ms) => { if (a) try { a.currentTime = ms; } catch (e) { } }, allure = (a, v) => { if (a) try { a.playbackRate = v; } catch (e) { } };
  // couleur de la pièce : une par caisse, puis une par rareté au moment du gain
  const PIECE = { recrue: '#5c7a2e', mistral: '#1b6a99', bitume: '#93430f', garnison: '#5f7423', kitsune: '#9c1f4a', gants: '#83368a', givre: '#2b7dab', canif: '#35748f', orage: '#4a2fa0', faubourg: '#a86b0c', carnaval: '#961d82', nocturne: '#2c3494', lames: '#80600f', volcan: '#a5300f', abysse: '#0a7275', cathedrale: '#37439f', archives: '#8d5b1a', ecusson: '#3f7a2a', magot: '#8a5a10', origami: '#0b6c75', bestiaire: '#8a1233', teletel: '#127068', capsules: '#6628b0', catch: '#a3162e', rayonx: '#0c4f80' };
  const GAIN = ['#2a45c4', '#5f2cc0', '#a51fae', '#b52626', '#b57c10'], piece = c => PIECE[c.id] || c.c;
  const RAYON = [...CASES, ...EXTRAS].filter(c => !c.hidden).sort((a, b) => a.price - b.price), rang = id => Math.max(0, RAYON.findIndex(c => c.id === id));
  I.cadeau = 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C8 7 7 3 9.500 3S12 7 12 7s0-4 2.500-4S16 7 12 7'; I.duel = 'M4 5l9 9M13 11l3 3-3 3-3-3M20 5l-9 9M4 20l4-4M20 20l-4-4'; I.note = 'M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0M19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0'; I.roue = 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 3v18M3 12h18M5.600 5.600l12.800 12.800M18.400 5.600 5.600 18.400'; I.liste = 'M4 7l2 2 3-4M4 16l2 2 3-4M12 7h8M12 17h8'; I.grille = 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'; I.canard = IC.acc; I.vitrine = IC.vit; I.coupe = IC.succes; I.journal = IC.journal; I.stats = IC.stats;

  // ---------- rien ne doit pouvoir bloquer un bouton ----------
  let dernier = ''; const souci = e => { dernier = String(e && (e.message || e.reason && e.reason.message || e.reason) || e).slice(0, 140); console.warn(e); };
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
    try { if (v3) { v3.el.remove(); v3 = null; } arrete('saut'); arrete('secoue'); busy = false; chute = tire = file9 = null; auto = null; range(); libere(); etat('home'); if (plein()) vider(); sous = S.coins; const t = cible(cur, count); if (!plein()) ouvre(t.id, t.n); } catch (e) { souci(e); secours(); }
    if (S.st.open === a) { S.coins = sous; save(); head(); busy = false; etat('home'); sync(); toast('Blocage. Envoie une capture : ' + code); clearTimeout(tT); } // reste affiché jusqu'au prochain message
  }

  // ---------- décor de la scène ----------
  const sc = document.createElement('div'); sc.id = 'sc'; sc.hidden = true; sc.dataset.m = 'home';
  const grain = () => { const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'), d = x.createImageData(220, 220); for (let i = 0; i < d.data.length; i += 4) { const q = Math.random(); d.data[i] = d.data[i + 1] = d.data[i + 2] = q > .5 ? 255 : 0; d.data[i + 3] = Math.abs(q - .5) * 42; } x.putImageData(d, 0, 0); return c.toDataURL(); };
  sc.innerHTML = `<div class="pf a"></div><div class="pf b"></div><div class="pf c"></div><div class="pf noir"></div><div class="lu9"><i></i></div><div class="ray9"><canvas></canvas><canvas></canvas></div><div class="pf grain9"></div><div class="po9" aria-hidden="true">${[...Array(12)].map((_, i) => `<i style="left:${(i * 37 + 9) % 97}%;--t:${7 + i * 1.7 % 6}s;--d:${-i * 2.3}s;--z:${4 + i * 5 % 7}px;--e:${(i % 2 ? 1 : -1) * (14 + i * 3)}px"></i>`).join('')}</div><div class="mots9" aria-hidden="true"></div><b class="rare9" aria-hidden="true"></b><div class="sol9"><i></i></div><div class="saut9"><div class="secoue9"><div class="coup9"><div class="flotte9"></div></div></div></div><div class="def9" aria-hidden="true"></div><div class="vol9" aria-hidden="true"></div><div class="hit9"></div>
<button class="fl fg" data-a="glisse" data-v="-1" aria-label="Caisse précédente">${ic('back')}</button><button class="fl fd" data-a="glisse" data-v="1" aria-label="Caisse suivante">${ic('back')}</button>
<button class="bul9" data-a="cadeau" hidden></button>
<div class="bas9"><p class="pt9"></p><div class="pips9" aria-hidden="true">${'<i></i>'.repeat(10)}</div><div class="rang9"><button class="nb9 at9" data-a="auto" aria-label="Ouverture automatique">Auto</button><button class="go9" data-a="open"></button><button class="nb9" data-a="nbplus"></button></div></div>
<div class="img9" aria-hidden="true"></div><div class="gn9" aria-live="polite"></div><div class="lots9"></div>
<div class="fin9"><div class="pips9" aria-hidden="true">${'<i></i>'.repeat(10)}</div><button class="go9 blanc" data-a="openre"></button><div class="duo9"><button data-a="garder">Garder</button><button data-a="sellgain"></button></div></div>
<p class="auto9"></p><div class="eclair9"></div>`;
  $('#veil').after(sc); const q = s => $(s, sc), pa = q('.pf.a'), pb = q('.pf.b'), pc = q('.pf.c'), noir = q('.noir'), lu = q('.lu9'), ray = q('.ray9'), rare = q('.rare9'), sol = q('.sol9'), saut = q('.saut9'), secoue = q('.secoue9'), coup = q('.coup9'), flotte = q('.flotte9'), vol = q('.vol9'), mots = q('.mots9'), hit = q('.hit9'), go = q('.bas9 .go9'), nbB = q('.nb9:not(.at9)'), atB = q('.at9'), pips = [...q('.bas9 .pips9').children], perles = [...q('.fin9 .pips9').children], pt = q('.pt9'), bul = q('.bul9'), gn = q('.gn9'), lots = q('.lots9'), re = q('.fin9 .go9'), vend = q('[data-a=sellgain]'), eclair = q('.eclair9'), img9 = q('.img9'), autoT = q('.auto9'); q('.grain9').style.backgroundImage = `url(${grain()})`;
  $('#me').insertAdjacentHTML('afterend', `<button id="chx9" data-a="toutes">${ic('grille')}<b>Choisir</b></button>`);
  // rayons dessinés une fois, teints d'un aplat à chaque couleur, tournés par le compositeur
  const RAYS = [[15, .34, .5], [7, .2, .34]].map(([n, a, l], j) => { const N = 420, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), d = x.createImageData(N, N); for (let y = 0; y < N; y++) for (let X = 0; X < N; X++) { const u = X - N / 2 + .5, v = y - N / 2 + .5, r = Math.hypot(u, v) / (N / 2); if (r > 1) continue; const k = (Math.atan2(v, u) / 6.28319 * n + n) % 1, b = cl((l - Math.abs(k - .5) * 2) / .22), f = cl((r - .06) / .2) * (1 - r) ** 1.3, i = (y * N + X) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = 255 * a * b * b * (3 - 2 * b) * f * 1.5; } x.putImageData(d, 0, 0); const e = ray.children[j]; e.width = e.height = N; return { c, x: e.getContext('2d'), a: joue(e, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${j ? -360 : 360}deg)` }], { duration: j ? 7e4 : 42e3, iterations: Infinity }) }; });
  let teinteR = ''; const teinte = c => { if (c === teinteR) return; teinteR = c; for (const { c: m, x } of RAYS) { x.globalCompositeOperation = 'copy'; x.drawImage(m, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, m.width, m.height); } lu.style.setProperty('--l', c); };
  // un état par moment : accueil, chute, ouverture, silence avant le gros lot, gain
  const AMB = { h: [.8, 1, 1, .36], c: [1, 1, 1, .3], o: [1, 1.22, 7, .62], t: [.1, 1.2, 1, .07], w: [1, 1.08, 3, .55] }; let etR = ''; const ambiance = e => { if (e === etR) return; etR = sc.dataset.e = e; const [o, z, v, l] = AMB[e]; ray.style.opacity = o; ray.style.transform = `scale(${z})`; lu.style.opacity = l; for (const k of RAYS) allure(k.a, v); };
  const cri = document.createElement('div'); cri.id = 'cri'; cri.setAttribute('role', 'status'); document.body.append(cri);

  // ---------- particules : un seul canevas au-dessus de tout, éteint quand rien ne vole ----------
  const fx = document.createElement('canvas'); fx.id = 'fx9'; fx.hidden = true; document.body.append(fx); const X9 = fx.getContext('2d'); let vols = [], fxw = 0, fxh = 0, fxd = 1;
  function eclats(x, y, col, n, o = {}) { const L9 = []; for (let i = 0; i < n; i++) { if (ECO && i % 5 > 2) continue; const a = o.dir !== undefined ? o.dir + (R() - .5) * (o.fan || 1) : R(6.283), v = (o.v || 900) * R(.25, 1.15) * G.f; L9.push({ vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: (o.s || 7) * R(.4, 1.4) * G.f, l: (o.l || 1) * R(.5, 1.3), c: col[i % col.length], w: (R() - .5) * 18, x: o.large ? (R() - .5) * o.large : 0 }); } vols.push({ t: now() + (o.apres || 0), x, y, L9, o, fin: (o.l || 1) * 1.3 }); }
  // pièces et anneaux : de vrais objets de la page, prêtés puis rendus, animés par le compositeur
  const fxd9 = document.createElement('div'); fxd9.id = 'fxd9'; fxd9.setAttribute('aria-hidden', 'true'); document.body.append(fxd9); const reserve = (cls, n) => { const l = [...Array(n)].map(() => { const e = document.createElement('i'); e.className = cls; fxd9.append(e); return e; }); let i = 0; return () => l[i++ % n]; }, unAnneau = reserve('an9', 12), unePiece = reserve('or9', 64);
  { const c = document.createElement('canvas'); c.width = c.height = 84; const x = c.getContext('2d'); for (const [k, r, d] of [['#a8690c', 40, 2], ['#ffce45', 38, 0], ['#ffe99a', 27, 0]]) { x.fillStyle = k; x.beginPath(); x.arc(42, 42 + d, r - (d ? 1 : 0), 0, 7); x.fill(); } x.fillStyle = '#c98613'; x.font = '700 48px "Saira Condensed",sans-serif'; x.textAlign = 'center'; x.fillText('$', 42, 59); fxd9.style.setProperty('--or', `url(${c.toDataURL()})`); }
  function pieces9(x, y, n, d = .75, apres = 0) {
    const [X1, Y1] = bourse(); for (let i = 0; i < n; i++) { const a = R(6.283), v = R(60, 210), dx = Math.cos(a) * v, dy = Math.sin(a) * v, pt_ = R(.28), w = R(6, 14), p = R(6), T = .25 + pt_ + d, e = unePiece(); e.getAnimations && e.getAnimations().forEach(q => q.cancel());
      joue(e, trace(z => { const u = z * T, k = cl((u - .25 - pt_) / d), b = out(cl(u / .35)), g = inn(k) * .4 + k * k * .6; return { transform: `translate(${(mix(x + dx * b, X1, g) + Math.sin(k * 3.14) * dx * .4).toFixed(1)}px,${mix(y + dy * b, Y1, g).toFixed(1)}px) scale(${((1 - .4 * k) * (Math.abs(Math.cos(u * w + p)) * .92 + .08)).toFixed(3)},${(1 - .4 * k).toFixed(3)})`, opacity: z < 1 ? 1 : 0 }; }, ECO ? 20 : 30), { duration: T * 1000, delay: (apres + pt_ * .5) * 1000, easing: 'linear' }); }
  }
  function anneau(x, y, c, r = 420, d = .6, lw = 26, apres = 0) { const e = unAnneau(); r *= G.f; e.style.cssText = `left:${x}px;top:${y}px;--a:${c};--e:${cl(lw / r * 62 * G.f, 3, 16).toFixed(1)}%`; e.getAnimations && e.getAnimations().forEach(q => q.cancel()); joue(e, [{ transform: 'scale(.05)', opacity: 1 }, { opacity: .8, offset: .35 }, { transform: `scale(${(r / 150).toFixed(2)})`, opacity: 0 }], { duration: d * 1000, delay: apres * 1000, easing: 'cubic-bezier(.12,.72,.3,1)' }); }
  function dessineFx(t) {
    vols = vols.filter(b => t - b.t < b.fin); if (!vols.length) { if (!fx.hidden) { X9.setTransform(1, 0, 0, 1, 0, 0); X9.clearRect(0, 0, fx.width, fx.height); fx.hidden = true; } return; }
    if (fx.hidden || fxw !== innerWidth || fxh !== innerHeight) { fx.hidden = false; fxw = innerWidth; fxh = innerHeight; const q = ECO || G.q < 1.7 ? 1 : 1.5; fxd = Math.min(q, devicePixelRatio || 1); const w = Math.round(fxw * fxd), h = Math.round(fxh * fxd); if (fx.width !== w || fx.height !== h) { fx.width = w; fx.height = h; } }
    X9.setTransform(fxd, 0, 0, fxd, 0, 0); X9.clearRect(0, 0, fxw, fxh);
    for (const b of vols) {
      const u0 = t - b.t; if (u0 < 0) continue;
      const g = (b.o.g === undefined ? 900 : b.o.g) * G.f, D = b.o.d || 3, e = (1 - Math.exp(-D * u0)) / D, f = Math.exp(-D * u0); X9.save(); X9.lineCap = 'round'; if (!b.o.papier) X9.globalCompositeOperation = 'lighter';
      for (const p of b.L9) { const k = u0 / p.l; if (k > 1) continue; const x = b.x + p.x + p.vx * e, y = b.y + p.vy * e + g * u0 * u0 / 2; X9.globalAlpha = 1 - k * k; X9.fillStyle = X9.strokeStyle = p.c;
        if (b.o.papier) { X9.save(); X9.translate(x, y); X9.rotate(p.w * u0); X9.scale(Math.cos(p.w * u0 * 1.3), 1); X9.fillRect(-p.s, -p.s * .5, p.s * 2, p.s); X9.restore(); } else { X9.lineWidth = p.s * (1 - k) * .6 + .4; X9.beginPath(); X9.moveTo(x, y); X9.lineTo(x - p.vx * f * .028, y - (p.vy * f + g * u0) * .028); X9.stroke(); } }
      X9.restore();
    }
  }

  // ---------- bourse et niveau : l'argent défile, les pièces volent vers lui ----------
  let doigt = { x: 0, y: 0, t: -9, av: -9 }; addEventListener('pointerdown', e => doigt = { x: e.clientX, y: e.clientY, t: now(), av: doigt.t }, { passive: true, capture: true });
  const B9 = { v: S.coins, a: S.coins, but: S.coins, t: 0, attend: 0, seul: 0 }, bourse = () => { const r = $('#coins').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  head = () => {
    rankUp(); const me = $('#me'), xpk = cl(S.xp / need(S.lv)); if (!$('.ring9', me)) me.innerHTML = `<svg class="ring9" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="20"/><circle class="xp9" cx="23" cy="23" r="20" transform="rotate(-90 23 23)"/><text x="23" y="30.500" text-anchor="middle"></text></svg>`;
    $('text', me).textContent = S.lv; $('.xp9', me).style.strokeDashoffset = 125.66 * (1 - xpk); me.setAttribute('aria-label', `Niveau ${S.lv}, profil et réglages`); $('#stars').innerHTML = ic('star') + S.stars;
    if (S.coins !== B9.but || !$('#coins').firstChild) { const gros = S.coins - B9.but, clic = tab === 'game' && gameSeg === 'tap' && over.hidden && sheet.hidden; if (gros > 0 && !B9.seul && now() - doigt.t < 1) { pieces9(doigt.x, doigt.y, clic ? 2 : Math.round(cl(4 + Math.log2(1 + gros / 20) * 2.2, 5, 26)), .6); if (!clic) B9.attend = now() + .55; } B9.a = B9.v; B9.but = S.coins; B9.t = 0; B9.d = clic ? .15 : .7; if (!$('#coins').firstChild) { B9.v = B9.but; peintBourse(); } }
    // une caisse plus chère devient accessible : on le dit une fois
    const h = RAYON.filter(c => c.price <= S.coins).length; if (S.haut === undefined) S.haut = h; else if (h > S.haut) { S.haut = h; const c = RAYON[h - 1]; if (S.st.open > 2) annonce(nomDe(c), 'Tu peux maintenant l\'ouvrir', c.k); }
  };
  goutte = g => { B9.v += g; B9.a += g; B9.but += g; if (B9.v === B9.but) peintBourse(); };
  const peintBourse = () => { const b = $('#coins').firstChild; b && b.className === 'usd' ? b.textContent = usd(Math.round(B9.v)) : $('#coins').innerHTML = cr(Math.round(B9.v)); };
  function tickBourse(t, dt) { if (S.abs) return; if (B9.attend === 1e9 && sheet.hidden) { B9.attend = now() + .6; pieces9(G.W / 2, G.H * .5, 42, .75); SFX.sell(); setTimeout(SFX.coin, 420); setTimeout(SFX.coin, 640); buzz(2); } if (B9.v === B9.but || t < B9.attend) return; const el = $('#coins'); if (!B9.t) el.classList.toggle('plus9', B9.but > B9.a); B9.t += dt; const k = cl(B9.t / (B9.d || .7)); B9.v = k < 1 ? mix(B9.a, B9.but, out(k)) : B9.but; peintBourse(); if (k === 1) el.classList.remove('plus9'); }

  // ---------- grandes annonces : niveau, rang, caisse débloquée ----------
  const file = []; let criFin = 0; const annonce = (t, s, c, f) => file.push({ t, s, c, f });
  function crier(t) {
    if (t < criFin) return; if (cri.className) { cri.className = ''; criFin = t + .25; return; } if (!file.length || busy || !over.hidden || !sheet.hidden || v3) return; if (tab !== 'case') { const a = file.shift(); toast(`${a.t} : ${a.s[0].toLowerCase() + a.s.slice(1)}`); a.f && a.f(); criFin = t + 2.3; return; }
    if (mode !== 'home' && !(mode === 'win' && o9 && o9.n === 1 && o9.a > o9.T0 + 1.5)) return; const a = file.shift(); cri.style.setProperty('--c', a.c); cri.innerHTML = `<b>${a.t}</b><span>${a.s}</span>`; toise.font = '700 100px "Saira Condensed"'; cri.firstChild.style.fontSize = Math.min(58 * G.f, 100 * (innerWidth - 36) / toise.measureText(a.t.toUpperCase()).width) + 'px'; cri.className = 'on'; criFin = t + 2.4; const r = cri.getBoundingClientRect(), y = r.top + 40; anneau(G.W / 2, y, a.c, 380, .7, 34); eclats(G.W / 2, y, [a.c, '#fff', hex(a.c, .5)], 60, { v: 1100, l: 1.6, s: 7, papier: 1, g: 700, d: 2.4 }); SFX.up(); buzz(2); a.f && a.f();
  }
  onLevel = () => annonce(`Niveau ${S.lv}`, `+${usd(S.lv * 100)}, 2 étoiles, 1 colis`, '#ffd84a');
  rankUp = () => { const i = rankIx(); if (i <= (S.topRank ?? -1)) return; const vieux = S.topRank === undefined && i > 0; S.topRank = i; save(); if (!vieux) annonce(ELO[i][0], 'Nouveau rang', '#8fd0ff'); };
  annonceSucces = () => { const a = aPrendre().find(x => !annonces.has(x.n)); if (a) { annonces.add(a.n); annonce(a.n, `Succès débloqué, +${usd(a.r)}`, '#8fe07f'); } };

  // ---------- retour après une absence : la somme gagnée s'affiche en grand, un toucher la verse dans la bourse ----------
  const duree = s => { const m = Math.max(1, Math.round(s / 60)), h = Math.floor(m / 60); return h ? `${h} h ${String(m % 60).padStart(2, '0')}` : `${m} min`; };
  function accueil() {
    if (!S.abs || busy || chute || file9 || v3 || bomb || mine && !mine.end || mode === 'open' || mode === 'relance' || !over.hidden || !sheet.hidden || cri.className || $('.boot')) return;
    const a = S.abs; delete S.abs; save(); if (!(a.g > 0)) return; if (a.s < 300 || a.g < 20) { annonce('+' + usd(a.g), 'Gagnés pendant ton absence', '#ffce45'); file.unshift(file.pop()); return; }
    B9.v = B9.a = Math.max(0, S.coins - a.g); B9.but = S.coins; B9.t = 0; B9.d = .9; B9.attend = 1e9; peintBourse();
    show(sheet, `<div class="abs9" style="--f:${G.f};background:${fond('#b57c10')}"><i class="ry9" style="background:${rayons('#ffdf8a')}"></i><img src="${render('case|' + cur)}" alt=""><p>Pendant ton absence</p><h1></h1><p>${duree(a.s)}${a.p ? `, dont ${duree(a.u || absMax())} payées` : ''}</p><button class="go9" data-a="recolte">Récupérer</button>${a.p && absN() < ABS_P.length ? `<button class="go9 bis9" data-a="absence">Être payé ${absDuree(ABS_T[absN() + 1])}</button>` : ''}</div>`, '#8a5a10'); compte($('h1', sheet), a.g, 1100); SFX.up(); buzz(2);
  }

  // ---------- mesures et caméra ----------
  const G = { W: 440, H: 956, f: 1, U: 52.3, dx: 0, cote: 0, q: Math.min(LEGER ? 1.4 : 2, devicePixelRatio || 1) }, YC = -.5, px9 = (x, y) => [G.W / 2 + G.dx + x * G.U, G.H / 2 - y * G.U];
  function mesure() {
    G.W = sc.clientWidth || innerWidth; G.H = sc.clientHeight || innerHeight; G.cote = +(G.W > G.H && G.H < 560); G.dx = G.cote ? -G.W * .23 : 0; sc.classList.toggle('cote', !!G.cote); G.f = G.cote ? cl(G.H / 560, .5, 1) : cl(Math.min(G.W / 440, G.H / 900), .5, 1.5); G.U = 52.3 * G.f; sc.style.setProperty('--f', G.f); cri.style.setProperty('--f', G.f); sc.style.setProperty('--nb', ($('#nav').offsetHeight || 80) + 'px'); sc.style.setProperty('--tete', ($('header').offsetHeight || 60) + 'px'); const hp = pt.getBoundingClientRect().top; if (hp) serre = G.cote ? 1 : cl((YC - (G.H / 2 - hp + sc.getBoundingClientRect().top) / G.U) / 4.15, .6, 1);
    socle(); if (!prise) return; const r = live.r; r.setPixelRatio(G.q); r.setSize(G.W, G.H, false); SG.position.x = G.dx / G.U; live.cam.aspect = G.W / G.H; live.cam.position.set(0, 0, G.H / (2 * Math.tan(12 * Math.PI / 180) * G.U)); live.cam.updateProjectionMatrix(); for (const e of mots.children) taille(e);
  }
  function socle() { const [x, y] = px9(0, YC), s = px9(0, -5.4)[1], ori = h => `${x}px ${h}px`; sc.style.setProperty('--dx', G.dx + 'px'); saut.style.transformOrigin = ori(px9(0, -4.3)[1]); secoue.style.transformOrigin = coup.style.transformOrigin = ori(y); sol.style.left = lu.style.left = ray.style.left = x + 'px'; sol.style.top = s + 'px'; lu.style.top = ray.style.top = y + 'px'; }
  addEventListener('resize', () => { if (on) mesure(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) return; doigt.t = now(); sondeT = now() + 3; if (!prise && L.el) try { live.draw(); } catch (e) { } }); document.fonts && document.fonts.ready.then(() => { for (const e of mots.children) taille(e); });

  // ---------- la vue 3D unique est prêtée à l'écran principal, puis rendue aux fiches ----------
  let on = false, prise = false, mode = 'home', t9 = 0; const SG = new V.Group(), cv9 = live.cv;
  const lueur = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new V.CanvasTexture(c); }, GT = lueur();
  const halo = (w, h, c, add = 1) => { const m = new V.Mesh(new V.PlaneGeometry(w, h), new V.MeshBasicMaterial({ map: GT, color: c, transparent: true, opacity: 0, depthWrite: false, blending: add ? V.AdditiveBlending : V.NormalBlending, toneMapped: false })); m.castShadow = m.receiveShadow = false; return m; };
  const H2 = halo(8, 3, '#fff'); H2.position.z = 2.6; SG.add(H2);
  const mount9 = mount; mount = (el, obj, s) => { if (el) rendre(); return mount9(el, obj, s); };
  const CAM = {}; function prendre() { if (prise) return; if (L.el) mount9(null); prise = true; const k = live.key, m = k.shadow.camera; for (const n of ['left', 'right', 'top', 'bottom', 'far']) CAM[n] = m[n]; Object.assign(m, { left: -11, right: 11, top: 11, bottom: -11, far: 50 }); m.updateProjectionMatrix(); k.position.set(-8, 14, 16); live.pivot.visible = false; live.s.add(SG); live.mood(null); cv9.className = 'toile9'; flotte.append(cv9); mesure(); }
  function rendre() { if (!prise) return; prise = false; Object.assign(live.key.shadow.camera, CAM); live.key.shadow.camera.updateProjectionMatrix(); live.key.position.set(-5, 9, 10); live.pivot.visible = true; live.s.remove(SG); live.mood(null); cv9.className = ''; cv9.remove(); live.r.setClearColor(0, 0); }

  // ---------- caisses : construites à la demande, copiées quand on en ouvre plusieurs ----------
  const KS = new Map(), RANGE = { 1: [[0, 0, 1.12]], 2: [[0, 1.75, .8], [0, -2.1, .8]], 3: [[0, 1.75, .66], [-1.95, -1.6, .58], [1.95, -1.6, .58]], 4: [[-1.95, 1.5, .58], [1.95, 1.5, .58], [-1.95, -1.6, .58], [1.95, -1.6, .58]], 5: [[-1.95, 2.3, .56], [1.95, 2.3, .56], [0, -.1, .56], [-1.95, -2.5, .56], [1.95, -2.5, .56]] };
  let nbV = 1, serre = 1; const ranger = n => n < 2 || serre === 1 ? RANGE[n] : RANGE[n].map(([x, y, s]) => [x, y * serre, s * serre]); // petit écran : on resserre pour ne pas toucher le texte
  function caisse(id) {
    let k = KS.get(id); if (k) return k;
    const m = crateModel(CASE[id]), u = m.userData; u.lid.name = 'lid'; u.latch.forEach((l, i) => l.name = 'l' + i); k = { id, m, u, subs: [] };
    m.visible = false; k.subs.push(sous(k, u.g)); SG.add(m); KS.set(id, k); if (KS.size > 4) { const i = rang(cur), loin = [...KS.keys()].sort((a, b) => Math.abs(rang(b) - i) - Math.abs(rang(a) - i))[0]; if (loin !== id) jette(loin); } return k;
  }
  const sous = (k, g) => { const P = new V.Group(); P.add(g); k.m.add(P); return { P, g, lid: g.getObjectByName('lid'), latch: [g.getObjectByName('l0'), g.getObjectByName('l1')], x: 0, y: 0, s: 0 }; };
  function jette(id) { const k = KS.get(id); if (!k) return; KS.delete(id); SG.remove(k.m); k.u.free && k.u.free(); }
  function combien(k, n) { while (k.subs.length < n) k.subs.push(sous(k, k.u.g.clone(true))); }

  // ---------- nom géant derrière la caisse ----------
  const toise = document.createElement('canvas').getContext('2d'), nomDe = c => c.n.replace(/^Caisse /, '');
  function taille(e) { toise.font = '700 100px "Saira Condensed"'; const w = toise.measureText(e.textContent.toUpperCase()).width || 300, large = (G.cote ? G.W * .5 : Math.min(G.W, 560 * G.f)) - 30 * G.f; e.style.fontSize = Math.min(196 * G.f, 100 * large / w) + 'px'; }
  const mot = i => { let e = mots.querySelector(`[data-i="${i}"]`); if (!e) { e = document.createElement('b'); e.dataset.i = i; e.textContent = nomDe(RAYON[i]); e.style.color = RAYON[i].k; mots.append(e); taille(e); } return e; };

  let motV = false; function nom(v, d = 0) { if (v === motV) return; motV = v; if (v) { seul('mots', mots, [{ transform: 'scale(1.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, delay: d * 1000, easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'backwards' }); mots.style.opacity = 1; } else { mots.style.opacity = 0; seul('mots', mots, [{ transform: 'none', opacity: 1 }, { transform: `translateY(${-440 * G.f}px)`, opacity: 0 }], { duration: 280, delay: 90, easing: 'cubic-bezier(.5,0,.9,.4)', fill: 'backwards' }); } }
  // le mot de la rareté, immense, derrière l'arme
  function motRare(r) { rare.textContent = RAR[r].n; rare.style.color = hex(RAR[r].c, .2); taille(rare); seul('rare', rare, [{ transform: 'translateX(-50%) scale(2.4)', opacity: 0 }, { transform: 'translateX(-50%)', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,1.4,.4,1)' }); rare.style.opacity = 1; }

  // ---------- textes et boutons ----------
  const attente = c => { const p = choix() === 1 && c.price && S.scans[c.id]; return p && S.coins >= claimCost(c.id, lotDe(p).length) && p; }, choix = () => S.ouv === undefined ? 2 : S.ouv | 0;
  // le gros bouton mène toujours à une caisse : moins de caisses si l'argent manque ; sinon il écrit la somme qui manque et un toucher amène à la meilleure qu'on peut payer (la Recrue est gratuite)
  const possible = (id, n) => { n = Math.min(n, CAP - S.inv.length); while (n > 0 && lack(id, n) > S.coins) n--; return Math.max(0, n); };
  const cible = (id, n) => { const m = possible(id, n); if (m) return { id, n: m }; const c = RAYON.filter(c => possible(c.id, 1)).sort((a, b) => b.price - a.price)[0]; return { id: c ? c.id : 'recrue', n: 1 }; };
  // la plus chère que le joueur peut payer, sans qu'il ait à compter ; les toutes premières ouvertures restent sur la caisse offerte du départ
  let prop = ''; const payables = () => RAYON.filter(c => possible(c.id, 1)).sort((a, b) => b.price - a.price), conseil = () => S.st.open < 3 && S.box[cur] ? '' : (payables()[0] || { id: '' }).id;
  conseille = () => { if (busy || chute || mode !== 'home' || S.inv.length >= CAP) return; const id = conseil(); if (!id) return; prop = id; if (id === cur) return on && sync(); if (on) { aller(id); prop = id; sync(); } else { cur = id; setBg(id); P9 = but9 = rang(id); V9 = 0; } };
  const plein = () => S.inv.length >= CAP, place = () => S.inv.filter(o => !prot(o) && SK[o.s].r < 3 && !(mode === 'win' && o9 && o9.got.includes(o))).sort((a, b) => price(a) - price(b)).slice(0, 50), somme = l => l.reduce((a, o) => a + price(o), 0);
  const prixDe = (id, n) => { const p = lack(id, n); return !CASE[id].price ? 'gratuite' : p ? usd(p) : n > 1 ? 'offertes' : 'offerte'; };
  const texteGo = (id, n, mot) => { if (plein()) { const l = place(); return l.length ? `<b>Vendre ${l.length} objets</b><span>${usd(somme(l))}</span>` : '<b>Voir mon inventaire</b>'; } const t = cible(id, n); return t.id === id ? `<b>${mot}</b><span>${prixDe(id, t.n)}</span>` : `<b>Il te manque ${usd(lack(id, 1) - S.coins)}</b>`; };
  const ecrit9 = (b, t) => { if (b._t !== t) b.innerHTML = b._t = t; };
  const majRe = () => { const { cid, free, n } = o9, k = free ? count : n, loin = cible(cid, k).id !== cid; ecrit9(re, texteGo(cid, k, 'Encore')); re.classList.toggle('long', plein() || loin); re.classList.toggle('manque', !plein() && loin); };
  function sync() {
    const c = CASE[cur], w = attente(c), t = cible(cur, count), ici = t.id === cur, tot = plein(); sc.style.setProperty('--k', c.k); document.documentElement.style.setProperty('--fd', hex(piece(c), -.89));
    nbV = ici && !tot ? t.n : 1; ecrit9(go, w ? '<b>Voir le scan</b>' : texteGo(cur, count, 'Ouvrir')); go.classList.toggle('long', !w && (tot || !ici)); go.classList.toggle('manque', !w && !tot && !ici); nbB.textContent = '×' + (ici ? t.n : count); nbB.hidden = atB.hidden = !!w || tot || !ici; nbB.setAttribute('aria-label', `${ici ? t.n : count} caisse${(ici ? t.n : count) > 1 ? 's' : ''} à la fois, toucher pour changer`);
    const n = S.dix.length; pt.textContent = w ? 'Un objet t\'attend dans cette caisse' : tot ? `Inventaire plein : ${S.inv.length} objets` : !ici ? `Prix ${usd(lack(cur, 1))}. Touche pour aller à ${nomDe(CASE[t.id])}.` : prop === cur && c.price && lack(cur, 1) ? 'La plus chère que tu peux payer' : inPromo(cur) && promoLeft() ? `Promo du jour : −30 % sur ${promoLeft()} caisse${promoLeft() > 1 ? 's' : ''}` : `Bonus : encore ${n === 9 ? 'une caisse' : 10 - n + ' caisses'} et tu en gagnes une`; if (mode === 'home') dixPoints(pips);
    const i = rang(cur); q('.fg').hidden = i === 0; q('.fd').hidden = i === RAYON.length - 1; bulle();
  }
  function dixPoints(l) { const n = S.dix.length; l.forEach((e, i) => { const c = i < n ? CASE[S.dix[i]].k : ''; if (e.dataset.c !== c) e.style.background = e.dataset.c = c; e.classList.remove('pop9'); if (i < n && i >= vuPips) { void e.offsetWidth; e.style.animationDelay = (i - vuPips) * 70 + 'ms'; e.classList.add('pop9'); } }); vuPips = n; }
  if (!S.defil) { S.defil = 1; S.ouv = 2; } // le défilement redevient l'ouverture normale pour tout le monde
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
  function aller(id) { const i = rang(id); if (Math.abs(P9 - i) > 1.2) P9 = i - Math.sign(i - P9) * 1; but9 = i; if (cur !== id) { prop = ''; cur = id; clearTimeout(bgT); bgT = setTimeout(() => setBg(cur), 450); SFX.flick(); buzz(1); } sync(); }
  let gagne = null; // rotation du gain au doigt
  hit.addEventListener('pointerdown', e => { if (e.button) return; try { hit.setPointerCapture(e.pointerId); } catch (x) { } tire = { x: e.clientX, y: e.clientY, p: P9, b: Math.round(but9), m: mode, t: now(), dx: 0, vx: 0, lx: e.clientX, lt: now() }; if (auto) { auto = null; tire = null; autoT.textContent = ''; toast('Ouverture auto arrêtée'); if (chute && chute.f) { chute.f = null; busy = false; tombe0(); return; } } if (mode === 'open') frappe(e.clientX, e.clientY); });
  hit.addEventListener('pointermove', e => { if (!tire) return; const t = now(), dx = e.clientX - tire.x; tire.vx = mix(tire.vx, (e.clientX - tire.lx) / Math.max(.004, t - tire.lt), .5); if (mode === 'win' && gagne) { gagne.v = (e.clientX - tire.lx) * .5; gagne.y += (e.clientX - tire.lx) * .011; } tire.lx = e.clientX; tire.lt = t; tire.dx = dx; if (mode === 'home') { let p = tire.p - dx / (G.W * .82); if (p < 0) p *= .3; if (p > RAYON.length - 1) p = RAYON.length - 1 + (p - RAYON.length + 1) * .3; P9 = cl(p, tire.p - 1, tire.p + 1); V9 = 0; } });
  const lache = e => { if (!tire) return; const d = tire; tire = null; const tap = Math.abs(d.dx) < 9 && now() - d.t < .4 && e.type === 'pointerup'; if (mode === 'home') { if (tap && (d.m !== 'home' || d.t - debut < .6 || d.t - doigt.av < .4)) return; /* appuis en rafale : ils visaient le bouton, pas la fiche */ if (tap) return e.clientY > px9(0, 3.4)[1] ? (SFX.ui(), ACT.fiche()) : (SFX.ui(), ACT.toutes()); const s = -Math.sign(d.dx), loin = Math.abs(d.dx), vif = now() - d.lt < .09 ? -d.vx * s : 0, i = d.b + (loin > 24 && vif > 220 || loin > G.W * .2 && vif > -220 ? s : 0); aller(RAYON[cl(i, 0, RAYON.length - 1)].id); } else if (mode === 'win' && d.m === 'win' && d.t - debut > .45 && tap && o9 && !busy) { const w = armes.map(a => [a, Math.hypot(...px9(a.x, a.y).map((v, i) => v - [e.clientX, e.clientY][i]))]).sort((a, b) => a[1] - b[1])[0]; if (w && w[1] < 170 * G.f && S.inv.includes(w[0].o)) { SFX.ui(); inspect(w[0].o); } } };
  for (const n of ['pointerup', 'pointercancel']) hit.addEventListener(n, lache);
  addEventListener('keydown', e => { if (!on || !over.hidden || !sheet.hidden) return; const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (d) ACT.glisse(d); });

  // ---------- ouverture ----------
  let o9 = null, armes = [], prep = [], chute = null, serie = 0, serieT = -99; const TOURS = [1, 1.5, 2.2];
  // une ou plusieurs armes, posées entre la bourse et les boutons quelle que soit la taille de l'écran
  const LARG = { 2: .7, 3: .52, 4: .43, 5: .43 }; function POSE(n) {
    if (n === 1) return [[0, G.cote ? 0 : 2.1, G.cote ? .74 : .82, 0]];
    const u = G.U, haut = G.H / 2 / u - (($('header').offsetHeight || 64) + (G.cote ? 0 : 8)) / u, bas = -(G.H / 2 / u - (G.cote ? 10 : 152 * G.f + 96) / u), r = { 2: [1, 1], 3: G.cote ? [2, 1] : [1, 1, 1], 4: [2, 2], 5: [2, 1, 2] }[n], h = Math.min((haut - bas) / r.length, 5.4), y0 = (haut + bas) / 2 + h * r.length / 2, s = Math.min(G.cote && n === 3 ? .43 : LARG[n], (h - 1) / 4.9), l = [];
    r.forEach((k, j) => { for (let i = 0; i < k; i++) l.push([k > 1 ? i * 4.1 - 2.05 : 0, y0 - h * j - (h - 1) / 2, s, Math.min((h - 1) / 2 + .02, 2.6 * s)]); }); return l;
  }
  const ancien = openCase;
  openCase = function (cid, n = 1, free) { if (choix() === 1 || !on || mode === 'open' || busy) return ancien(cid, n, free); if (!over.hidden) { over._back = null; close(over); }
    const sous = S.coins, deja = S.st.open; try { return ouvre(cid, n, free); } catch (e) { souci(e); if (S.st.open === deja) S.coins = sous; // rien d'ouvert, rien de payé
      if (mode === 'open') secours(); else { busy = false; B9.seul = 0; etat('home'); save(); head(); sync(); } } // jamais un jeu bloqué
  };
  function ouvrir() {
    if (mode === 'win') return ACT.openre(); if (mode !== 'home') return; if (busy) { if (chute && chute.f) return; busy = false; } if (attente(CASE[cur])) return openCase(cur, count); if (plein()) return vider(); const t = cible(cur, count);
    if (t.id === cur) return openCase(cur, t.n); SFX.no(); buzz(1); aller(t.id);
  }
  // inventaire plein : un toucher vend les moins chers, le nombre et la somme sont écrits sur le bouton
  function vider() { const l = place(); if (!l.length) { ACT.tab('inv'); return toast('Tout est protégé : retire une protection pour vendre'); } const [x, y] = [G.W / 2, G.H - 190 * G.f]; B9.seul = 1; sell(l.map(o => o.i)); save(); SFX.sell(); setTimeout(SFX.coin, 420); buzz(2); B9.attend = now() + .72; head(); B9.seul = 0; pieces9(x, y, 30, .75, .1); eclats(x, y, ['#ffce45', '#ffe99a', '#fff'], 50, { v: 1200, l: .7, s: 6 }); mode === 'win' ? fini() : sync(); }
  function ouvre(cid, n, free) {
    const c = CASE[cid]; if (busy) return; if (S.inv.length + n > CAP) { refus(); return toast('Inventaire plein : vends quelques objets.'); }
    if (!free) { const p = lack(cid, n); if (!payCase(cid, n)) { refus(); return toast(`Il te manque ${usd(p - S.coins)} : vends un objet.`); } } else S.free = Date.now() + 6e5;
    prop = ''; file9 = null; busy = true; if (cur !== cid) { cur = cid; setBg(cid); } but9 = P9 = rang(cid); V9 = 0; tire = null; const got = [...Array(n)].map(() => rollCase(cid)); NEW.clear(); B9.seul = 1; for (const o of got) { if (!S.seen[o.s]) NEW.add(o.i); gain(o); } S.st.open += n; if (c.price) dixieme(cid, n);
    const r = Math.max(...got.map(o => SK[o.s].r)), def = choix() === 2 && !S.fast, C = def ? .95 : r > 3 ? 1.6 : 1.4, v = auto ? 2.2 : TOURS[(S.sp || 1) - 1] || 1, sus = def ? [.62, .67, .77, .97, 1.22][r] : r > 3 ? .75 : auto || S.fast ? 0 : r > 2 ? .45 : r > 1 && R() < .5 ? .3 : 0, beau = Math.max(...got.map(price)), rec = S.rec === undefined ? Math.max(0, ...S.inv.filter(o => !got.includes(o)).map(price)) : S.rec; S.rec = Math.max(rec, beau); serie = now() - serieT < 20 ? serie + 1 : 1; serieT = now(); const T1 = C + (def ? ((n === 1 ? 5.8 : 4.8) + (n - 1) * .5) / v : 0), T0 = T1 + sus;
    o9 = { cid, n, free, got, r, a: S.fast ? C + sus - .1 : 0, C, T1, T0, v, ev: [], niv: 0, coup: 0, rec: beau > rec && S.st.open > 5, fin: T0 + (v > 1.6 ? .8 : 1.05), lim: T0 + 5 }; save(); head(); B9.seul = 0; libere(); etat('open'); garde9(1); live.mood(null); pc.style.background = fond(GAIN[r]); eclair.style.background = hex(RAR[r].c, .72); secoueCharge(); combien(caisse(cid), n); if (def) bande(o9);
    const E = o9.ev, at = (t, f) => E.push([t, f]), [x, y] = px9(0, YC), lat = i => .25 + (C - .25) * [.36, .59][i]; anneau(G.W / 2 - G.dx, G.H - 160 * G.f, c.k, 260, .45, 16); SFX.keyin(); buzz(2); if (!auto) autoT.textContent = S.st.open - n < 3 && !S.fast ? 'Tape la caisse pour la forcer !' : '';
    got.forEach((o, i) => at(.32 + i * .09, () => arme(o, i, n)));
    for (const i of [0, 1]) at(lat(i), () => { SFX.latch(); buzz(1); ranger(n).forEach(([a, b, s]) => { const [u, w] = px9(a + (i ? 1.6 : -1.6) * s, YC + b); eclats(u, w, ['#fff3c4', c.k], n === 1 ? 26 : 9, { v: 700, l: .5 }); }); o9.coup = 1; frappe9(1, i ? -1.5 : 1.5); });
    if (def) { at(.72, () => { o9.coup = 1.2; SFX.tap(.8); frappe9(1.5, 2); }); at(C, lance); o9.bd.L.forEach((l, j) => at(C + l.D, () => arret(j))); } else for (let i = 1; i <= r; i++) at(.25 + (C - .25) * i / (r + 1.4), () => { o9.niv = i; o9.coup = 1.2; i > 1 ? SFX.hint(i) : SFX.tick(); buzz(1); frappe9(1.3, i % 2 ? 2 : -2); anneau(x, y, RAR[i].c, 330, .45, 26); eclats(x, y, [RAR[i].c, '#fff'], 20 + i * 8, { v: 900, l: .6 }); });
    if (sus && (!def || r > 2)) at(T1 + (def ? .42 : 0), () => { noir.style.opacity = r > 3 ? .72 : .45; SFX.heart(); retient(); }); at(o9.T0, boum); at(o9.T0 + .16, () => { SFX.win(r); if (S.mkOn && r > 2) jouerKit(S.mkOn, 1200); }); at(o9.T0 + (n > 1 ? .68 : .42), textes); at(o9.fin, fini);
    E.sort((a, b) => a[0] - b[0]);
  }
  const refus = () => { SFX.no(); buzz(2); (mode === 'win' ? re : go).animate([0, -10, 9, -7, 5, 0].map(x => ({ transform: `translateX(${x}px)` })), 320); };
  // toutes les 10 caisses payées : une offerte, choisie d'après le prix moyen des dix
  function dixieme(cid, n) { for (let i = 0; i < n; i++) S.dix.push(cid); if (S.dix.length < 10) return; const l = S.dix.splice(0, 10), m = l.reduce((a, c) => a + CASE[c].price, 0) / 10, g = RAYON.filter(c => c.price && c.price <= m + .5).sort((a, b) => b.price - a.price)[0] || CASE.mistral; giveKey(g.id); vuPips = 0; annonce('Caisse offerte', nomDe(g), g.k); }
  // un toucher fait avancer l'ouverture ; une fois l'objet sorti, il passe tout de suite à la suite
  function frappe(x, y) { const o = o9; if (!o) return; if (o.a > o.T0 + .22) { while (o.ev.length && mode === 'open') o.ev.shift()[1](); o.a = Math.max(o.a, o.fin); return; }
    if (o.bd && o.a >= o.C) { const b = o.bd; if (o.a > o.T1 - .1 || o.a < o.C + .35) return; const r = Math.max(1, (o.T1 - o.a) / .55); if (r > b.vr) { b.vr = r; for (const l of b.L) allure(l.an, r); } autoT.textContent = ''; SFX.tap(.6); buzz(1); return; }
    if (o.a > o.C) return; o.a = Math.min(o.C, o.a + .14); cale_(EN.secoue, o.a * 1000); o.coup = 1.4; SFX.tap(o.a / o.C); buzz(1); frappe9(1.6, R(-4, 4)); eclats(x, y, ['#fff', RAR[o.niv].c], 16, { v: 800, l: .45 }); anneau(x, y, '#ffffff', 90, .3, 12); }
  // tremblement de charge : une seule piste calée sur l'avancée de l'ouverture (un toucher la fait sauter en avant)
  function secoueCharge() { const o = o9, D = o.C - .25, a = seul('secoue', secoue, trace((k, s) => { const am = k ** 1.7, f = G.f; return { transform: `translate(${(s * am * 12 * R(.6, 1) * f).toFixed(1)}px,${(R(-1, 1) * am * 8 * f - Math.sin(k * 3.14) * 15 * f).toFixed(1)}px) rotate(${(-s * am * R(1.5, 3.6)).toFixed(2)}deg) scale(${(1 + .13 * k + s * am * .022).toFixed(3)})` }; }, Math.round(D * 27)), { duration: D * 1000, delay: 250, fill: 'both', easing: 'linear' }); allure(a, o.v); cale_(a, o.a * 1000); }
  function retient() { const o = o9, d = o.T0 - o.C; seul('secoue', secoue, trace((k, s) => { const fr = seg01(k, .62, 1); return { transform: `translate(${(s * 9 * fr * G.f).toFixed(1)}px,${(6 * fr * G.f).toFixed(1)}px) scale(${(1.13 + .1 * k).toFixed(3)})` }; }, Math.round(d * 30)), { duration: d * 1000 / (o.v > 1.6 ? 1.5 : 1), fill: 'both' }); }
  const frappe9 = (k, rot = 0) => seul('coup', coup, [{ transform: 'none' }, { transform: `rotate(${rot}deg) scale(${1 + .05 * k},${1 - .05 * k})`, offset: .22 }, { transform: `rotate(${-rot * .4}deg) scale(${1 - .02 * k},${1 + .025 * k})`, offset: .55 }, { transform: 'none' }], { duration: 230, easing: 'ease-out' });
  const eclate = (m, F) => seul('secoue', secoue, trace((k, s) => { const u = k * .75, e = Math.exp(-u * 7) * m * G.f; return { transform: `translate(${(s * e * R(.7, 1)).toFixed(1)}px,${(R(-1, 1) * e).toFixed(1)}px) scale(${(1 + .2 * F * Math.exp(-u * 8)).toFixed(3)})` }; }, 26), { duration: 750 });
  // la caisse tombe, s'écrase et rebondit ; son ombre grandit avec elle
  function choit(d) { const h = 16.5 * G.U; seul('saut', saut, trace((k, s) => { const w = k * .95, z = seg01(w, 0, .35), b = w > .35 ? w - .35 : 0, q = b ? Math.exp(-b * 7) * Math.cos(b * 24) * .24 : 0; return { transform: `translate(${b ? (s * 9 * Math.exp(-b * 12) * G.f).toFixed(1) : 0}px,${(-(1 - z * z) * h).toFixed(1)}px) scale(${(1 + q * .6).toFixed(3)},${(1 - q).toFixed(3)})` }; }, 44), { duration: 950, delay: d * 1000, fill: 'backwards' }); seul('sol', sol, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 500, delay: d * 1000, fill: 'backwards', easing: 'ease-in' }); }
  // au repos, elle saute sur place pour se rappeler au joueur
  let bond = 0; const saute = () => { const f = G.f; seul('saut', saut, [[0, 0, 1, 1], [.16, 0, 1.07, .9], [.42, -46, .97, 1.05], [.66, 0, 1, 1], [.76, 0, 1.06, .92], [.9, -5, .99, 1.02], [1, 0, 1, 1]].map(([o, y, a, b], i) => ({ offset: o, transform: `translateY(${y * f}px) rotate(${i === 2 ? -2.5 : 0}deg) scale(${a},${b})`, easing: i === 1 ? 'cubic-bezier(.2,.7,.5,1)' : i === 2 ? 'cubic-bezier(.5,0,.9,.5)' : 'ease-in-out' })), { duration: 760 }); seul('sol', sol, [{ transform: 'none' }, { transform: 'scale(.82)', offset: .42 }, { transform: 'scale(1.05)', offset: .74 }, { transform: 'none' }], { duration: 760 }); };
  function arme(o, i, n) { const [x, y, s] = POSE(n)[i], g = SK[o.s].g, p = new V.Group(), h = halo(10, 7, RAR[SK[o.s].r].c); let m; if (OWNIMG[g]) { m = new V.Mesh(new V.PlaneGeometry(8, 6), new V.MeshBasicMaterial({ transparent: true, map: new V.TextureLoader().load(OWNIMG[g]), toneMapped: false })); m.userData.free = () => { m.material.map.dispose(); m.material.dispose(); m.geometry.dispose(); }; } else m = mdl(o, n > 1 ? 1 : 2); p.add(m); p.scale.setScalar(.001); h.position.z = -3; SG.add(p); if (n > 1) SG.add(h); armes.push({ o, p, m, h, x, y, s, i });
    // ses images montent sur la carte graphique une par une pendant la charge, pas toutes d'un coup à l'explosion
    m.traverse(e => { for (const t of e.isMesh ? [].concat(e.material) : []) for (const k of ['map', 'roughnessMap', 'metalnessMap', 'normalMap', 'aoMap', 'bumpMap']) if (t[k] && t[k].image && !prep.includes(t[k])) prep.push(t[k]); }); }
  const jeteArme = w => { SG.remove(w.p); SG.remove(w.h); w.h.geometry.dispose(); w.h.material.dispose(); w.m.userData.free && w.m.userData.free(); }, libere = () => { armes.forEach(jeteArme); armes = []; prep = []; gagne = null; };
  function boum() {
    const { r, n, cid } = o9, c = RAR[r].c, k = CASE[cid].k, b = o9.bd, [x, y] = b ? [b.x, b.L.reduce((a, l) => a + l.y, 0) / n] : px9(0, YC), F = [.5, .7, .9, 1, 1.35][r]; if (b) eclot(b); noir.style.opacity = 0; if (!auto) autoT.textContent = ''; SFX.lid(); SFX.big(); buzz(3); live.mood(c); pc.style.opacity = 1; joue(eclair, [{ opacity: 1 }, { opacity: .5 * F, offset: .2 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' }); if (n === 1) motRare(r); joue(lu.firstChild, [{ transform: 'scale(1.9)', opacity: 1 }, { transform: 'scale(1)', opacity: .8 }], { duration: 900, easing: 'ease-out' });
    anneau(x, y, '#ffffff', 620, .7, 46 * F); anneau(x, y, c, 560, .8, 60 * F, .08);
    eclats(x, y, ['#fff', c, hex(c, .5), '#ffd98a'], Math.round(110 * F), { v: 2300, l: 1.1, s: 9 }); eclats(x, y - 30, [c, k, '#fff', hex(c, -.3)], Math.round(56 * F), { v: 1700, l: 2.1, s: 8, papier: 1, g: 620, d: 2.2 }); if (r > 2) eclats(G.W / 2, -20, [c, hex(c, .5), '#fff', k], 70, { v: 300, l: 3, s: 9, papier: 1, g: 420, d: 1.4, large: G.W * 1.1, apres: .5 }); if (r > 3) for (const i of [0, 1, 2]) { anneau(x, y - 80, '#ffe99a', 520, .8, 40, .5 + i * .28); eclats(x + (i - 1) * 130 * G.f, y - 160, ['#ffd84a', '#fff3c4', '#fff'], 46, { v: 1300, l: 1.1, apres: .55 + i * .28 }); }
    eclate([7, 10, 14, 19, 26][r], F);
  }

  // ---------- la bande qui défile ----------
  // Le compositeur la fait glisser d'un seul mouvement ; le son, le repère et la suite lisent sa position réelle. Elle reste fluide quand l'iPhone bride les images.
  const defB = q('.def9'), EZ = [.25, .75, .25, 1], courbe = k => { let a = 0, b = 1; for (let i = 0; i < 14; i++) { const t = (a + b) / 2, u = 1 - t; 3 * u * u * t * EZ[0] + 3 * u * t * t * EZ[2] + t ** 3 < k ? a = t : b = t; } const u = 1 - a; return 3 * u * u * a * EZ[1] + 3 * u * a * a * EZ[3] + a ** 3; };
  const clesDe = id => (CASE[id].w ? CASE[id].items.flat() : CASE[id].items.slice(0, 4).flat()).map(s => s + '|0'); let chaude = '', aPeindre = [], TUC = ''; const TU = new Map();
  const ETOILE = new Path2D('M0-50 14-17 49-15 22 7 31 41 0 22-31 41-22 7-49-15-14-17z');
  // une carte : la couleur de la rareté, l'arme en grand, son nom ; les objets spéciaux restent cachés derrière une étoile
  function tuile(sid, w, h, d) {
    const i = sid || 'or', deja = TU.get(i); if (deja) return deja; const c = document.createElement('canvas'), x = c.getContext('2d'), or = !sid, k = SK[sid], col = RAR[or ? 4 : k.r].c, z = h / 200, petit = h < 128; c.width = Math.round(w * d); c.height = Math.round(h * d); x.scale(d, d);
    x.beginPath(); x.rect(0, 0, w, h); x.clip(); let g = x.createRadialGradient(w / 2, h * .38, 0, w / 2, h * .38, w * .68); g.addColorStop(0, or ? '#d9c27a' : '#b4b9be'); g.addColorStop(1, or ? '#6b5620' : '#4d5257'); x.fillStyle = g; x.fillRect(0, 0, w, h); g = x.createLinearGradient(0, h * .5, 0, h); const bas = hex(col, or || k.r > 3 ? -.42 : -.22); g.addColorStop(0, bas + '00'); g.addColorStop(.5, bas); g.addColorStop(1, bas); x.fillStyle = g; x.fillRect(0, 0, w, h); x.textAlign = 'center';
    const ih = h * (petit ? .74 : .68); if (or) { x.save(); x.translate(w / 2, h * (petit ? .4 : .38)); x.scale(z * (petit ? 1.1 : 1.05), z * (petit ? 1.1 : 1.05)); x.shadowColor = 'rgba(70,35,0,.55)'; x.shadowBlur = 16 * d; x.shadowOffsetY = 6 * d; x.fillStyle = '#fffaf0'; x.fill(ETOILE); x.restore(); }
    else { const p = OWNPIC[k.g] || pics.get(sid + '|0'); if (p && p.naturalWidth) { const s = Math.min(w * .96 / p.naturalWidth, ih / p.naturalHeight), a = p.naturalWidth * s, b = p.naturalHeight * s; x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 12 * d; x.shadowOffsetY = 7 * d * z; x.imageSmoothingQuality = 'high'; x.drawImage(p, (w - a) / 2, h * (petit ? .39 : .37) - b / 2, a, b); x.restore(); } }
    const ecrit = (t, s, y, f, a) => { x.font = `${f} ${s}px "Saira Condensed","Arial Narrow",sans-serif`; x.fillStyle = '#fff'; x.globalAlpha = a; x.textAlign = or ? 'center' : 'left'; x.fillText(fitText(x, t, w - 20 * z), or ? w / 2 : 11 * z, y); x.globalAlpha = 1; };
    if (petit) ecrit(or ? 'Spécial rare' : k.n, Math.max(15, 25 * z), h - 9 * z, 700, 1); else if (or) ecrit('Objet spécial rare', 27 * z, h - 23 * z, 700, 1); else { ecrit(GUNS[k.g], 25 * z, h - 37 * z, 700, 1); ecrit(k.n, 24 * z, h - 12 * z, 600, .9); }
    TU.set(i, c); return c;
  }
  // montée pendant que la caisse tremble : des wagons de cinq cartes, peints un par un
  const format = (n, cid) => { const f = G.f, haut = ($('header').offsetHeight || 64) + (auto && n > 1 ? 46 : 12), bas = G.H - (G.cote ? 14 : 30 * f), h = Math.round(n === 1 ? Math.min(186 * f, (bas - haut) * .62) : Math.min((n === 2 ? 186 : 172) * f, (bas - haut) / n - 12 * f)), w = Math.round(h * (h < 128 ? 1.32 : 1.16)), W = w + Math.round(4 * f), N = n === 1 ? 42 : 36, M = 5, cx = px9(0, 0)[0], d = Math.min(devicePixelRatio || 1, LEGER ? 1.2 : ECO || n > 2 ? 1.5 : 2), cle = [cid, w, h, d].join(); if (cle !== TUC) { TU.forEach(vide); TU.clear(); TUC = cle; } return { haut, bas, h, w, W, N, M, cx, d }; };
  function bande(o) {
    const { n, cid, got, v } = o, c = CASE[cid], f = G.f, { haut, bas, h, w, W, N, M, cx, d } = format(n, cid), el = document.createElement('div'), b = { el, x: cx, W, w, h, L: [], file: [], pret: 0, vr: 1, ct: -1, fige: 0 };
    const y0 = n === 1 ? px9(0, G.cote ? .9 : 2.1)[1] : (haut + bas) / 2 - (n - 1) / 2 * (h + 12 * f); o.bd = b;
    got.forEach((g, j) => {
      const y = y0 + j * (h + 12 * f), vrai = SK[g.s].r === 4 && !c.w ? '' : g.s, ids = [...Array(N + Math.max(6, Math.ceil((G.W - cx) / W) + 2))].map((_, i) => { if (i === N) return vrai; const r = rollRar(c.w); return r === 4 && !c.w ? '' : pickOf(c.items[r]); }), fin = N * W + R(-.4, .4) * w, l = { y, D: ((n === 1 ? 5.8 : 4.8) + j * .5) / v, de: 4 * W, fin, ecart: N * W - fin, last: 4, stop: 0 };
      const e = document.createElement('div'), t = document.createElement('div'); e.className = 'rg9'; t.className = 'tr9'; e.style.cssText = `left:${cx}px;top:${y - h / 2}px;height:${h}px`; e.append(t); e.insertAdjacentHTML('beforeend', `<i class="om9" style="left:${-cx}px;width:${G.W}px"></i><i class="mq9"></i>`); el.append(e); Object.assign(l, { el: e, tr: t, om: t.nextSibling, mq: e.lastChild, r: SK[g.s].r });
      for (let k = 0; k < ids.length; k += M) b.file.push(() => { const s = ids.slice(k, k + M), q = toile(Math.round((s.length * W) * d), Math.round(h * d)), x = q.getContext('2d'); q.style.cssText = `left:${k * W - w / 2}px;width:${s.length * W}px;height:${h}px`; x.fillStyle = '#0b0d10'; x.fillRect(0, 0, q.width, q.height); s.forEach((id, i) => x.drawImage(tuile(id, w, h, d), Math.round(i * W * d), 0)); t.append(q); });
      b.file.push(() => { const m = tuile(vrai, w, h, d), q = toile(m.width, m.height); q.className = 'gg9'; q.getContext('2d').drawImage(m, 0, 0); q.style.cssText = `left:${-w / 2}px;width:${w}px;height:${h}px`; e.append(q); l.g = q; }); b.L.push(l);
    });
    b.m = b.L[n - 1]; defB.append(el); const ok = () => b.pret = 1; ready(clesDe(cid)).then(ok, ok); setTimeout(ok, 1500);
  }
  function lance() {
    const o = o9, b = o.bd; while (b.file.length) b.file.shift()(); b.el.className = 'va'; SFX.lid(); buzz(2); if (!auto && S.st.open - o.n < 6 && o.n === 1) autoT.textContent = 'Touche pour accélérer';
    b.L.forEach((l, j) => { l.an = joue(l.tr, [{ transform: `translateX(${-l.de}px)` }, { transform: `translateX(${-l.fin}px)` }], { duration: l.D * 1000, easing: `cubic-bezier(${EZ})`, fill: 'both' }); l.tr.style.transform = `translateX(${-l.fin}px)`; joue(l.el, [{ transform: 'scale(1.25,.03)', opacity: 0 }, { transform: 'scale(1,1)', opacity: 1 }], { duration: 300, delay: j * 45, easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'backwards' }); if (armes[j]) armes[j].y0 = (G.H / 2 - l.y) / G.U; });
    for (const l of b.L) anneau(b.x, l.y, CASE[o.cid].k, 420 / Math.sqrt(o.n), .5, 30); eclats(b.x, b.L.reduce((a, l) => a + l.y, 0) / o.n, ['#fff', CASE[o.cid].k], 40, { v: 1500, l: .6 });
  }
  // l'horloge de l'ouverture suit la bande ; si la bande n'avance plus, elle continue sans elle
  function suit(o, dt) {
    const b = o.bd, ct = b.m.an && b.m.an.currentTime; let a = o.a + dt * b.vr; if (ct != null) { if (ct !== b.ct) { b.ct = ct; b.fige = 0; a = Math.max(o.a, o.C + ct / 1000); } else if ((b.fige += dt) < .5) a = o.a; } o.a = Math.min(a, o.T1); let bruit = -1;
    for (const l of b.L) { if (l.stop) continue; const k = cl((o.a - o.C) / l.D), i = Math.floor((l.de + (l.fin - l.de) * courbe(k)) / b.W + .5); if (i !== l.last) { l.last = i; bruit = Math.max(bruit, k); } }
    if (bruit >= 0) { SFX.tick(bruit); if (bruit > .5) buzz(); }
  }
  // arrêt : la carte gagnée se recentre et sort du rang
  function arret(j) {
    const o = o9, b = o.bd, l = b.L[j], c = RAR[l.r].c, z = o.n > 1 ? 1.045 : 1.13; l.stop = 1; b.vu = 1; o.niv = Math.max(o.niv, l.r); SFX.stop(); buzz(2); if (l.r > 1) SFX.hint(l.r); if (l.g) { l.g.style.visibility = 'visible'; l.g.style.transform = `scale(${z})`; joue(l.g, [{ transform: `translateX(${l.ecart}px)` }, { transform: `scale(${z * 1.06})`, offset: .6 }, { transform: `scale(${z})` }], { duration: 280, delay: 220, fill: 'backwards', easing: 'cubic-bezier(.3,.8,.4,1)' }); }
    joue(l.tr, [{ transform: `translateX(${-l.fin}px)` }, { transform: `translateX(${-l.fin - l.ecart}px)` }], { duration: 200, delay: 220, easing: 'ease-out', fill: 'forwards' }); l.tr.style.opacity = .3; l.mq.style.opacity = l.om.style.opacity = 0; anneau(b.x, l.y, c, 340 / Math.sqrt(o.n), .55, 30); eclats(b.x, l.y, [c, '#fff'], o.n > 1 ? 16 : 34, { v: 1100, l: .6 });
    if (b.L.every(l => l.stop)) { autoT.textContent = auto ? autoT.textContent : ''; if (o.r > 2) for (const l of b.L) if (l.r > 2 && l.g) joue(l.g, trace((k, s) => ({ transform: `translate(${(s * 5 * k * k * G.f).toFixed(1)}px,${(R(-1, 1) * 4 * k * k * G.f).toFixed(1)}px) scale(${(z + .14 * k).toFixed(3)})` }), 26), { duration: (o.T0 - o.T1 - .46) * 1000, delay: 460, fill: 'forwards' }); }
  }
  const ferme = b => { if (!b || b.fini) return; b.fini = 1; b.file.length = 0; b.el.querySelectorAll('canvas').forEach(rends); b.el.remove(); }; function eclot(b) { for (const l of b.L) { l.tr.style.transitionDelay = '0s'; l.tr.style.opacity = 0; if (l.g) joue(l.g, [{ transform: 'scale(1.2)', opacity: 1 }, { transform: 'scale(2.1)', opacity: 0 }], { duration: 240, easing: 'ease-out', fill: 'forwards' }); } setTimeout(ferme, 260, b); }
  const decoupe = o => { const l = name(o).split(/\s\| /); return l[1] ? l : [l[0], l[0]]; };
  const lettres = t => { let i = 0; return t.split(' ').map(w => `<span>${[...w].map(l => `<b style="--i:${i++}">${esc(l)}</b>`).join('')}</span>`).join(' '); };
  const compte = (e, v, d = 700) => { let n = 0; return anim(d, k => { if (!e.isConnected) return false; e.textContent = usd(v * out(k)); if (on && k * 9 > n) { n++; SFX.monte && SFX.monte(k); } }).then(() => { if (e.isConnected) { e.textContent = usd(v); e.classList.add('pop9'); } }); };
  // 3D en panne : la vignette de l'objet prend la place du modèle
  const mort = () => { try { return rates > 2 || live.r.getContext().isContextLost(); } catch (e) { return true; } };
  function textes() {
    const { got, n } = o9; if (mort()) { cv9.style.visibility = 'hidden'; const P = POSE(n); img9.innerHTML = got.map((o, i) => { const [x, y, z] = P[i], [u, w] = px9(x, y); return `<div style="left:${u}px;top:${w}px;width:${n > 1 ? 480 * z * G.f : 380 * G.f}px">${th(o.s + '|' + wearOf(o.f))}</div>`; }).join(''); hyd(img9); } if (n === 1) { const o = got[0], k = SK[o.s], [arm, peau] = decoupe(o), c = RAR[k.r].c, nv = NEW.has(o.i); gn.style.setProperty('--c', hex(c, .62)); gn.innerHTML = `<p>${esc(arm)} · ${WEAR[wearOf(o.f)].n}</p><h2>${lettres(peau || arm)}</h2><strong>&nbsp;</strong>${o9.rec ? '<em>Ta plus belle pièce !</em>' : nv ? `<em>Nouveau ! Collection : ${seenN(k.c)} sur ${CASE[k.c].items.flat().length}</em>` : ''}`; const l = (peau || arm).length; $('h2', gn).style.fontSize = (l > 26 ? 42 : l > 17 ? 50 : 58) * G.f + 'px'; const L = perles[0].parentNode; gn.style.marginTop = ''; gn.style.marginTop = Math.min(0, L.parentNode.offsetTop + L.offsetTop - 10 - gn.offsetTop - gn.offsetHeight) + 'px'; compte($('strong', gn), price(o)); }
    else { const P = POSE(n); lots.innerHTML = got.map((o, i) => { const [x, y, , bas] = P[i], [u, w] = px9(x, y - bas), k = SK[o.s]; return `<div style="left:${u}px;top:${w}px;width:${(n > 3 ? 205 : 380) * G.f}px;--c:${hex(RAR[k.r].c, .7)};--i:${i}"><small>${esc(decoupe(o)[1])}</small><b>${usd(price(o))}</b></div>`; }).join(''); gn.innerHTML = '<strong class="tot9"></strong>'; compte($('strong', gn), got.reduce((a, o) => a + price(o), 0)); }
  }
  function fini() {
    garde9(0); busy = false; etat('win'); const { cid, got, n, r } = o9, l = got.filter(o => S.inv.includes(o) && !prot(o)); majRe(); vend.textContent = l.length ? `${n > 1 ? 'Tout vendre' : 'Vendre'} ${usd(l.reduce((a, o) => a + price(o), 0))}` : got.some(isEq) ? 'Équipée' : 'Protégé'; vend.disabled = !l.length; gagne = gagne || { y: 0, v: 0 }; dixPoints(perles); serieT = now();
    if (!auto && !o9.compte && serie > 2) { o9.compte = 1; const b = serie % 5 ? 0 : 10 * Math.min(serie, 50); if (b) { xp(b); save(); head(); } autoT.innerHTML = `<b class="pop9">Série ×${serie}${b ? `, +${b} XP` : ''}</b>`; if (b) SFX.up(); } if (auto) suite(got, cid, r);
  }
  function suite(got, cid, r) { // ouverture automatique
    auto.n -= got.length; const why = r >= auto.stop ? `Arrêt : objet ${RAR[r].n} !` : auto.n <= 0 ? 'Série terminée' : S.coins < lack(cid, 1) ? 'Plus assez d’argent' : S.inv.length >= CAP ? 'Inventaire plein' : ''; if (why) { auto = null; autoT.textContent = ''; return toast(why); }
    const me = auto; autoT.textContent = `Auto, encore ${auto.n}. Touche pour arrêter.`; B9.seul = 0; setTimeout(() => { if (auto !== me || mode !== 'win' || !on) return; const l = S.sellb ? got.filter(o => S.inv.includes(o) && SK[o.s].r === 0 && !NEW.has(o.i) && !prot(o)) : []; if (l.length) { sell(l.map(o => o.i)); save(); head(); } encore(Math.min(auto.k || 1, auto.n)); }, 600 + 160 * got.length);
  }
  function range() { if (o9) ferme(o9.bd); gn.innerHTML = lots.innerHTML = img9.innerHTML = ''; if (!auto) autoT.textContent = ''; rare.style.opacity = 0; arrete('rare'); cv9.style.visibility = ''; pc.style.opacity = 0; noir.style.opacity = 0; live.mood(null); stopKit(); }
  // l'arme qui part devient une image : elle s'envole au compositeur pendant que la caisse suivante tombe déjà
  function partir(sens) { try { fantomes(sens); } catch (e) { souci(e); } libere(); }
  function fantomes(sens) {
    const l = armes.filter(w => w.p.visible && w.p.scale.x > .05); if (!l.length || !prise || mort()) return; const u = G.U, D9 = cv9.width / G.W, e9 = Math.min(1, 1.6 / D9);
    for (const k of KS.values()) k.m.visible = false; H2.visible = false; for (const w of armes) w.h.visible = false; live.draw();
    for (const w of l) {
      const [x, y] = px9(w.p.position.x, w.p.position.y), L9 = Math.min(G.W, Math.abs(w.x) > .5 ? 4.1 * u : 11 * w.s * u), H9 = Math.min(G.H, 7.4 * w.s * u), x0 = x - L9 / 2, y0 = y - H9 / 2, c = document.createElement('canvas'); c.width = Math.ceil(L9 * D9 * e9); c.height = Math.ceil(H9 * D9 * e9); c.getContext('2d').drawImage(cv9, x0 * D9, y0 * D9, L9 * D9, H9 * D9, 0, 0, c.width, c.height); c.style.cssText = `left:${x0}px;top:${y0}px;width:${L9}px;height:${H9}px`; vol.append(c);
      const f = G.f, d = sens > 0 ? 340 : 210, a = joue(c, sens > 0 ? trace(k => { const e = k * k; return { transform: `translate(${((G.W / 2 - x) * e).toFixed(1)}px,${((G.H - 34 - y) * e - Math.sin(k * 3.14) * 76 * f).toFixed(1)}px) rotate(${(k * 34).toFixed(1)}deg) scale(${mix(1, .07, e).toFixed(3)})`, opacity: k < 1 ? 1 : 0 }; }, 18) : trace((k, s) => ({ transform: `translateX(${(s * 11 * k * f).toFixed(1)}px) scale(${(1 + k * .24).toFixed(3)})`, opacity: k < .55 ? 1 : (1 - k) / .45 }), 9), { duration: d, fill: 'forwards' }); setTimeout(vide, a ? d + 30 : 0, c);
    }
  }
  function encore(a) { if (mode !== 'win' || busy) return; if (plein()) return vider(); const t = cible(o9.cid, a ? a : o9.free ? count : o9.n); partir(1); range(); if (t.id !== cur) { cur = t.id; setBg(cur); P9 = but9 = rang(cur); V9 = 0; } if (t.id !== o9.cid && !a) { SFX.flick(); return tombe(); } tombe(() => openCase(t.id, t.n)); }
  function tombe(f, d = .1) { etat(f ? 'relance' : 'home'); arrete('secoue'); arrete('coup'); chute = { t: -d, t0: now() + d, f, bruit: 0 }; choit(d); bond = now() + 7; busy = !!f; sync(); }

  Object.assign(ACT, {
    open: ouvrir, openre() { auto = null; encore(); }, nbplus() { const m = cible(cur, count).n, n = m % 5 + 1; if (possible(cur, n) === n) return ACT.count(n); if (m > 1) return ACT.count(1); SFX.no(); toast(S.inv.length + n > CAP ? 'Inventaire presque plein' : `Il te manque ${usd(lack(cur, n) - S.coins)} pour en ouvrir ${n}`); }, count(v) { if (busy) return; count = S.nb = +v; save(); buyAgain(); if (on) { nbB.classList.remove('pop9'); void nbB.offsetWidth; nbB.classList.add('pop9'); sync(); } },
    recolte() { close(sheet); if (prop && prop === cur) conseille(); },
    autogo() { const t = cible(cur, Math.min(count, autoSet.n)); if (plein() || t.id !== cur) { SFX.no(); return toast(plein() ? 'Inventaire plein : vends quelques objets' : `Il te manque ${usd(lack(cur, 1) - S.coins)}`); } close(sheet); if (mode !== 'home') return; auto = { ...autoSet, k: count }; file9 = () => openCase(cur, t.n); },
    absence(v, e, b) { // la durée payée en ton absence : un écran, un bouton
      if (B9.attend === 1e9) B9.attend = 0; const n = absN(), fin = n >= ABS_P.length, prix = absPrix(), m = prix - S.coins;
      show(sheet, `<div class="abs9 pal9" data-re="absence" style="--f:${G.f};background:${fond('#2566a8')}"><i class="ry9" style="background:${rayons('#9fd0ff')}"></i>${X('sheet')}<img src="${render('case|' + cur)}" alt=""><p>Ton absence est payée</p><h1${b === 1 ? ' class="saute9"' : ''}>${absDuree()}</h1><div class="crans9" role="img" aria-label="Palier ${n + 1} sur ${ABS_T.length}">${ABS_T.map((_, i) => `<i${i <= n ? ' class="ok"' : ''}></i>`).join('')}</div><p>${usd(absMax() * absGain())} au maximum</p>${fin ? '<p class="fin9">Durée maximale atteinte</p>' : `<button class="go9${m > 0 ? ' manque' : ''}" data-a="allonge">${m > 0 ? `<b>Il te manque ${usd(m)}</b>` : `<b>Passer à ${absDuree(ABS_T[n + 1])}</b><span>${usd(prix)}</span>`}</button>`}</div>`, '#1c4f84');
    },
    allonge() { const p = absPrix(); if (!(S.coins >= p)) { SFX.no(); buzz(1); return toast(`Il te manque ${usd(p - S.coins)}`); } S.coins -= p; S.cap = absN() + 1; save(); SFX.up(); buzz(2); head(); ACT.absence('', null, 1); },
    garder() { if (mode !== 'win') return; auto = null; partir(1); range(); tombe(); setTimeout(() => $('#nav [data-v=inv] svg')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.7) rotate(-8deg)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.2,1.5,.4,1)' }), 330); },
    sellgain() { if (mode !== 'win' || busy) return; auto = null; const l = o9.got.filter(o => S.inv.includes(o) && !prot(o)); if (!l.length) return refus(); B9.seul = 1; const t = sell(l.map(o => o.i)); save(); SFX.sell(); setTimeout(SFX.coin, 420); setTimeout(SFX.coin, 640); buzz(2); B9.attend = now() + .72; head(); B9.seul = 0; const n = Math.round(cl(10 + Math.log2(1 + t / 20) * 4, 14, 52)); for (const w of armes) { const [x, y] = px9(w.x, w.y); pieces9(x, y, Math.ceil(n / armes.length), .75, .16); eclats(x, y, ['#ffce45', '#ffe99a', '#fff'], Math.ceil(60 / armes.length), { v: 1300, l: .7, s: 6, apres: .16 }); anneau(x, y, '#ffce45', 330 / Math.sqrt(armes.length), .5, 30, .16); } partir(-1); range(); tombe(null, .42); },
    glisse(v) { const i = cl(Math.round(but9) + +v, 0, RAYON.length - 1); if (mode === 'home') return aller(RAYON[i].id); if (mode !== 'win' || busy) return; auto = null; partir(1); range(); P9 = but9 = i; V9 = 0; cur = RAYON[i].id; setBg(cur); SFX.flick(); buzz(1); tombe(); }, cadeau() { if (mode !== 'home' || !don || busy) return; const f = don[1], [x, y] = [G.W / 2, bul.getBoundingClientRect().top + 20]; eclats(x, y, ['#fff', CASE[cur].k, '#ffce45'], 40, { v: 1000, l: .8 }); anneau(x, y, CASE[cur].k, 240, .5, 22); bul.hidden = true; f(); sync(); },
    case(v) { if (busy) return; sheet.hidden || (sheet.hidden = true, sheet.innerHTML = '', L.el && !L.el.isConnected && mount9(null)); const ici = tab === 'case'; tab = 'case'; aller(v); ici && on ? prendre() : draw(); },
    fiche() {
      const c = CASE[cur], promo = inPromo(cur) && promoLeft(); show(sheet, `<div data-re="fiche" class="fiche9">${X('sheet')}<div class="tete9"><img src="${render('case|' + cur)}" alt=""><div><h1 class="ttl">${nomDe(c)}</h1><p>${c.items.flat().length} objets, dont ${c.items[4].length} spéciaux rares</p><p>${!c.price ? 'Gratuite' : promo ? `${usd(boxPrice(cur))} au lieu de ${usd(c.price)}, encore ${promo} fois` : usd(c.price) + ' la caisse'}</p></div></div>
<div class="duo gap"><button class="btn tall" data-a="toutes">Toutes les caisses</button><button class="btn tall" data-a="auto">Ouverture auto</button></div>${c.w ? '' : collBox(cur) + gauge()}<div class="pan"><h3>Chances de tirage</h3>${odds(c.w || RAR.map(r => r.p))}<p class="mut gap">${c.w ? '' : 'En plus : la jauge de chance, et '}10 % de chances d'avoir une arme ${ST}${c.id === 'gants' ? ' (jamais sur les gants)' : ''}.</p></div><div class="gap"><h3>Contenu</h3><div class="grid">${c.items.flat().map(s => plain(s, S.seen[s] ? 'Déjà obtenu' : '')).join('')}</div></div></div>`, piece(c)); },
    toutes() { const top = (payables()[0] || {}).id; show(sheet, `<div data-re="toutes" class="fiche9">${X('sheet')}<h1 class="ttl">Toutes les caisses</h1><div class="rayon9 gap">${RAYON.map((c, i) => { const b = S.box[c.id] || 0; return `<button data-a="case" data-v="${c.id}" style="--p:${hex(piece(c), -.25)};--k:${c.k};--i:${Math.min(i, 14)}">${th('case|' + c.id)}<b>${nomDe(c)}</b><small>${!c.price ? 'gratuite' : b ? `${b} offerte${b > 1 ? 's' : ''}` : usd(boxPrice(c.id))}</small>${possible(c.id, 1) || plein() ? c.id === top ? '<em class="top9">La plus chère que tu peux payer</em>' : '' : `<em>Il manque ${usd(lack(c.id, 1) - S.coins)}</em>`}</button>`; }).join('')}</div></div>`, piece(CASE[cur])); },
    ouv(v) { S.ouv = +v; S.roue = 0; save(); profile(); sync(); },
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
    if (cale && mode === 'home' && !chute) { cale9 += dt; if (cale9 > .5) for (const d of [1, -1]) { const c = RAYON[calé + d]; if (c && !KS.get(c.id)) { caisse(c.id); cale9 = .2; break; } } if (cale9 > .5 && chaude !== ci.id + count && choix() === 2) { const id = ci.id, k = chaude = id + count; aPeindre = []; ready(clesDe(id)).then(() => { if (chaude === k) { const l = CASE[id].items; aPeindre = [...(CASE[id].w ? l.flat() : l.slice(0, 4).flat()), ...(CASE[id].w ? [] : [''])]; } }).catch(souci); }
      if (aPeindre.length && cale9 > .56 && choix() === 2 && !S.fast) { cale9 = .5; const z = format(cible(cur, count).n, cur), s = aPeindre.shift(); tuile(s, z.w, z.h, z.d); } } else cale9 = 0;

    // avancée de l'ouverture
    const o = o9, ouv = mode === 'open' || mode === 'win'; let ch = 0, a = 0, C = 1, T0 = 1, u = -1;
    if (ouv) { const b = o.bd; if (b && o.a >= o.C && o.a < o.T1) suit(o, dt); else { o.a += dt * (o.a < o.C ? o.v : o.v > 1.6 ? 1.5 : 1); if (b && o.a >= o.C && !b.el.className) o.a = b.pret ? o.C : o.C - .001; } if (b && b.pret && b.file.length) b.file.shift()(); while (o.ev.length && o.ev[0][0] <= o.a) o.ev.shift()[1](); a = o.a; C = o.C; T0 = o.T0; ch = seg01(a, .25, C); u = a - T0; o.coup *= Math.exp(-dt * 11); if (a < C && EN.secoue && Math.abs(EN.secoue.currentTime - a * 1000) > 140) cale_(EN.secoue, a * 1000); }
    if (chute) { chute.t = now() - chute.t0; if (chute.t > .33 && !chute.bruit) { chute.bruit = 1; const [x] = px9(0, 0), y = px9(0, YC - 4.1)[1]; eclats(x, y, ['#cfc7b8', '#8f897d'], 26, { v: 900, l: .5, s: 9, dir: -1.57, fan: 3, g: 400 }); SFX.stop(); buzz(2); } if (chute.f && chute.t > .44) { const f = chute.f; chute = null; busy = false; etat('home'); f(); if (mode !== 'open') tombe0(); } else if (chute && chute.t > 1) chute = null; }
    nom(mode === 'home' && !(chute && chute.f), chute ? Math.max(0, .28 - chute.t) : 0);
    if (prep.length) { const x = prep.shift(); try { live.r.initTexture(x); } catch (e) { } }

    // caisses
    const roule = ouv && o.bd && a >= C, charge = ouv && a < C, tenue = ouv && a >= o.T1 && a < T0 && (!o.bd || o.r > 2); for (const [id, k] of KS) {
      const d = rang(id) - P9, vis = Math.abs(d) < .98 && (!ouv || id === o.cid) && (!ouv || u < 1.05); k.m.visible = vis; if (!vis) continue; const n = ouv ? o.n : nbV, L9 = ranger(n); combien(k, n); k.m.position.set(d * W, 0, 0);
      k.u.glow.opacity = !ouv ? 0 : u < 0 ? ch * .9 : 1; k.u.beam.opacity = ouv && u > 0 ? .7 : 0; if (ouv) { const c = o.bd && !o.bd.vu ? ci.k : RAR[u > 0 ? o.r : o.niv].c; if (roule && u < 0) k.u.beam.opacity = .55; k.u.beam.color.set(hex(c, .35)); k.u.glow.color.set(hex(c, .5)); }
      k.subs.forEach((s, i) => {
        const [bx, by, bs] = L9[Math.min(i, n - 1)], e = 1 - Math.exp(-dt * 13), vu = i < n; s.x += (bx - s.x) * (s.s < .01 ? 1 : e); s.y += (by - s.y) * (s.s < .01 ? 1 : e); s.s += ((vu ? bs : 0) - s.s) * e; s.P.visible = s.s > .012; if (!s.P.visible) return;
        const ph = i * 1.7, tb = t + ph; let x = s.x, y = YC + s.y, rx = .34, ry_ = -.42 + d * 1.75 + Math.sin(tb * 1.1) * .06, rz = 0, sx = s.s, sy = s.s, lid = 0;
        if (ouv) {
          const pr = a < .3 ? Math.sin(cl(a / .26) * 3.14) * .13 : 0; sy *= 1 - pr; sx *= 1 + pr * .5; const co = o.coup;
          if (charge) { if (n > 1) { const am = ch ** 1.7; x += Math.sin(tb * 71) * .1 * am * bs; rz = Math.sin(tb * 63) * .05 * am; } const pu = Math.sin(ch * ch * 30) * .05 * ch ** 1.7 + co * .02; sx *= 1 + pu; sy *= 1 - pu; ry_ = mix(ry_, -.05, doux(ch)); lid = ch > .55 ? Math.abs(Math.sin(tb * 40)) * .1 * seg01(ch, .55, 1) : 0; if (ch > .9 && T0 === C) { const z = seg01(ch, .9, 1); sy *= 1 - .24 * z; sx *= 1 + .1 * z; } }
          if (roule) { const w = a - C, q = doux(cl(w / .5)); ry_ = -.05 + Math.sin(tb * 1.1) * .05; lid = 2.1 * spring(w, 4, 7); if (n > 1) { y -= Math.max(0, w - .06) ** 2 * 60; if (w > 1) s.P.visible = false; } else { y -= (G.cote ? 2.3 : 3.5) * q; sx *= 1 - .2 * q; sy *= 1 - .2 * q; } }
          if (tenue && !roule) { const fr = seg01(seg01(a, C, T0), .72, 1); ry_ = -.05; sx *= 1 + fr * .1; sy *= 1 - fr * .24; lid = .03 * (1 + Math.sin(tb * 7)); }
          s.latch.forEach((l, j) => l.rotation.x = -1.9 * back(seg01(a, .25 + (C - .25) * [.36, .59][j], .25 + (C - .25) * [.36, .59][j] + .14)));
          if (u >= 0) { const w = Math.max(0, u - i * .05); sx *= 1.1; sy *= 1.1; if (!roule) lid = 2.1 * spring(w, 5, 8); y += -1.1 * bs * Math.sin(cl(w * 6, 0, 3.14)) - Math.max(0, w - .18) ** 2 * 34; ry_ = -.05 + w * .6; rz = w * .5 * (i % 2 ? -1 : 1); rx = .34 + w * .5; }
        } else s.latch.forEach(l => l.rotation.x = 0);
        s.P.position.set(x, y, 0); s.P.rotation.set(rx, ry_, rz); s.P.scale.set(sx, sy, sx); s.lid.rotation.x = -lid;
      });
    }
    for (const c of [RAYON[lo], fr > 0 && RAYON[hi]]) if (c) caisse(c.id);
    // nom géant : il suit le doigt, ses entrées et sorties sont confiées au compositeur
    if (P9 !== motP || !mots.firstChild) { motP = P9; for (const e of [...mots.children]) if (Math.abs(+e.dataset.i - P9) >= .99) e.remove(); for (const i of fr > 0 ? [lo, hi] : [lo]) { const d = i - P9; mot(i).style.transform = `translateX(calc(-50% + ${(G.dx + d * G.W * 1.35).toFixed(1)}px))`; } const k = 1 - Math.abs(P9 - calé) * 1.9; sol.style.opacity = cl(k); }
    // lumières et rayons
    const cc = ouv && !(o.bd && !o.bd.vu) && (u > 0 || a > .3) ? RAR[u > 0 ? o.r : o.niv].c : ci.k; teinte(cc); ambiance(tenue ? 't' : ouv ? u > 0 ? 'w' : 'o' : chute ? 'c' : 'h');
    if (H2.visible = charge && ch > .05) { H2.material.color.copy(T1.set(cc)); H2.position.y = YC + .5; H2.material.opacity = ch ** 2 * .85 * (o.n > 1 ? .4 : 1); H2.scale.set(1.1, .5 + ch, 1); }
    live.key.position.x = ouv && u > .3 ? -8 + Math.sin((u - .3) * 1.5) * 10 : -8; // un reflet balaie l'arme
    // gain
    const n = armes.length; for (const w of armes) { const z = u - w.i * .07; w.p.visible = u < 0 ? !prep.length && (w.vu = (w.vu || 0) + 1) < 4 : z > 0; if (z <= 0) { w.p.scale.setScalar(.001); w.h.material.opacity = 0; continue; } const up = out(cl(z / .5)), s = w.s * mix(.15, 1, spring(z, 3.4, 5.5)), tour = (1 - out(cl(z / .95))) * 9.4; w.p.position.set(w.x * out(cl(z / .4)), mix(w.y0 === undefined ? YC : w.y0, w.y, spring(z, 2.6, 5)) + Math.sin(z * 2.2 + w.i) * .1, 4 * Math.sin(up * 3.14)); w.p.rotation.set(Math.sin(z * 1.7) * .05, tour - .16 + Math.sin(z * 1.3 + w.i) * .16 + (gagne ? gagne.y : 0), (n > 1 ? .04 : .1) + (1 - up) * .8); w.p.scale.setScalar(s); w.h.position.set(w.x, w.y, -3); w.h.scale.setScalar(w.s * 1.25); w.h.material.opacity = seg01(z, .1, .5) * .42; }
    if (gagne && !tire) { gagne.v *= Math.exp(-dt * 3); gagne.y += gagne.v * dt; gagne.y -= gagne.y * (1 - Math.exp(-dt * 1.2)) * (Math.abs(gagne.v) < .3 ? 1 : 0); }
  }
  let cale9 = 0, motP = -9; const tombe0 = () => { etat('home'); sync(); };
  let av = 0, garde = 0, sec = 0, lourd = 0, rates = 0, cad = 0, sonde = null, sondeT = 0, bien = 0, baisse = 0, veut = 0; const essai = (f, a, b) => { try { f(a, b); } catch (e) { souci(e); } };
  const dessine = () => { try { live.draw(); rates = 0; } catch (e) { rates++; souci(e); } };
  function image(ms) {
    requestAnimationFrame(image); const brut = Math.max(0, (ms - av) / 1000); av = ms; if (cachee()) return; images++; lourd = brut > .12 ? lourd + 1 : 0; const dt = Math.min(brut, mode === 'home' ? .05 : lourd > 2 ? .6 : .12), t = now(); essai(tickBourse, t, dt); essai(dessineFx, t); essai(crier, t); essai(accueil);
    if (!on || !sheet.hidden || !over.hidden || v3) return; if (!prise) essai(prendre);
    if (t - sec > 1) { sec = t; if (mode === 'win' && o9 && !busy) essai(majRe); if (mode === 'home') essai(() => { bulle(); if (!attente(CASE[cur]) && go._t !== texteGo(cur, count, 'Ouvrir')) sync(); if ($('.pt9') && inPromo(cur) && !promoLeft()) sync(); }); }
    const oisif = t - doigt.t, calme = mode === 'home' && !chute && !tire && !file9 && V9 === 0 && P9 === but9; if (sc.dataset.dort !== String(+(calme && oisif > 120))) sc.dataset.dort = +(calme && oisif > 120);
    if (calme && oisif > .8) {
      if (oisif > 120) return; // pause après deux minutes
      // quelques images sans rien dessiner : leur rythme dit si l'iPhone bride le jeu (économie d'énergie) ou si c'est le dessin qui est lent
      if (t > sondeT) { sonde = sonde || []; sonde.push(brut); if (sonde.length < 8) return; const m = sonde.slice(3).sort((a, b) => a - b); cad = m[2]; window.CADENCE = cad * 1000; sonde = null; sondeT = t + 20; const e = m[0] > .027; if (e !== ECO) { ECO = e; if (e) live.lighten(); } if (veut) { G.q = veut; veut = 0; if (G.q < 1.7) live.lighten(); mesure(); } }
      if (t > bond && oisif > 3) { bond = t + R(5, 8); saute(); }
      garde += dt; if (garde < (oisif > 12 ? .066 : .033) - .005) return; const d = garde; garde = 0; essai(pose, d); return dessine();
    } sonde = null; garde = 0;
    // netteté : baissée seulement si le dessin est vraiment lent, remontée quand tout est fluide ; changée au repos, jamais en plein mouvement
    if (brut < 1) { lent.s += brut; if (++lent.n === 45 || lent.s > 2) { const m = lent.s / lent.n, l = Math.max(.0235, cad * 1.35), dp = LEGER ? 1.4 : devicePixelRatio || 1; lent.n = lent.s = 0; if (m > .05 && G.q > .8 && cad) { baisse = 1; bien = 0; G.q = Math.max(.8, G.q - .6); if (G.q < 1.7) live.lighten(); mesure(); } else if (cad && m > l && G.q > 1.3) { baisse = 1; bien = 0; veut = Math.max(1.3, G.q - .35); } else if (cad && m < cad * 1.08 && !baisse && !ECO && ++bien > 5 && G.q < Math.min(dp, 2.5)) { bien = 0; veut = Math.min(dp, 2.5); } } }
    try { pose(dt); } catch (e) { souci(e); secours(); } dessine();
  } requestAnimationFrame(image);
  // l'animation s'est arrêtée en route : l'objet est déjà gagné, on montre le résultat et on rend la main
  function secours() { chute = null; arrete('saut'); arrete('secoue'); tire = null; if (o9) ferme(o9.bd); if (mode === 'open' && o9) { o9.ev = []; o9.a = o9.T0 + 2; noir.style.opacity = 0; try { if (!armes.length) o9.got.forEach((o, i) => arme(o, i, o9.n)); } catch (e) { souci(e); rates = 9; } try { textes(); } catch (e) { souci(e); } try { fini(); } catch (e) { souci(e); busy = false; etat('home'); sync(); } } else if (mode === 'relance') { busy = false; etat('home'); sync(); } }
  // un gardien hors de la boucle d'images : rien ne reste occupé, ouvert ou caché plus longtemps que prévu
  let coince = 0, perdu = 0; setInterval(() => {
    if (cachee() || !on) return; const t = now(); if (v3 && !v3.el.isConnected) v3 = null; for (const e of [over, sheet]) if (!e.hidden && !e.firstElementChild) e.hidden = true;
    if (busy && mode === 'home' && !chute && !v3 && over.hidden && sheet.hidden) { if (++coince > 4) { coince = 0; busy = false; sync(); } } else coince = 0;
    if (mode === 'open' && t - debut > (o9 && o9.lim || 6) || mode === 'relance' && t - debut > 2) secours();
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
  VIEW.case = () => { main.innerHTML = '<div id="buy" hidden></div>'; if (!on) { on = true; sc.hidden = false; const neuf = !KS.size; P9 = but9 = rang(cur); V9 = 0; mesure(); prendre(); caisse(cur); if (S.scan) setTimeout(offre, 2400); if (neuf) chauffe(); tombe(null, neuf ? .25 : .02); motV = false; mots.style.opacity = 0; } prendre(); if (mode === 'home') { if (!tire && RAYON[Math.round(but9)].id !== cur) aller(cur); sync(); } else if (mode === 'win' && o9) { const l = o9.got.filter(o => S.inv.includes(o)); if (!l.length) { range(); partir(-1); tombe(); } else if (l.length < o9.n || l.some(prot)) fini(); } };
  function quitte() { if (!on) return; on = false; sc.hidden = true; if (cri.className) { cri.className = ''; criFin = now() + .3; } if (mode !== 'home') { range(); libere(); etat('home'); } vol.innerHTML = ''; for (const k of ['saut', 'sol', 'secoue', 'coup', 'mots']) arrete(k); motV = false; chute = null; o9 = null; rendre(); }

  // ---------- trois onglets : le reste est rangé dans « Jeux » ----------
  TABS.splice(0, TABS.length, ['case', 'Caisses', 'case'], ['inv', 'Inventaire', 'bag'], ['game', 'Jeux', 'game']);
  const DEDANS = ['kit', 'ech', 'ars'], dArs = DOT.ars, dKit = DOT.kit, dCad = () => dArs() || homeTodo() || aPrendre().length > 0 || (S.guide || 0) < STEPS.length && !!STEPS[S.guide || 0][1](); DOT.case = () => false; DOT.game = () => dCad() || dKit() || dAmis();
  const inv9 = VIEW.inv; VIEW.inv = () => { inv9(); if (invSeg !== 'mine') return; const n = aEquiper().length, g = n && $(sel ? '.tv9' : '.seg', main); if (g) g.insertAdjacentHTML('afterend', autoBtn(n)); }; // l'équipement se propose tout seul
  const best9 = ACT.best; ACT.best = () => { const g = sel && S.inv.filter(prot); best9(); if (g && sel) { for (const o of g) if (!prot(o)) sel.add(o.i); majVente(); } }; // pendant une vente, l'arme remplacée rejoint le lot
  const ars9 = VIEW.ars; VIEW.ars = () => { ars9(); for (const e of main.querySelectorAll('.passb,.kitbar,[data-a=pack],[data-a=wheel],[data-a=claim]')) (e.dataset.a === 'claim' ? e.closest('.pan') : e).remove(); }; // chaque chose n'est qu'à un seul endroit
  const draw9 = draw; draw = keep => {
    if (tab !== 'case') quitte(); const f = main.dataset.t !== tab + gameSeg; main.dataset.t = tab + gameSeg; draw9(keep); if (DEDANS.includes(tab)) { $('#nav [data-v=game]').setAttribute('aria-current', 'page'); main.insertAdjacentHTML('afterbegin', `<button class="ret9" data-a="tab" data-v="game">${ic('back')}<b>${{ kit: 'Équipe', ech: 'Jeux', ars: 'Cadeaux' }[tab]}</b></button>`); }
    if (f && tab !== 'case') { main.classList.remove('neuf9'); void main.offsetWidth; main.classList.add('neuf9'); setTimeout(() => main.classList.remove('neuf9'), 900); } const e = !sheet.hidden && $('[data-re]', sheet); if (e && ACT[e.dataset.re]) { const y = sheet.scrollTop; ACT[e.dataset.re](e.dataset.rv); sheet.scrollTop = y; }
  };
  const tab9 = ACT.tab; ACT.tab = (v, e, b) => { if (v === 'game' && b && b.closest('nav') && !busy && !bomb && !(mine && !mine.end)) gameSeg = 'menu'; if (v === 'case' && tab === 'case' && mode === 'win') return ACT.garder(); tab9(v); };
  const ligne = (a, v, i, n, s, c, d) => `<button class="li9" data-a="${a}" data-v="${v}" style="--c:${c}">${ic(i)}<span><b>${n}</b><small>${s}</small></span>${d ? '<i class="dot"></i>' : ''}</button>`, page = (n, h) => `<h1 class="ttl gros9">${n}</h1><div class="lis9" style="--n:${h.split('class="li9"').length - 1}">${h}</div>`, tuilesJeux = GAME.menu, aEq = t => { const n = aEquiper().length; return n ? `${n} arme${n > 1 ? 's' : ''} à équiper` : t; };
  gameTop = () => { if (gameSeg === 'menu') return ''; const g = G9.find(x => x[0] === gameSeg); return `<button class="ret9" data-a="gseg" data-v="${g ? 'jouer' : 'menu'}">${ic('back')}<b>${g ? g[1] : 'Jeux'}</b></button>`; };
  Object.assign(GAME, {
    menu: () => page('Jeux', ligne('amis', '', 'amis', 'Amis', motAmis(), '#7a3fb0', dAmis()) + ligne('gseg', 'jouer', 'duel', 'Mini-jeux', '9 façons de miser', '#e0433f') + ligne('gseg', 'cadeaux', 'cadeau', 'Cadeaux', dCad() ? 'À prendre maintenant' : 'Passe, roue, défis, succès', '#b57c0c', dCad()) + ligne('gseg', 'equipe', 'kit', 'Équipe', dKit() ? 'Ton opération est finie' : aEq('Kit, opérations, vitrine'), '#3f86e0', dKit() || aEquiper().length) + ligne('tab', 'ech', 'swap', 'Échanges', 'Troc, marché, contrat', '#43a047')),
    jouer: () => tuilesJeux().replace('<h1 class="ttl">Jeux</h1>', '<h1 class="ttl gros9">Mini-jeux</h1>'),
    cadeaux: () => { const n = passTodo().length, a = aPrendre().length, d = homeTodo() || MISS.some(m => S.st[m[0]] >= goal(m)); return page('Cadeaux', (S.pack ? ligne('pack', '', 'cadeau', 'Colis de niveau', `${S.pack} à ouvrir`, '#6cc25f', 1) : '') + ligne('pass', '', 'star', 'Passe', n ? `${n} cadeau${n > 1 ? 'x' : ''} à prendre` : `Palier ${passAt().t} sur 40`, '#3f86e0', n) + ligne('wheel', '', 'roue', 'Roue du jour', S.wheel === today() ? 'Reviens demain' : 'Un tour gratuit', '#b57c0c', S.wheel !== today()) + ligne('defis', '', 'liste', 'Défis et missions', d ? 'À prendre maintenant' : `${quests().l.filter(x => x.c).length} défis sur 3 aujourd'hui`, '#43a047', d) + ligne('succes', '', 'coupe', 'Succès', a ? `${a} à prendre` : `${Object.keys(S.ach).length} sur ${ACH.length}`, '#c24fd0', a) + ligne('tab', 'ars', 'case', 'Arsenal', 'Terminal, stickers, porte-bonheurs', '#e0433f')); },
    equipe: () => page('Équipe', ligne('tab', 'kit', 'kit', 'Kit et opérations', dKit() ? 'Ton opération est finie' : aEq(`Tu gagnes ${perMin(autoGain())} en jeu`), '#3f86e0', dKit() || aEquiper().length) + ligne('absence', '', 'heure', 'Absence', `Payée ${absDuree()} maximum`, '#e0433f') + ligne('vit', '', 'vitrine', 'Vitrine', 'Tes plus belles pièces', '#b57c0c') + ligne('acc', '', 'canard', 'Accessoires', 'Pour décorer tes armes', '#43a047') + ligne('kits', '', 'note', 'Kits de musiques', S.mkOn ? KITS[S.mkOn][0] + ' est équipé' : 'Ton hymne de victoire', '#c24fd0'))
  });
  const profil9 = profile; profile = () => { profil9(); const a = $('.pan', sheet); a.insertAdjacentHTML('beforebegin', `<div class="tuiles">${[['ranks', 'stats', 'Rangs'], ['pass', 'star', 'Passe'], ['succes', 'coupe', 'Succès'], ['stats', 'liste', 'Stats'], ['journal', 'journal', 'Journal']].map(([k, i, n]) => `<button data-a="${k}">${ic(i)}${n}</button>`).join('')}</div><div class="pan"><h3>Ouverture des caisses</h3>${seg('ouv', String(choix()), [['2', 'Défilement'], ['0', 'Rapide'], ['1', 'Scanner']])}<small>${['La caisse explose, l\'objet surgit. Touche-la pour aller plus vite.', 'Tu vois l\'objet aux rayons X avant de payer.', 'Les armes défilent et s\'arrêtent sur ton objet. Touche l\'écran pour accélérer.'][choix()]}</small></div>`); sheet.insertAdjacentHTML('beforeend', `<p class="mut">Version ${VERSION}${dernier ? '. Dernier souci : ' + esc(dernier) : ''}</p>`); }; ACT.profile = profile;
  conseille(); if (tab === 'case' && over.hidden && sheet.hidden && !$('.boot')) draw(1); else head();
  window.SCENE = { get mode() { return mode; }, get auto() { return !!auto; }, get o() { return o9; }, G, KS, RAYON, get p() { return P9; }, aller, annonce, stop() { if (auto) { auto = null; autoT.textContent = ''; } }, get prise() { return prise; }, get eco() { return ECO; }, get cad() { return cad; }, get serie() { return serie; } }; // pour les tests
})();
