// Kits de musiques : un hymne original par kit, joué sur les tirages Secrète et spécial rare.
// Tout est composé ici et fabriqué par le code. Notes en demi-tons à partir du la 220 Hz.
const hz = n => 220 * 2 ** (n / 12);
// voix : la mélodie et la basse sont des sommes d'harmoniques qui s'éteignent
function voix(c, r, n, at, dur, amp, timbre, pan = 0) {
  const T = { cuivre: [1, .62, .5, .34, .22, .14], verre: [1, 0, .34, 0, .12, 0, .06], scie: [1, .5, .33, .25, .2, .16, .14, .12], rond: [1, .24, .08] }[timbre], f = hz(n);
  T.forEach((a, i) => { if (!a || f * (i + 1) > 11000) return; const d = dur / (1 + i * .25), att = timbre === 'cuivre' ? .028 + i * .006 : .004; mode(c, r, f * (i + 1) * .998, amp * a * .5, d, at, pan - .2, att); mode(c, r, f * (i + 1) * 1.002, amp * a * .5, d, at, pan + .2, att); });
}
// [nom, prix en étoiles, couleur, tempo, voix, accords (un par temps fort), mélodie (note par demi-temps, . = silence), batterie]
const KITS = {
  toits: ['Aube sur les toits', 5, '#f2a65a', 96, 'rond', [[3, 7, 10], [-2, 2, 5], [0, 3, 7], [-4, 0, 3]], '10 . 7 . 10 12 . . 14 . 12 . 10 . 7 . 15 . . . . . . .', 'x...x...'],
  port: ['Fanfare du port', 10, '#4fb3ff', 112, 'cuivre', [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], '7 7 . 12 . 7 12 16 17 . 16 . 14 . 11 . 19 . . . . . . .', 'x..xx.x.'],
  ronde: ['Dernière ronde', 15, '#ff5a4d', 128, 'scie', [[-5, -2, 2], [-9, -5, -2], [-7, -4, 0], [-5, -1, 2]], '7 . 7 10 . 7 . 5 3 . 5 . 7 . . . 10 12 14 . 14 . . .', 'x.xxx.xx'],
  neon: ['Néon 88', 20, '#d86bff', 104, 'scie', [[-3, 0, 4], [-7, -3, 0], [0, 4, 7], [-5, -1, 2]], '12 . 16 . 19 . 16 . 17 . 16 . 12 . . . 14 . 16 . 21 . . .', 'x...x.x.'],
  glacier: ['Glacier', 25, '#8fe6ff', 80, 'verre', [[2, 5, 9], [-2, 2, 5], [3, 7, 10], [2, 5, 9]], '17 . . 21 . . 24 . 22 . . 17 . . . . 26 . . . . . . .', ''],
  or: ['Victoire brute', 40, '#ffd23e', 120, 'cuivre', [[-7, -3, 0], [-5, -1, 2], [-3, 0, 4], [0, 4, 7]], '5 . 9 12 . 9 12 17 19 . . 17 19 . 21 . 24 . . . . . . .', 'xxx.x.xx']
};
function partition(id) {
  const [, , , bpm, timbre, acc, mel, bat] = KITS[id], b = 60 / bpm, notes = mel.split(' '), d = Math.min(9, b * 12 + 1.6);
  return [d, (c, r) => {
    thump(c, r, 0, .7, 48, .3); puff(c, r, .25, .09, 0, .03, .5, .02);
    acc.forEach((ch, i) => { const at = i * b * 2; chord(c, r, ch.map(n => hz(n)), at, .05, b * 1.3); voix(c, r, ch[0] - 24, at, b * .9, .42, 'rond'); voix(c, r, ch[0] - 24, at + b * 1.5, b * .3, .25, 'rond'); });
    acc[acc.length - 1].forEach(n => voix(c, r, n, b * 8, b * 2.4, .09, timbre));
    notes.forEach((n, i) => { if (n === '.') return; let t = 1; while (notes[i + t] === '.' && t < 4) t++; voix(c, r, +n, i * b / 2, b * t * .34, .26, timbre, i % 2 ? .25 : -.25); });
    for (let i = 0; i < 16; i++) { const k = bat[i % 8]; if (k !== 'x') continue; const at = i * b / 2; if (i % 4 === 2) { puff(c, r, .34, .045, at, .12, .8); mode(c, r, 185, .22, .035, at); } else thump(c, r, at, .42, 55, .09); puff(c, r, .08, .012, at + b / 4, .45, .95); }
    bell(c, r, hz(acc[0][0] + 24), .07, .9, b * 8);
  }];
}
// ---------- lecture ----------
let morceau = null, attente = 0;
function stopKit() { clearTimeout(attente); if (morceau) try { morceau.stop(); } catch (e) { } morceau = null; }
function jouerKit(id, w = 0) {
  stopKit(); const a = ac(); if (!a || !KITS[id]) return; attente = setTimeout(() => { const b = bake('kit_' + id, ...partition(id)); if (!b || !S.snd) return; const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = .75; s.connect(g).connect(out(a).i); s.start(); morceau = s; }, w);
}
// ---------- boutique ----------
const disque = k => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#10151b"/><g fill="none" stroke="${KITS[k][2]}"><circle cx="50" cy="50" r="38" opacity=".25"/><circle cx="50" cy="50" r="31" opacity=".45"/><circle cx="50" cy="50" r="24" opacity=".25"/></g><circle cx="50" cy="50" r="15" fill="${KITS[k][2]}"/><circle cx="50" cy="50" r="3" fill="#10151b"/></svg>`;
function kitsSheet() {
  const y = sheet.scrollTop, n = Object.keys(S.mk).length;
  show(sheet, `${X('sheet')}<h1 class="ttl">Kits de musiques</h1><p class="mut">${n} sur ${Object.keys(KITS).length}. Ton hymne joue quand tu tires un objet de qualité Secrète ou spécial rare.</p><div class="kits">${Object.entries(KITS).map(([k, [nom, prix, col]]) => `<div class="kit${S.mkOn === k ? ' on' : ''}" style="--c:${col}">${disque(k)}<b>${nom}</b><div class="row"><button class="btn" data-a="mkplay" data-v="${k}">Écouter</button>${S.mk[k] ? `<button class="btn ${S.mkOn === k ? 'wh' : 'go'}" data-a="mkeq" data-v="${k}">${S.mkOn === k ? 'Équipé' : 'Équiper'}</button>` : `<button class="btn go" data-a="mkbuy" data-v="${k}" ${S.stars < prix ? 'disabled' : ''}>${ic('star')}${prix}</button>`}</div></div>`).join('')}</div>`);
  sheet.scrollTop = y;
}
const ars0 = VIEW.ars;
VIEW.ars = () => { ars0(); const d = $('.duo', main); if (d) d.insertAdjacentHTML('afterend', `<button class="kitbar gap" data-a="kits">${disque(S.mkOn || 'toits')}<span><b>Kits de musiques</b><small>${S.mkOn ? KITS[S.mkOn][0] + ' est équipé' : 'Choisis ton hymne de victoire'}</small></span></button>`); };
const result1 = result;
result = (got, cid, free) => { result1(got, cid, free); if (S.mkOn && got.some(o => SK[o.s].r > 2)) jouerKit(S.mkOn, 1600); };
const close0 = close;
close = el => { stopKit(); close0(el); };
Object.assign(ACT, {
  kits: kitsSheet,
  mkplay(k) { if (!S.snd) return toast('Le son du jeu est coupé.'); jouerKit(k); },
  mkbuy(k) { const p = KITS[k] && KITS[k][1]; if (!p || S.mk[k] || S.stars < p) return; S.stars -= p; S.mk[k] = 1; S.mkOn = k; save(); head(); SFX.sell(); confetti(KITS[k][2], 80); jouerKit(k, 250); kitsSheet(); },
  mkeq(k) { if (!S.mk[k]) return; S.mkOn = S.mkOn === k ? '' : k; save(); if (S.mkOn) jouerKit(k); else stopKit(); kitsSheet(); if (tab === 'ars') draw(1); }
});
