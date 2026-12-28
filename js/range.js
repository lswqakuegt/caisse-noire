// Stand de tir : 30 secondes, l'arme équipée de ton choix, la tête compte double. Les touches font monter son compteur.
const TIR_S = 30, TIR_PLEIN = 5; // parties par jour payées plein tarif, ensuite 20 %
const ARMES = { glock: [20, 1100, 'p'], usp: [12, 1100, 'p'], p250: [13, 1100, 'p'], deagle: [7, 1100, 'p'], mp9: [30, 1000, 'r'], mac: [30, 1000, 'r'], ump: [25, 1200, 'r'], p90: [50, 1500, 'r'], ak: [30, 1300, 'r'], m4: [30, 1300, 'r'], m4s: [25, 1300, 'r'], famas: [25, 1400, 'r'], aug: [30, 1600, 'r'], nova: [8, 1800, 'a'], awp: [10, 1700, 'a'], ssg: [10, 1600, 'a'] }; // [balles, rechargement en ms, son]
let tir = null, tirChoix = 0; // partie en cours ; 0 = arme de base
const tirArmes = () => { const l = kit().filter(o => ARMES[SK[o.s].g]); return l.length ? l : [null]; };
const tirObj = () => tirArmes().find(o => o && o.i === tirChoix) || tirArmes()[0];
const tirPic = o => o ? OWNIMG[SK[o.s].g] || render(o.s + '|' + wearOf(o.f)) : render(CASE.mistral.items[0].find(s => SK[s].g === 'glock') + '|0');
const tirNom = o => o ? `${GUNS[SK[o.s].g]} | ${SK[o.s].n}` : 'Glock-18 de prêt';
const tirReste = () => Math.max(0, TIR_PLEIN - (S.tir.d === day() ? S.tir.n : 0));
const CIBLE = '<svg viewBox="0 0 60 96" aria-hidden="true"><path class="c" d="M8 94V54q0-18 16-20h12q16 2 16 20v40z"/><circle class="t" cx="30" cy="17" r="15"/><path d="M30 48a14 14 0 1 0 .1 0M30 56a6 6 0 1 0 .1 0" fill="none" stroke="#fff" stroke-width="3" opacity=".65"/></svg>';

// décor du hangar : lampes, mur, caisses et couloirs au sol, sans un seul contour
const DECOR = `<svg class="decor" viewBox="0 0 400 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="dm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b252e"/><stop offset="1" stop-color="#34444f"/></linearGradient><linearGradient id="ds" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3d2f"/><stop offset="1" stop-color="#1c1713"/></linearGradient><linearGradient id="dl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3cf" stop-opacity=".22"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></linearGradient></defs><rect width="400" height="480" fill="url(#dm)"/><g fill="#222e38">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${i * 72 - 14}" y="70" width="34" height="410"/>`).join('')}</g><g fill="url(#dl)">${[70, 200, 330].map(x => `<path d="M${x - 14} 34h28l62 446h-152z"/>`).join('')}</g><g fill="#ffe9ae">${[70, 200, 330].map(x => `<rect x="${x - 20}" y="26" width="40" height="9" rx="4"/>`).join('')}</g><rect y="480" width="400" height="280" fill="url(#ds)"/><g fill="#fff" opacity=".07">${[-520, -260, 0, 260, 520].map(d => `<path d="M${198 + d * .18} 480h4L${208 + d} 760h-16z"/>`).join('')}<path d="M0 545h400v4H0zM0 650h400v7H0z"/></g><g fill="#5a4a34"><path d="M0 414h62v66H0zM338 392h62v88h-62zM296 436h42v44h-42z"/></g><g fill="#6d5a3f"><path d="M0 414h62v10H0zM338 392h62v10h-62zM296 436h42v8h-42z"/></g></svg>`;

G9.splice(0, 0, ['tir', 'Stand de tir', 'Vise la tête, 30 secondes', 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 2v5M12 17v5M2 12h5M17 12h5']);
GAME.tir = () => { const o = tirObj(), l = tirArmes(); return `<div class="tirpre"><img src="${tirPic(o)}" alt=""><h3>${tirNom(o)}</h3><small>${o && o.x ? `Compteur : ${nf(o.q || 0)}` : o ? 'Arme équipée' : 'Équipe une arme dans « Kit » pour tirer avec la tienne'}</small></div>${l.length > 1 ? `<div class="chips tirch">${l.map(a => `<button data-a="tirarme" data-v="${a.i}" aria-pressed="${a === o}">${GUNS[SK[a.s].g]}</button>`).join('')}</div>` : ''}<div class="pan"><dl><dt>Meilleur score</dt><dd>${nf(S.tir.best)}</dd><dt>Tête</dt><dd>2 points</dd><dt>Corps</dt><dd>1 point</dd><dt>Parties au plein tarif aujourd'hui</dt><dd>${tirReste()}</dd></dl></div><button class="btn go gap tall" style="width:100%" data-a="tirgo">Entrer sur le stand</button>`; };

function tirStop() { if (tir) { cancelAnimationFrame(tir.raf); clearTimeout(tir.rech); tir = null; } }
function tirGo() {
  if (busy || tir) return; const o = tirObj(), g = o ? SK[o.s].g : 'glock', [max, rech, son] = ARMES[g];
  show(over, `<div class="tirhud"><b id="tirt">${TIR_S}</b><span id="tirs">0</span><button class="btn" data-a="close" data-v="over">Quitter</button></div><div class="arene" id="arene">${DECOR}</div><div class="tirbas"><img id="tirgun" src="${tirPic(o)}" alt=""><button class="btn" data-a="tirrech"><span id="tirb">${max}</span><small>/ ${max}, recharger</small></button></div>`, '#3d4a55');
  over._back = null; if (o) SFX.draw(g); else SFX.draw('glock');
  tir = { o, g, max, rech_ms: rech, son, b: max, pts: 0, touches: 0, tetes: 0, tirs: 0, t: TIR_S + .8, last: performance.now(), next: .3, cibles: [], vide: false };
  $('#arene').addEventListener('pointerdown', tirFeu); tir.raf = requestAnimationFrame(tirBoucle);
}
function tirApparait(age) {
  const a = $('#arene'), W = a.clientWidth, H = a.clientHeight, e = rnd(.78, 1.12) * (1 - age * .12), w = 82 * e, h = 131 * e; let x = 0, y = 0;
  for (let k = 0; k < 12; k++) { x = rnd(8, W - w - 8); y = rnd(H * .12, H - h - 8); if (tir.cibles.every(c => Math.abs(c.x - x) > w * .9 || Math.abs(c.y - y) > h * .9)) break; }
  const el = document.createElement('div'); el.className = 'cible'; el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; el.innerHTML = CIBLE; a.append(el); tir.cibles.push({ el, x, y, vie: 1.6 - age * .6 });
}
function tirBoucle(now) {
  if (!tir) return; const dt = Math.min(.05, (now - tir.last) / 1000); tir.last = now; tir.t -= dt; const age = 1 - Math.max(0, tir.t) / TIR_S;
  tir.next -= dt; if (tir.next <= 0 && tir.cibles.length < 1 + Math.floor(age * 3)) { tirApparait(Math.max(0, age)); tir.next = .55 - age * .3; }
  for (const c of [...tir.cibles]) if ((c.vie -= dt) <= 0) { c.el.remove(); tir.cibles.splice(tir.cibles.indexOf(c), 1); }
  $('#tirt').textContent = Math.min(TIR_S, Math.ceil(Math.max(0, tir.t)));
  if (tir.t <= 0) return tirFin(); tir.raf = requestAnimationFrame(tirBoucle);
}
function tirRecharge() {
  if (!tir || tir.rech || tir.b === tir.max) return; SFX.draw(tir.g); $('#tirb').textContent = '…'; const me = tir;
  tir.rech = setTimeout(() => { if (tir !== me) return; tir.rech = 0; tir.b = tir.max; $('#tirb').textContent = tir.b; }, tir.rech_ms);
}
function tirFeu(e) {
  if (!tir || tir.rech) return; e.preventDefault(); if (tir.b <= 0) return tirRecharge();
  tir.b--; tir.tirs++; $('#tirb').textContent = tir.b; SFX.shot(tir.son); buzz();
  $('#tirgun').animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(14px,-6px) rotate(${tir.son === 'a' ? 9 : 4}deg)` }, { transform: 'translate(0,0) rotate(0)' }], { duration: 130 });
  const a = $('#arene'), r = a.getBoundingClientRect(), k = r.width / a.clientWidth || 1, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k;
  const flash = (cls, txt = '') => { const f = document.createElement('i'); f.className = cls; f.textContent = txt; f.style.left = x + 'px'; f.style.top = y + 'px'; a.append(f); setTimeout(() => f.remove(), 450); };
  const el = e.target.closest('.cible'), part = e.target.getAttribute && e.target.getAttribute('class'), c = el && tir.cibles.find(q => q.el === el);
  if (c && (part === 't' || part === 'c')) {
    const tete = part === 't', n = tete ? 2 : 1; tir.pts += n; tir.touches++; if (tete) { tir.tetes++; SFX.dink(); } else SFX.plate();
    $('#tirs').textContent = tir.pts; flash('imp', tete ? 'Tête +2' : '+1'); tir.cibles.splice(tir.cibles.indexOf(c), 1); el.classList.add('tombe'); setTimeout(() => el.remove(), 220);
  } else flash('trou');
  if (tir.b <= 0) tirRecharge();
}
function tirFin() {
  const p = tir; tirStop(); if (S.tir.d !== day()) { S.tir.d = day(); S.tir.n = 0; }
  const plein = S.tir.n < TIR_PLEIN, gain_ = Math.round(p.pts * 4 * (plein ? 1 : .2)), record = p.pts > S.tir.best;
  S.tir.n++; if (record) S.tir.best = p.pts; S.coins += gain_; S.st.won += gain_; if (p.o && p.o.x && S.inv.includes(p.o)) { p.o.q = (p.o.q || 0) + p.touches; S.st.kills += p.touches; } xp(Math.min(30, p.pts)); save(); head();
  SFX.ok(); if (record && p.pts) confetti('#ffd84a', 110);
  show(over, `${X('over')}<div class="center"><h1 class="ttl">${record && p.pts ? 'Nouveau record !' : 'Temps écoulé'}</h1><h2>${p.pts} point${p.pts > 1 ? 's' : ''}</h2><div class="pan"><dl><dt>Cibles touchées</dt><dd>${p.touches}</dd><dt>Dans la tête</dt><dd>${p.tetes}</dd><dt>Précision</dt><dd>${p.tirs ? Math.round(p.touches / p.tirs * 100) : 0} %</dd>${p.o && p.o.x ? `<dt>Compteur de l'arme</dt><dd>${nf(p.o.q || 0)}</dd>` : ''}<dt>Gain${plein ? '' : ' (tarif réduit)'}</dt><dd>${usd(gain_)}</dd></dl></div></div><div class="row"><button class="btn w" data-a="tirgo2">Rejouer</button><button class="btn wh w" data-a="close" data-v="over">Fermer</button></div>`, '#4f7a4b');
}
const close1 = close;
close = el => { if (el === over) tirStop(); close1(el); };
Object.assign(ACT, { tirgo: tirGo, tirgo2() { over.hidden = true; over.innerHTML = ''; tirGo(); }, tirrech: tirRecharge, tirarme(v) { tirChoix = +v; draw(1); } });
