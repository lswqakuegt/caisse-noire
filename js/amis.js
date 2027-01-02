// Amis : on s'ajoute par un lien, on compare ses armes, on joue l'un contre l'autre en direct (la liaison est dans direct.js).
// Le lien contient le pseudo, les plus belles armes et la clé qui permet de se parler. Ce qui suit le # n'est jamais envoyé au site.
I.amis = 'M9 5a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5.500a3.200 3.200 0 0 1 0 6.200M17.500 14.300c2.500.6 4 2.600 4 5.700';
I.envoi = 'M12 15V4M7.500 8 12 3.500 16.500 8M5 12v8h14v-8'; I.colle = 'M9 4h6v3H9zM9 5H6v16h12V5h-3M9 12h6M9 16h4';

// ---------- le lien : quelques centaines d'octets, avec un contrôle contre les copies coupées ----------
const AMI_MAX = 30, FQ = 1048575; let SID = null; const sidDe = h => { if (!SID) { SID = new Map(); for (const s of KEYS) SID.set(hash(s) & 0xffffff, s); } return SID.get(h); };
const crc9 = (b, n) => { let h = 2166136261; for (let i = 0; i < n; i++) h = Math.imul(h ^ b[i], 16777619); return (h ^ h >>> 16) & 0xffff; };
const moi9 = () => { if (!(S.uid9 > 0)) { S.uid9 = 1 + Math.floor(Math.random() * 4294967294); save(); } return S.uid9; };
const amis = () => S.amis = Array.isArray(S.amis) ? S.amis.filter(a => a && ami9(a)).slice(0, AMI_MAX) : [];
const pseudo9 = t => String(t || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim();

// la main : la plus chère, la plus neuve, la plus usée, la plus rare et la moins chère, sauf si le joueur a choisi la sienne
function main9(L = S.inv, choix = S.main9) {
  const m = Array.isArray(choix) ? choix.map(i => L.find(o => o.i === i)).filter(Boolean) : []; if (new Set(m).size === 5) return m;
  const r = [], prix = new Map(L.map(o => [o, price(o)])), prend = f => { let b = null, v = -Infinity; for (const o of L) { if (r.includes(o)) continue; const q = f(o); if (q > v) { v = q; b = o; } } if (b) r.push(b); };
  prend(o => prix.get(o)); prend(o => -o.f); prend(o => o.f); prend(o => SK[o.s].r * 1e7 + prix.get(o)); prend(o => -prix.get(o)); return r;
}
// ce qui part dans le lien : la main, la meilleure arme de chaque emplacement et les douze plus chères
function vitrine9() { const b = meilleurs(), l = new Set(main9()); for (const s of SLOTS) if (b[s]) l.add(b[s]); for (const o of [...S.inv].map(o => [price(o), o]).sort((a, b) => b[0] - a[0]).slice(0, 12)) l.add(o[1]); return [...l].slice(0, 60); }
function codeDe(plus = {}) {
  const b = [], u8 = v => b.push(v & 255), u32 = v => { u8(v >>> 24); u8(v >>> 16); u8(v >>> 8); u8(v); }, vi = v => { v = Math.max(0, Math.min(9e15, Math.floor(v) || 0)); while (v > 127) { u8(v % 128 | 128); v = Math.floor(v / 128); } u8(v); };
  const nom = new TextEncoder().encode(pseudo9(S.nom) || 'Joueur'), l = vitrine9(); u8(1); u32(moi9()); u8((plus.defi ? 1 : 0) | (LIEN.possible ? 4 : 0)); vi(S.lv); vi(S.st.open); vi(S.inv.length); vi(Object.keys(S.seen).length); vi(S.inv.reduce((a, o) => a + price(o), 0)); u8(nom.length); nom.forEach(u8); u8(l.length);
  for (const o of l) { const h = hash(o.s) & 0xffffff, f = Math.round(Math.min(1, Math.max(0, o.f)) * FQ); u8(h >> 16); u8(h >> 8); u8(h); u8(f >> 12); u8(f >> 4); u8((f & 15) << 4 | (o.p >> 6 & 15)); u8((o.p & 63) << 2 | (o.e ? 2 : 0) | (o.x ? 1 : 0)); }
  if (plus.defi) { u32(plus.defi.g); for (const o of plus.defi.m) { const i = l.indexOf(o); u8(i < 0 ? 255 : i); } } if (LIEN.possible) for (const c of atob(LIEN.maCle().replace(/-/g, '+').replace(/_/g, '/'))) u8(c.charCodeAt(0));
  const c = crc9(b, b.length); u8(c >> 8); u8(c); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function lisCode(t) { // renvoie le profil, ou null si le lien est coupé ou trafiqué
  try {
    const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')), n = s.length - 2; if (n < 20 || n > 900) return null; const b = Uint8Array.from(s, c => c.charCodeAt(0)); if (crc9(b, n) !== (b[n] << 8 | b[n + 1])) return null;
    let i = 0; const u8 = () => { if (i >= n) throw 0; return b[i++]; }, u32 = () => (u8() * 16777216 + (u8() << 16 | u8() << 8 | u8())), vi = () => { let v = 0, m = 1, c; do { c = u8(); v += (c & 127) * m; m *= 128; if (m > 1e17) throw 0; } while (c & 128); return v; };
    if (u8() !== 1) return null; const P = { id: u32() }, d = u8(); P.lv = vi(); P.op = vi(); P.nb = vi(); P.vu = vi(); P.val = vi(); const k = u8(); if (k > 60) return null; const nom = []; for (let j = 0; j < k; j++) nom.push(u8()); P.n = pseudo9(new TextDecoder().decode(new Uint8Array(nom))) || 'Joueur'; P.it = []; const tous = [];
    for (let q = u8(); q > 0; q--) { const h = u8() << 16 | u8() << 8 | u8(), f1 = u8() << 12 | u8() << 4, c = u8(), e = u8(), sid = sidDe(h), o = sid ? { i: 'a' + tous.length, s: sid, f: Math.min(.999999, (f1 | c >> 4) / FQ), p: Math.min(999, (c & 15) << 6 | e >> 2), x: e & 1 && SK[sid].g !== 'gloves' ? 1 : 0, e: e >> 1 & 1 } : null; tous.push(o); if (o) P.it.push(o); }
    if (d & 1) { const g = u32(), m = [0, 1, 2, 3, 4].map(() => tous[u8()]); if (m.every(Boolean) && new Set(m).size === 5) P.defi = { g, m }; } if (d & 2) { u32(); u8(); } if (d & 4) P.k = btoa(String.fromCharCode(...Array.from({ length: 16 }, u8))).replace(/\+/g, '-').replace(/\//g, '_').slice(0, 22);
    return P;
  } catch (e) { return null; }
}
const LU9 = new Map(), ami9 = a => { const c = a && typeof a.c === 'string' ? a.c : ''; if (!LU9.has(c)) { if (LU9.size > 80) LU9.clear(); LU9.set(c, lisCode(c)); } return LU9.get(c); };
const adresse9 = () => location.origin + location.pathname.replace(/index\.html$/, ''), lienDe = plus => adresse9() + '#a=' + codeDe(plus), trouve9 = t => { const m = /(?:#a=|^\s*)([\w-]{40,1400})/.exec(String(t || '')); return m && m[1]; };
const CAMI = ['#c2342e', '#6b7a1e', '#2f8f4e', '#b57c0c', '#7a3fb0', '#c2557f', '#22848a', '#a6572a'], teinteA = id => CAMI[id % CAMI.length], rond9 = (n, c, z = '') => `<i class="rond9 ${z}" style="background:${c}">${esc([...n][0].toUpperCase())}</i>`, moiN = () => pseudo9(S.nom) || 'Toi';
const presents = () => amis().map(ami9).filter(P => P.k && LIEN.enLigne(P.id)), dAmis = () => Array.isArray(S.amis) && S.amis.length > 0 && presents().length > 0;
const motAmis = () => { const l = presents(); return l.length > 1 ? `${l.length} amis en ligne` : l.length ? `${esc(l[0].n)} est en ligne` : amis().length ? 'Compare tes armes, fais des duels' : 'Joue en direct contre un ami'; };

// ---------- envoyer, coller, recevoir ----------
async function partage(plus, texte) {
  const url = lienDe(plus); if (navigator.share) try { await navigator.share({ title: 'Caisse noire', text: texte, url }); return true; } catch (e) { if (e && e.name === 'AbortError') return false; }
  try { await navigator.clipboard.writeText(texte + ' ' + url); SFX.ok(); toast('Lien copié : envoie-le à ton ami'); return true; } catch (e) { }
  show(sheet, `${X('sheet')}<h1 class="ttl gros9">Ton lien</h1><p class="mut">Garde le doigt dessus, copie-le, puis envoie-le à ton ami.</p><textarea class="zone9 gap" readonly rows="9">${esc(url)}</textarea>`, '#2566a8'); const z = $('.zone9', sheet); z.focus(); z.select(); return true;
}
const sansNom = () => { if (pseudo9(S.nom)) return false; const i = $('#nom9'); SFX.no(); toast('Écris d\'abord ton pseudo'); if (i) { i.focus(); i.animate([0, -8, 8, -5, 0].map(x => ({ transform: `translateX(${x}px)` })), 280); } else ACT.amis(); return true; };
const iosWeb = () => /iP(hone|ad|od)/.test(navigator.userAgent) && navigator.standalone === false;
function accueille(t) { // un lien vient d'arriver
  const c = trouve9(t), P = c && lisCode(c); if (!P) { SFX.no(); toast(c ? 'Ce lien est abîmé : demande-le à nouveau' : 'Ce n\'est pas un lien d\'ami'); return false; } if (P.id === moi9()) { toast('C\'est ton propre lien : envoie-le à un ami'); return false; }
  const a = amis().find(x => ami9(x).id === P.id); S.bloc9 = (S.bloc9 || []).filter(i => i !== P.id); attend9 = { c, id: P.id }; if (a) { const k = ami9(a).k; if (P.k || !k) a.c = c; if (P.k && P.k !== k) { delete a.ok; branche9(); LIEN.salue(P); } save(); branche9(); pageAmi(P.id); toast(`${P.n} est déjà ton ami`); return true; }
  const top = main9(P.it, null)[0], n = esc(P.n), k = teinteA(P.id); SFX.up(); buzz(2);
  show(sheet, `<div class="abs9 pal9 rec9" style="--f:${ech9()};background:${k}"><i class="ry9" style="background:${rayA}"></i>${X('sheet')}${top ? th(top.s + '|' + wearOf(top.f)) : `<img src="${render('case|mistral')}" alt="">`}<p>Un ami t'invite</p><h1 style="font-size:min(calc(92px*var(--f)),${Math.round(1500 / Math.max(7, P.n.length)) / 10}vw)">${n}</h1><p>${usd(P.val)} d'armes, niveau ${nf(P.lv)}</p><button class="go9" data-a="accepte"><b>Devenir amis</b></button>${iosWeb() ? '<button class="go9 bis9" data-a="verslapp"><b>J\'ai l\'appli : copier le lien</b></button>' : ''}</div>`, k);
  return true;
}
let attend9 = null; const ech9 = () => Math.min(1.15, Math.max(.62, Math.min(innerHeight / 860, innerWidth / 400))).toFixed(3), rayA = 'repeating-conic-gradient(from 0deg,#fff0 0deg,#ffffff24 5deg,#ffffff24 11deg,#fff0 16deg,#fff0 24deg)';
function ajoute9() { const { c, id } = attend9 || {}, P = c && lisCode(c); if (!P) return null; const l = amis(); let a = l.find(x => ami9(x).id === id); if (!a) { if (l.length >= AMI_MAX) { toast(`${AMI_MAX} amis au maximum : retires-en un`); return null; } a = { c, w: 0, x: 0 }; l.unshift(a); S.amis = l; } save(); branche9(); LIEN.salue(P); return a; }

// ---------- pages ----------
const bilan9 = a => a.w || a.x ? `${a.w || 0} gagné${a.w > 1 ? 's' : ''}, ${a.x || 0} perdu${a.x > 1 ? 's' : ''}` : 'Aucun duel encore', etat9 = P => !P.k ? 'Renvoyez-vous vos liens' : LIEN.enLigne(P.id) ? LIEN.prend(P.id) ? 'En duel' : 'En ligne' : '';
function pageAmis() {
  if (amis().some(a => ami9(a).k)) branche9(); const l = amis().map(a => [a, ami9(a)]).sort((x, y) => LIEN.enLigne(y[1].id) - LIEN.enLigne(x[1].id));
  show(sheet, `<div data-re="amis" class="fiche9 amis9">${X('sheet')}<h1 class="ttl gros9">Amis</h1><label for="nom9">Ton pseudo</label><input id="nom9" maxlength="14" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Écris-le ici" value="${esc(pseudo9(S.nom))}"><div class="duo9"><button data-a="inviter">${ic('envoi')}Inviter</button><button data-a="coller">${ic('colle')}Coller un lien</button></div><div class="lis9 gap">${l.map(([a, P]) => { const e = etat9(P); return `<button class="li9 am9" data-a="ami" data-v="${P.id}" style="--c:${teinteA(P.id)}">${rond9(P.n, '#ffffff2b', LIEN.enLigne(P.id) ? 'la9' : '')}<span><b>${esc(P.n)}</b><small>${e ? e + '. ' : ''}${bilan9(a)}</small></span></button>`; }).join('')}<button class="li9 am9" data-a="duel9" data-v="0" style="--c:#4d5a66">${ic('duel')}<span><b>S'entraîner</b><small>Contre l'ordinateur</small></span></button></div>${l.length ? '' : '<p class="mut gap">Touche « Inviter » et envoie le lien à ton ami. Dès qu\'il l\'ouvre, vous êtes amis tous les deux et vous pouvez jouer en direct.</p>'}</div>`, '#2566a8');
}
const ligneS = (n, a, b, f) => `<div class="vs9"><b class="${a > b ? 'g' : ''}">${f(a)}</b><small>${n}</small><b class="${b > a ? 'g' : ''}">${f(b)}</b></div>`;
const motAmi = P => !P.k ? `Demande à ${esc(P.n)} de t'envoyer un nouveau lien` : LIEN.enLigne(P.id) ? `${esc(P.n)} est ${LIEN.prend(P.id) ? 'déjà en duel' : 'en ligne'}` : `${esc(P.n)} n'est pas dans le jeu`;
function pageAmi(id) {
  const a = amis().find(x => ami9(x).id === +id); if (!a) return pageAmis(); const P = ami9(a), k = teinteA(P.id), n = esc(P.n), M = meilleurs(), T = {}; for (const o of P.it) { const s = slotOf(o); if (!T[s] || price(o) > price(T[s])) T[s] = o; }
  let g = 0, p = 0; const cote = (o, w) => o ? `<button class="${w ? 'g' : ''}" data-a="voir9" data-v="${o.i}">${th(o.s + '|' + wearOf(o.f))}<small>${esc(SK[o.s].n)}</small><b>${usd(price(o))}</b></button>` : '<span><small>Rien</small></span>', rang = SLOTS.filter(s => M[s] || T[s]).map(s => { const x = M[s] ? price(M[s]) : 0, y = T[s] ? price(T[s]) : 0; if (x > y) g++; else if (y > x) p++; return [Math.max(x, y), `<div class="face9">${cote(M[s], x > y)}<h3>${slotName(s)}</h3>${cote(T[s], y > x)}</div>`]; }).sort((x, y) => y[0] - x[0]);
  show(sheet, `<div data-re="ami" data-rv="${P.id}" class="fiche9 amis9" style="--a:${k}">${X('sheet')}<div class="tetes9"><div>${rond9(moiN(), '#3f86e0', 'gr')}<b>${esc(moiN())}</b></div><strong>${g}<i></i>${p}</strong><div>${rond9(P.n, k, 'gr')}<b>${n}</b></div></div><p class="sous9">${g === p ? 'Vous êtes à égalité' : g > p ? `Tu as la meilleure arme sur ${g} emplacement${g > 1 ? 's' : ''}` : `${n} a la meilleure arme sur ${p} emplacement${p > 1 ? 's' : ''}`}</p>
<button class="go9 gap" data-a="duel9" data-v="${P.id}"><b>Duel</b></button><p class="sous9" id="et9">${motAmi(P)}</p><p class="sous9">${bilan9(a)}</p>${ligneS('Valeur', S.inv.reduce((q, o) => q + price(o), 0), P.val, usd)}${ligneS('Objets', S.inv.length, P.nb, nf)}${ligneS('Collection', Object.keys(S.seen).length, P.vu, nf)}${ligneS('Caisses', S.st.open, P.op, nf)}${ligneS('Niveau', S.lv, P.lv, nf)}<div class="gap">${rang.map(x => x[1]).join('')}</div><div class="duo9 gap"><button data-a="inviter">${ic('envoi')}Mon lien</button><button data-a="oublie" data-v="${P.id}">Retirer</button></div></div>`, k); voisin9 = P;
}
let voisin9 = null, sur9 = 0;

// ---------- le duel : cinq cartes chacun, cinq manches, une règle par manche ----------
// Contre un ami, chacun joue depuis son téléphone. Les deux choix sont scellés avant d'être montrés : personne ne peut regarder avant de jouer.
let D9 = null, AT9 = null, DP9 = null; const float9 = o => o.f.toFixed(4).replace('.', ','), prix9 = o => price(o, D9 && D9.j), REGLES = [
  ['La plus chère', '#1f7a48', o => prix9(o), o => usd(prix9(o))], ['La plus neuve', '#1f63a8', o => -o.f, float9], ['La plus usée', '#94501c', o => o.f, float9],
  ['La moins chère', '#77389f', o => -prix9(o), o => usd(prix9(o))], ['La plus rare', '#a8740c', o => SK[o.s].r, o => RAR[SK[o.s].r].n], ['Le plus gros motif', '#a83256', o => o.p, o => 'n° ' + o.p]];
const regles9 = g => { const R = rng(g), l = REGLES.map((_, i) => i); for (let i = 5; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l.slice(0, 5); };
const TOUR = 25, MAIN = 45, ABSENT = 60; // secondes : pour jouer une carte, pour préparer sa main, et avant de gagner contre un absent
const ral9 = ms => wait(D9 && D9.vite ? ms * .3 : ms), carte9 = (o, r) => { const k = SK[o.s]; return `<div class="ca9" style="--c:${RAR[k.r].c}">${th(o.s + '|' + wearOf(o.f))}${o.x ? `<em>${ST}</em>` : ''}<b>${GUNS[k.g]}</b><u>${r ? r[3](o) : usd(prix9(o))}</u></div>`; }, rien9 = t => `<i class="vide9 tx"><b>${t}</b></i>`;
const assez9 = () => { if (S.inv.length >= 5) return true; SFX.no(); toast(`Il te faut 5 armes : encore ${5 - S.inv.length} à trouver`); return false; }, vrai9 = () => !!(D9 && D9.dir && D9.fini === undefined);

// entraînement contre l'ordinateur : des armes proches des tiennes
function pantin9() { const m = main9(), v = m.map(o => price(o)), it = v.map((p, i) => ({ ...(near(Math.max(4, p * rnd(.7, 1.35))) || make(KEYS[0])), i: 'a' + i })); it[1].f = +rnd(0, .05).toFixed(6); it[2].f = +Math.min(SK[it[2].s].max * .99, rnd(.5, .95)).toFixed(6); return { id: 0, n: 'Ordinateur', it }; }
function lanceDuel(id) {
  if (busy || vrai9() || !assez9()) return; if (+id) return defie9(+id); const P = pantin9(), g = Math.floor(Math.random() * 4294967295) + 1;
  D9 = { a: null, P, k: '#4d5a66', g, j: day(), R: regles9(g), m: main9(), o: P.it.sort(() => Math.random() - .5), i: -1, s: [0, 0], joue: [], t: 0 }; tableDuel();
}

// ---------- défier un ami : l'écran d'attente, puis la bannière chez lui ----------
const grand9 = (P, h, bas, k = teinteA(P.id)) => `<div class="abs9 pal9 rec9 att9" style="--f:${ech9()};background:${k}"><i class="ry9" style="background:${rayA}"></i><button class="x" data-a="annule9" aria-label="Annuler">${ic('x')}</button><div class="fc9">${rond9(moiN(), '#3f86e0', 'gr')}<strong>VS</strong>${rond9(P.n, '#0e1318', 'gr bat9')}</div><p id="at9">${h}</p><h1 style="font-size:min(calc(80px*var(--f)),${Math.round(1500 / Math.max(7, P.n.length)) / 10}vw)">${esc(P.n)}</h1>${bas}</div>`;
function defie9(id) {
  const a = amis().find(x => ami9(x).id === id), P = a && ami9(a); if (!P) return pageAmis(); if (!LIEN.possible || !P.k) { SFX.no(); return toast(P.k ? 'Ce navigateur ne permet pas le direct' : `${P.n} doit t'envoyer un nouveau lien`); } if (DP9 && DP9.id === id) return ACT.releve9();
  annule9(); branche9(); const t = AT9 = { id, P, g: Math.floor(Math.random() * 4294967295) + 1, j: day() };
  const ecran = () => { const la = LIEN.enLigne(id); t.la = la; show(sheet, grand9(P, la ? 'On attend sa réponse' : LIEN.pret ? 'Pas encore dans le jeu' : 'Connexion', la || !LIEN.pret ? '' : '<p>Préviens-le : le duel part dès qu\'il arrive.</p><button class="go9" data-a="previens9"><b>Le prévenir</b></button>'), teinteA(P.id)); };
  const va = () => { if (AT9 !== t) return clearInterval(t.tm); if (!$('.att9', sheet)) return annule9(); if (t.la !== LIEN.enLigne(id) || t.pr !== LIEN.pret) { t.pr = LIEN.pret; ecran(); } LIEN.envoie(P, { t: 'v', g: t.g, j: t.j, e: TARIF }); }; t.pr = LIEN.pret; ecran(); va(); t.tm = setInterval(va, 2500); t.va = va;
}
function annule9() { const t = AT9; if (!t) return; AT9 = null; clearInterval(t.tm); LIEN.envoie(t.P, { t: 'x', g: t.g }); }
const REF9 = new Map(), ANC9 = new Map(), jour9 = j => Number.isInteger(j) && Math.abs(j - day()) < 3, graine9 = g => Number.isInteger(g) && g > 0 && g < 4294967297;
function banniere9(P, g, j) {
  if (DP9 && DP9.g === g) { DP9.t = Date.now(); return; } if (DP9) return; const b = document.createElement('div'); b.id = 'dp9'; b.style.setProperty('--c', teinteA(P.id)); b.setAttribute('role', 'alert'); b.innerHTML = `${rond9(P.n, '#ffffff2b', 'gr')}<span><b>${esc(P.n)}</b>${D9 && D9.dir && D9.P.id === P.id ? 'veut sa revanche' : 'te défie en duel'}</span><button class="go9" data-a="releve9"><b>Jouer</b></button><button class="go9 bis9" data-a="refuse9"><b>Plus tard</b></button>`;
  document.body.append(b); DP9 = { id: P.id, P, g, j, t: Date.now(), b }; b.animate([{ transform: 'translateY(-130%)' }, { transform: 'translateY(8px)', offset: .7 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' }); SFX.up(); buzz(3); DP9.tm = setInterval(() => { if (DP9 && Date.now() - DP9.t > 9000) range9(); }, 1000);
}
function range9() { const d = DP9; if (!d) return; DP9 = null; clearInterval(d.tm); const f = () => d.b.remove(); d.b.style.pointerEvents = 'none'; d.b.animate([{ transform: 'none' }, { transform: 'translateY(-130%)' }], { duration: 200, easing: 'ease-in', fill: 'forwards' }); setTimeout(f, 210); }

// ---------- la partie en direct ----------
// Chacun envoie tout son état à chaque changement, puis toutes les deux secondes et demie : un message perdu ou une coupure se rattrape tout seul.
function entre9(id, g, j) {
  const a = amis().find(x => ami9(x).id === id), P = a && ami9(a); if (!P || !P.k || vrai9()) return; if (AT9) { clearInterval(AT9.tm); AT9 = null; } range9(); const t = Date.now();
  const d = D9 = { dir: 1, a, P, k: teinteA(id), g, j, R: regles9(g), m: main9(), o: null, i: -1, s: [0, 0], joue: [], t: 0, pret: 0, mc: '', C: [], K: [], N: [], L: { n: 0, C: [], R: [], V: [] }, n: 0, vu: t, der: t, env: 0, fin0: t + MAIN * 1000, ouv: 1 };
  const va = () => { if (D9 !== d) return; if (busy || SCENE.mode === 'open') { SCENE.stop(); return setTimeout(va, 200); } SCENE.stop(); if (!over.hidden) close(over); d.ouv = 0; SFX.up(); tableDuel(); }; va(); LIEN.occupe(1); dis9(d); d.tm = setInterval(() => bat9(d), 400);
}
function dis9(d) { const o = { t: 'd', e: TARIF, g: d.g, j: d.j, n: ++d.n, p: d.pret, m: d.mc, C: d.C, R: d.C.map((_, i) => d.L.C[i] ? [d.K[i], d.N[i]] : 0) }; d.env = Date.now(); garde9(d.g, d.P, o); return LIEN.envoie(d.P, o); }
function garde9(g, P, o) { ANC9.delete(g); ANC9.set(g, { P, o, t: 0 }); if (ANC9.size > 4) ANC9.delete(ANC9.keys().next().value); }
const nomL = d => esc(d.P.n), secs9 = d => Math.max(0, Math.ceil((d.fin0 - Date.now()) / 1000));
function bat9(d) {
  if (D9 !== d || d.fini !== undefined) return clearInterval(d.tm); const t = Date.now(), e = $('.du9', sheet); if (t - d.der > 3000) d.vu = t; d.der = t; if (!d.ouv && !e && !$('.chx9', sheet)) { if (++d.abs > 2) return quitte9(d); } else d.abs = 0;
  if (!LIEN.pret) { d.hs = d.hs || t; d.vu = t; if (t - d.hs > ABSENT * 1000) return finDuel('coupe'); } else d.hs = 0; if (t - d.vu > ABSENT * 1000) return finDuel('absent'); if (t - d.env > 2500) dis9(d);
  if (d.i < 0) { if (!d.pret && t > d.fin0 && !d.ouv) pret9(); else dit9(d); return; } if (d.t && t > d.fin0) return pose9(-1); dit9(d);
}
// ce que fait l'autre, écrit à sa place sur la table
function dit9(d) {
  const e = $('.du9', sheet); if (!e || !d.dir || d.fini !== undefined) return; const dort = Date.now() - d.vu > 9000, att = Math.max(0, ABSENT - Math.floor((Date.now() - d.vu) / 1000)), ecris = (s, t) => { const x = $(s, e); if (x && x.textContent !== t) x.textContent = t; };
  const mot = d.hs ? 'Connexion perdue, on réessaie' : dort ? `${d.P.n} a quitté l'écran : ${att}` : '';
  if (d.i < 0) { ecris('#su9', mot || (d.o ? `${d.P.n} est prêt` : `${d.P.n} choisit sa main`)); if (d.pret) ecris('#pr9', d.o ? 'C\'est parti' : `On attend ${d.P.n}`); return; }
  if (d.t) { const s = secs9(d); ecris('.ar9 .a .tx b', String(s)); if (s < 6 && s !== d.bip) { d.bip = s; SFX.tick(); } } const lui = $('.ar9 .b .tx b', e); if (lui && !lui.dataset.f) { const x = mot || `${d.P.n} réfléchit`; if (lui.textContent !== x) lui.textContent = x; } arrive9(d, e);
}
// sa carte tombe, face cachée, à l'instant où il la choisit
function arrive9(d, e = $('.du9', sheet)) {
  if (!e || d.i < 0 || d.dos === d.i || d.dir && !d.L.C[d.i]) return; d.dos = d.i; const b = $('.ar9 .b', e); if (!b) return; b.innerHTML = '<div class="ca9 dosc"></div>';
  d.tombe = bouge9(b, [{ transform: 'translateY(-70vh) rotate(-24deg)' }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.3,.9,.4,1.1)', fill: 'backwards' }).then(() => { if (D9 === d && e.isConnected) { SFX.latch(); buzz(1); } });
}
function pret9() {
  const d = D9; if (!vrai9() || d.pret) return; if (d.m.length !== 5) return; if (!$('.du9', sheet)) tableDuel(); S.main9 = d.m.map(x => x.i); d.mc = codeDe({ defi: { g: d.g, m: d.m } }); const Q = lisCode(d.mc); if (!Q || !Q.defi) { toast('Change une carte de ta main'); d.fin0 = Date.now() + 15000; d.m = main9(S.inv, null); return tableDuel(); }
  d.m = Q.defi.m; d.pret = 1; save(); SFX.latch(); const b = $('.bd9', sheet); if (b) b.innerHTML = '<p id="pr9"></p>'; $$('.ma9 button', sheet).forEach(x => x.removeAttribute('data-a')); dis9(d); dit9(d); depart9(d);
}
function depart9(d) { if (d.pret && d.o && d.i < 0 && !d.lance) { d.lance = 1; dit9(d); setTimeout(() => { if (D9 === d && d.fini === undefined && d.i < 0) { if (!$('.du9', sheet)) tableDuel(); const b = $('.bd9', sheet); if (b) b.remove(); manche9(); } }, 500); } }
const carteLui = (d, i) => new Promise(r => { const f = () => { if (D9 !== d || d.fini !== undefined) return r(undefined); const x = d.L.R[i]; if (x) return r({ o: x.v < 0 ? null : d.o[x.v] }); setTimeout(f, 50); }; f(); });
async function etatLui(d, o) {
  d.vu = Date.now(); if (!Number.isInteger(o.n) || o.n <= d.L.n || !Array.isArray(o.C) || !Array.isArray(o.R) || o.C.length > 5) return; d.L.n = o.n; let neuf = 0;
  if (!d.o && o.p && typeof o.m === 'string') { const Q = lisCode(o.m); if (Q && Q.id === d.P.id && Q.defi && Q.defi.g === d.g) { d.o = Q.defi.m; neuf = 1; if (!d.pret) { SFX.latch(); buzz(1); } depart9(d); } }
  for (let i = 0; i < o.C.length; i++) { if (!d.L.C[i] && typeof o.C[i] === 'string' && o.C[i].length === 32) { d.L.C[i] = o.C[i]; neuf = 1; } const x = o.R[i]; if (!d.L.V[i] && d.L.C[i] && d.C[i] && Array.isArray(x)) { d.L.V[i] = 1; const v = x[0], bon = Number.isInteger(v) && v >= -1 && v < 5 && (v < 0 || !d.L.R.some(r => r && r.v === v)) && await sceau9(d.g, i, v, x[1], d.P.id) === d.L.C[i]; if (D9 !== d || d.fini !== undefined) return; if (!bon) return finDuel('faux'); d.L.R[i] = { v }; neuf = 1; } }
  if (neuf) { dis9(d); dit9(d); }
}
const sceau9 = (g, i, v, n, id) => LIEN.scelle([g, i, v, String(n).slice(0, 40), id].join(' '));
function quitte9(d) { LIEN.envoie(d.P, { t: 'x', g: d.g }); finDuel('moi'); garde9(d.g, d.P, { t: 'x', g: d.g }); }
// les prix et les caisses changent parfois d'une version à l'autre : deux téléphones ne jouent ensemble que s'ils ont les mêmes
const TARIF = 3;
function message9(id, o) {
  const a = amis().find(x => ami9(x).id === id); if (!a) return; const P = ami9(a), d = D9; if (!a.ok) { a.ok = 1; save(); } const g = o.g; if (o.t === 'o' || !graine9(g)) return; const dans = vrai9() && d.P.id === id && d.g === g, att = AT9 && AT9.id === id;
  if ('vyd'.includes(o.t) && o.e !== TARIF && !dans) { if (att) { const t = AT9; clearInterval(t.tm); AT9 = null; LIEN.envoie(P, { t: 'x', g: t.g }); SFX.no(); pageAmi(id); toast(o.e > TARIF ? 'Ferme le jeu et rouvre-le : ta version est trop ancienne' : `${P.n} doit fermer le jeu et le rouvrir pour le mettre à jour`); } return void (o.t === 'v' ? LIEN.envoie(P, { t: 'n', g, r: 3 }) : LIEN.envoie(P, { t: 'x', g })); }
  if (o.t === 'd') {
    if (dans) return void etatLui(d, o); const v = ANC9.get(g); if (v) { if (Date.now() - v.t > 700) { v.t = Date.now(); LIEN.envoie(P, v.o); } return; } if (att && jour9(o.j)) { entre9(id, g, o.j); return void etatLui(D9, o); } return void LIEN.envoie(P, { t: 'x', g });
  }
  if (o.t === 'v') {
    if (dans) return void dis9(d); if (!jour9(o.j) || ANC9.has(g)) return; if (att) return g < AT9.g ? entre9(id, g, o.j) : entre9(id, AT9.g, AT9.j); const non = r => LIEN.envoie(P, { t: 'n', g, r });
    return void (REF9.has(g) ? non(0) : vrai9() ? non(2) : S.inv.length < 5 ? non(1) : banniere9(P, g, o.j));
  }
  if (o.t === 'y') { if (att && AT9.g === g) entre9(id, g, AT9.j); }
  else if (o.t === 'n') { if (att && AT9.g === g) { clearInterval(AT9.tm); AT9 = null; SFX.no(); pageAmi(id); toast([`${P.n} préfère jouer plus tard`, `${P.n} n'a pas encore 5 armes`, `${P.n} est déjà en duel`, 'Vous n\'avez pas la même version : fermez le jeu et rouvrez-le'][o.r] || `${P.n} ne peut pas jouer`); } }
  else if (o.t === 'x') { if (DP9 && DP9.g === g) { range9(); toast(`${P.n} a annulé`); } if (dans) finDuel(o.f ? 'long' : 'parti'); }
}
function bloque9(id) { S.bloc9 = [id, ...(S.bloc9 || [])].slice(0, 60); }
const refait9 = () => { const e = !sheet.hidden && $('[data-re=amis],#et9', sheet); if (!e || document.activeElement === $('#nom9')) return; if (e.id === 'et9') { const a = amis().find(x => ami9(x).id === +$('[data-re=ami]', sheet).dataset.rv); if (a) e.innerHTML = motAmi(ami9(a)); return; } const y = sheet.scrollTop; pageAmis(); sheet.scrollTop = y; };
LIEN.ecoute({
  liaison(v) { if (v) for (const a of amis()) if (!a.ok) LIEN.salue(ami9(a)); if (AT9) AT9.va(); },
  ami(c) { // quelqu'un a ouvert mon lien : on devient amis des deux côtés
    const P = lisCode(c); if (!P || !P.k || P.id === moi9() || (S.bloc9 || []).includes(P.id)) return; const l = amis(), a = l.find(x => ami9(x).id === P.id); if (a) { if (!ami9(a).k) a.c = c; else if (ami9(a).k !== P.k) return; } else { if (l.length >= AMI_MAX) return; l.unshift({ c, w: 0, x: 0, ok: 1 }); S.amis = l; }
    save(); LIEN.sujets().then(() => { LIEN.envoie(P, { t: 'o' }); LIEN.presence(1); }); if (!a) { if (!vrai9()) { SFX.up(); buzz(2); } toast(`${P.n} est maintenant ton ami`); refait9(); if (sheet.hidden && tab === 'game') draw(1); }
  },
  code(id, c) { const a = amis().find(x => ami9(x).id === id), P = a && a.c !== c && lisCode(c); if (P && P.id === id && P.k) { a.c = c; save(); } },
  presence(id, v) { const a = amis().find(x => ami9(x).id === id); if (!a) return; if (AT9 && AT9.id === id) AT9.va(); refait9(); const t = Date.now(); if (v && sheet.hidden && over.hidden && !busy && SCENE.mode === 'home' && !(t - (a.vu9 || 0) < 6e5)) toast(`${ami9(a).n} est en ligne`); if (v) Object.defineProperty(a, 'vu9', { value: t, configurable: true }); const p = $('#nav [data-v=game]'), q = p && $('.dot', p); if (p && !q && dAmis()) p.insertAdjacentHTML('beforeend', '<i class="dot"></i>'); if (sheet.hidden && over.hidden && tab === 'game' && gameSeg === 'menu') draw(1); },
  message: message9
});
// on ne se relie que si ça sert : un ami à attendre, ou un lien envoyé. Écran quitté, on se retire, sauf en plein duel.
const utile9 = () => LIEN.possible && (S.inv9 || amis().some(a => ami9(a).k)), branche9 = () => { if (LIEN.possible) { LIEN.sujets(); LIEN.ouvert(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!vrai9()) LIEN.coupe(); } else if (utile9()) { LIEN.reveil(); if (vrai9()) { D9.vu = Date.now(); dis9(D9); } } }); addEventListener('pagehide', () => { if (!vrai9()) LIEN.coupe(); }); addEventListener('online', () => utile9() && LIEN.reveil());
{ const t = setInterval(() => { if ($('.boot') || !window.SCENE) return; clearInterval(t); if (utile9()) setTimeout(branche9, 1200); }, 500); }

// ---------- la table ----------
function tableDuel() {
  const d = D9, dir = d.dir; show(sheet, `<div class="du9" style="--f:${ech9()};--r:#26313c">${dir ? `<button class="x" data-a="quitte9" aria-label="Abandonner">${ic('x')}</button>` : X('sheet')}<div class="sc9"><div>${rond9(moiN(), '#3f86e0')}<b>${esc(moiN())}</b><strong>0</strong></div><div><strong>0</strong><b>${esc(d.P.n)}</b>${rond9(d.P.n, d.k)}</div></div><div class="ad9"></div><div class="re9"><h1>Ta main</h1><p>Touche une carte pour la changer.<br>Tu ne perds jamais tes armes.</p></div><div class="ar9"></div><div class="ma9">${d.m.map((o, i) => `<button ${d.pret ? '' : 'data-a="pose9"'} data-v="${i}" style="--i:${i}">${carte9(o)}</button>`).join('')}</div><div class="bd9">${dir ? `<p id="su9"></p>${d.pret ? '<p id="pr9"></p>' : '<button class="go9" data-a="pret9"><b>Prêt</b></button>'}` : '<button class="go9" data-a="debut9"><b>Jouer</b></button>'}</div></div>`, '#26313c'); if (dir) dit9(d);
}
const regleTxt = i => { const d = D9, r = REGLES[d.R[i]], s = d.R[i + 1]; return `<h1 class="tombe9">${r[0]}<br>gagne</h1><p>${s === undefined ? 'Dernière carte' : 'Ensuite : ' + REGLES[s][0].toLowerCase()}</p>`; };
// ses cartes restent visibles en haut : à toi de deviner laquelle il va jouer
function manche9() {
  const d = D9, e = $('.du9', sheet); if (!e) return; d.i++; d.t = 1; d.bip = 0; d.fin0 = Date.now() + TOUR * 1000; const r = REGLES[d.R[d.i]], ad = $('.ad9', e); e.style.setProperty('--r', r[1]); $('.re9', e).innerHTML = regleTxt(d.i); e.dataset.e = 'choix';
  if (!d.i) { ad.innerHTML = d.o.map((o, i) => `<div style="--i:${i}">${carte9(o, r)}</div>`).join(''); hyd(ad); $$('.ma9 button', e).forEach(b => b.dataset.a = 'pose9'); } else $$('.ad9 u', e).forEach((u, i) => u.textContent = r[3](d.o[i]));
  $('.ar9', e).innerHTML = `<div class="pl9 a">${d.dir ? rien9(TOUR) : '<i class="vide9"></i>'}</div><div class="pl9 b">${d.dir ? rien9('') : ''}</div>`; SFX.flick(); buzz(1); $$('.ma9 button', e).forEach(b => $('u', b).textContent = r[3](d.m[b.dataset.v]));
  setTimeout(() => { if (D9 === d && d.fini === undefined) d.dir ? dit9(d) : arrive9(d, e); }, 180);
}
const bouge9 = (e, k, o) => { if (!e || !e.animate) return Promise.resolve(); const a = e.animate(k, { ...o, duration: o.duration * (D9 && D9.vite ? .35 : 1) }); return Promise.race([a.finished.catch(() => { }), wait(o.duration + (o.delay || 0) + 250)]); };
function eclat9(x, y, c, n = 16) { const z = $('.du9', sheet); if (!z) return; for (let i = 0; i < n; i++) { const e = document.createElement('i'), a = i / n * 6.28 + Math.random() * .4, v = 90 + Math.random() * 130; e.className = 'ec9'; e.style.cssText = `left:${x}px;top:${y}px;background:${i % 3 ? c : '#fff'}`; z.append(e); e.animate([{ transform: 'translate(-50%,-50%) scale(1.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v}px) rotate(${a * 200}deg) scale(.2)`, opacity: 0 }], { duration: 520 + Math.random() * 260, easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'forwards' }); setTimeout(() => e.remove(), 800); } }
async function pose9(v) { // v = -1 : le temps est écoulé, aucune carte n'est jouée à ta place
  const d = D9, e = $('.du9', sheet); if (!d || !d.t || d.fini !== undefined) return; v = +v; const o = v < 0 ? null : d.m[v]; if (v >= 0 && (!o || d.joue.includes(o))) return; if (!e) { if (!d.dir) return; tableDuel(); return; } const i = d.i, vit = () => D9 === d && d.fini === undefined && e.isConnected;
  d.t = 0; e.dataset.e = 'joue'; d.joue.push(o); const r = REGLES[d.R[i]], ar = $('.ar9', e), b = o && $(`.ma9 [data-v="${v}"]`, e), ga = $('.a', ar), gb = $('.b', ar);
  if (d.dir) { const n = LIEN.hasard(12), c = await sceau9(d.g, i, v, n, moi9()); if (!vit()) return; d.K[i] = v; d.N[i] = n; d.C[i] = c; dis9(d); }
  if (o) {
    const A = b.getBoundingClientRect(); ga.innerHTML = carte9(o, r); hyd(ga); const B = ga.getBoundingClientRect(), q = A.width / Math.max(1, B.width); b.classList.add('parti'); SFX.draw(SK[o.s].g); buzz(1);
    await bouge9(ga, [{ transform: `translate(${A.left + A.width / 2 - B.left - B.width / 2}px,${A.top + A.height / 2 - B.top - B.height / 2}px) scale(${q})` }, { transform: 'translate(0,-16px) scale(1.06)', offset: .8 }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,.7,.3,1)' }); SFX.latch();
  } else { ga.innerHTML = rien9('Trop tard'); SFX.no(); buzz(2); }
  if (!vit()) return; let t; if (d.dir) { const x = await carteLui(d, i); if (!x || !vit()) return; t = x.o; arrive9(d, e); } else { const l = d.o.filter(q => !d.parti || !d.parti.includes(q)); t = Math.random() < .72 ? l.reduce((a, q) => r[2](q) > r[2](a) ? q : a) : pickOf(l); (d.parti = d.parti || []).push(t); }
  await d.tombe; await ral9(i > 2 ? 420 : 240); if (!vit()) return; SFX.turn && SFX.turn(); await bouge9(gb, [{ transform: 'none' }, { transform: 'scale(1.1) rotateY(90deg)' }], { duration: 150, easing: 'ease-in', fill: 'forwards' }); gb.innerHTML = t ? carte9(t, r) : rien9('Trop tard'); const fx = $('.tx b', gb); if (fx) fx.dataset.f = 1; hyd(gb); const mo = t && $$('.ad9>div', e)[d.o.indexOf(t)]; mo && mo.classList.add('parti');
  await bouge9(gb, [{ transform: 'scale(1.1) rotateY(-90deg)' }, { transform: 'none' }], { duration: 190, easing: 'ease-out', fill: 'forwards' }); if (t && SK[t.s].r > 2) SFX.hint(SK[t.s].r);
  await ral9(620); if (!vit()) return; const x = o ? r[2](o) : 0, y = t ? r[2](t) : 0, w = !o && !t ? 0 : !t ? 1 : !o ? -1 : x > y ? 1 : x < y ? -1 : 0, G = w > 0 ? ga : gb, P = w > 0 ? gb : ga, s = w > 0 ? 1 : -1;
  if (w) {
    SFX.heart(); await bouge9(G, [{ transform: 'none' }, { transform: `translateX(${-22 * s}px) scale(1.06) rotate(${-5 * s}deg)` }], { duration: 170, easing: 'ease-out', fill: 'forwards' }); const c = P.getBoundingClientRect(), z = e.getBoundingClientRect(); bouge9(G, [{ transform: `translateX(${-22 * s}px) scale(1.06) rotate(${-5 * s}deg)` }, { transform: `translateX(${46 * s}px) scale(1.16) rotate(${5 * s}deg)`, offset: .35 }, { transform: 'scale(1.1)' }], { duration: 420, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' });
    await ral9(110); SFX.stop(); buzz(2); eclat9(c.left - z.left + c.width / 2, c.top - z.top + c.height / 2, w > 0 ? '#ffd84a' : '#ff6a5c', 20); bouge9(P, [{ transform: 'none', opacity: 1 }, { transform: `translate(${90 * s}px,-40px) rotate(${16 * s}deg)`, opacity: 1, offset: .25 }, { transform: `translate(${190 * s}px,90vh) rotate(${80 * s}deg)`, opacity: 1 }], { duration: 760, easing: 'cubic-bezier(.3,.2,.7,1)', fill: 'forwards' });
    bouge9(ar, [0, 9, -8, 6, -4, 0].map(k => ({ transform: `translate(${k}px,${-k * .6}px)` })), { duration: 300 }); d.s[w > 0 ? 0 : 1]++; const n = $$('.sc9 strong', e)[w > 0 ? 0 : 1]; n.textContent = d.s[w > 0 ? 0 : 1]; n.classList.remove('pop9'); void n.offsetWidth; n.classList.add('pop9'); w > 0 ? SFX.win(Math.min(3, d.s[0])) : SFX.no();
  } else SFX.no();
  $('.re9', e).innerHTML = `<h1 class="tombe9">${w > 0 ? 'Gagné' : w ? 'Perdu' : 'Égalité'}</h1><p>${w ? `${d.s[0]} à ${d.s[1]}` : 'Personne ne marque'}</p>`; await ral9(w ? 980 : 800); if (!vit()) return; i < 4 ? manche9() : finDuel();
}
function caisseDuel() { const v = main9().map(o => price(o)).sort((a, b) => a - b)[2] * .6, l = CASES.filter(c => !c.hidden && c.price && c.price <= v).sort((a, b) => b.price - a.price)[0]; return l || CASE.mistral; }
// fin normale, ou : parti (il abandonne), absent (il ne revient pas), moi (j'abandonne), long (je suis revenu trop tard), coupe (plus de réseau), faux (carte truquée)
function finDuel(r = '') {
  const d = D9; if (!d || d.fini !== undefined) return; const n = esc(d.P.n), nul = r === 'coupe' || r === 'faux' || r && d.i < 0, w = nul ? 0 : r === 'parti' || r === 'absent' ? 1 : r ? -1 : Math.sign(d.s[0] - d.s[1]), joues = d.joue.length, jour = day(); let gain = ''; d.fini = w; d.t = 0; clearInterval(d.tm);
  if (d.dir) { LIEN.occupe(0); if (r === 'absent') { const o = { t: 'x', g: d.g, f: 1 }; garde9(d.g, d.P, o); LIEN.envoie(d.P, o); } else if (!r) dis9(d); }
  if (r && d.i < 0) { SFX.no(); toast(r === 'parti' ? `${d.P.n} est parti` : r === 'absent' ? `${d.P.n} n'est pas venu` : r === 'coupe' ? 'Connexion perdue' : 'Duel annulé'); return pageAmi(d.P.id); }
  if (w > 0) S.st.duel++; if (!r || joues > 2) xp(w > 0 ? 30 : 10);
  if (d.a) { if (w > 0) d.a.w = (d.a.w || 0) + 1; else if (w) d.a.x = (d.a.x || 0) + 1; if (S.duelJ !== jour) { S.duelJ = jour; S.duelN = 0; } if (w > 0 && joues > 2 && d.a.r !== jour && S.duelN < 3) { d.a.r = jour; S.duelN++; const c = caisseDuel(); giveKey(c.id); gain = `Une caisse ${c.n.replace(/^Caisse /, '')} offerte`; } }
  save(); head(); const mes = d.joue.filter(Boolean), top = (w < 0 ? d.o : mes.length ? mes : d.m).reduce((p, q) => prix9(q) > prix9(p) ? q : p), c = w > 0 ? '#1f7a48' : w ? '#8c2b2b' : '#4d5a66', quoi = { parti: `${n} a abandonné`, absent: `${n} n'est pas revenu`, moi: 'Tu as abandonné', long: 'Tu es parti trop longtemps', coupe: 'Connexion perdue', faux: 'Cartes illisibles' }[r];
  show(sheet, `<div class="abs9 pal9 rec9" style="--f:${ech9()};background:${c}"><i class="ry9" style="background:${rayA}"></i>${X('sheet')}${th(top.s + '|' + wearOf(top.f))}<p>${quoi || (d.dir ? 'Contre ' + n : 'Entraînement')}</p><h1 class="saute9">${nul ? 'Annulé' : w > 0 ? 'Victoire' : w ? 'Défaite' : 'Égalité'}</h1>${nul ? '' : `<p class="grand9">${d.s[0]} à ${d.s[1]}</p>`}<p>${gain || (r && joues < 3 ? '' : w > 0 ? '+30 points d\'expérience' : '+10 points d\'expérience')}</p><button class="go9" data-a="duel9" data-v="${d.P.id}"><b>${d.dir && !nul ? 'Revanche' : 'Rejouer'}</b></button><button class="go9 bis9" data-a="${d.dir ? 'ami' : 'amis'}" data-v="${d.P.id}"><b>${d.dir ? 'Retour' : 'Jouer contre un ami'}</b></button></div>`, c);
  if (w > 0) { SFX.win(3); confetti('#ffd84a', 130); buzz(3); } else if (!w) SFX.ok(); else SFX.no();
}
let sortie9 = 0;
Object.assign(ACT, {
  amis: pageAmis, ami: pageAmi, duel9: lanceDuel, pose9(v) { const d = D9; if (!d) return; if (d.i >= 0) return pose9(v); if (d.pret) return; sur9 = +v; const l = S.inv.filter(o => !d.m.includes(o)).map(o => [price(o), o]).sort((a, b) => b[0] - a[0]).slice(0, 120).map(x => x[1]); if (!l.length) return toast('Tu n\'as pas d\'autre arme'); show(sheet, `<div class="fiche9 chx9"><button class="ret9" data-a="table9">${ic('back')}<b>Ta main</b></button><p class="mut">Choisis l'arme qui remplace ${esc(name(d.m[v]))}.</p><div class="grid gap">${l.map(o => card(o, 'change9', `<small>Usure ${float9(o)}</small>`)).join('')}</div></div>`, '#26313c'); },
  table9() { D9 ? tableDuel() : pageAmis(); }, change9(v) { const o = S.inv.find(x => x.i === +v); if (!o || !D9 || D9.pret) return; D9.m[sur9] = o; S.main9 = D9.m.map(x => x.i); save(); SFX.flick(); tableDuel(); },
  debut9() { const d = D9, b = $('.bd9', sheet); if (!d || d.i >= 0) return; if (b) b.remove(); manche9(); }, pret9,
  quitte9() { const d = D9; if (!vrai9()) return close(sheet); if (Date.now() - sortie9 > 2500) { sortie9 = Date.now(); SFX.no(); return toast(d.i < 0 ? 'Touche encore pour quitter' : 'Touche encore pour abandonner'); } sortie9 = 0; quitte9(d); },
  annule9() { const id = AT9 && AT9.id; annule9(); id ? pageAmi(id) : close(sheet); }, releve9() { const d = DP9; if (!d || vrai9()) return; LIEN.envoie(d.P, { t: 'y', g: d.g, e: TARIF }); annule9(); entre9(d.id, d.g, d.j); },
  refuse9() { const d = DP9; if (!d) return; REF9.set(d.g, 1); LIEN.envoie(d.P, { t: 'n', g: d.g, r: 0 }); range9(); },
  previens9() { partage({}, `${pseudo9(S.nom) || 'Ton ami'} t'attend sur Caisse noire pour un duel en direct !`); },
  inviter() { if (sansNom()) return; S.inv9 = 1; save(); branche9(); partage({}, `${pseudo9(S.nom)} t'invite sur Caisse noire. Compare tes armes et affronte-moi en direct !`); },
  async coller() { let t = ''; try { t = await navigator.clipboard.readText(); } catch (e) { } if (trouve9(t)) return void accueille(t); show(sheet, `<div class="fiche9 amis9">${X('sheet')}<h1 class="ttl gros9">Coller un lien</h1><p class="mut">${t ? 'Le texte copié n\'est pas un lien d\'ami. ' : ''}Copie le lien envoyé par ton ami, puis colle-le ici.</p><textarea class="zone9 gap" id="zone9" rows="6" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Colle le lien ici"></textarea><button class="go9 gap" data-a="lire9"><b>Ajouter</b></button></div>`, '#2566a8'); },
  lire9() { accueille($('#zone9').value); }, accepte() { const a = ajoute9(); if (!a) return; SFX.ok(); pageAmi(ami9(a).id); },
  async verslapp() { const u = adresse9() + '#a=' + attend9.c; try { await navigator.clipboard.writeText(u); } catch (e) { return toast('Copie le lien depuis ton message'); } SFX.ok(); show(sheet, `<div class="abs9 pal9 rec9" style="--f:${ech9()};background:#2566a8">${X('sheet')}<h1>Copié</h1><p>Ouvre Caisse noire depuis ton écran d'accueil.<br>Va dans Jeux, puis Amis.<br>Touche « Coller un lien ».</p></div>`, '#2566a8'); },
  voir9(v) { const o = String(v)[0] === 'a' ? voisin9 && voisin9.it.find(x => x.i === v) : S.inv.find(x => x.i === +v); if (o) toast(`${name(o)}, ${WEAR[wearOf(o.f)].n}, ${float9(o)}`); },
  oublie(v) { const b = $('[data-a=oublie]', sheet); if (b && !b.dataset.s) { b.dataset.s = 1; b.textContent = 'Retirer pour de bon ?'; return setTimeout(() => { if (b.isConnected) { delete b.dataset.s; b.textContent = 'Retirer'; } }, 3000); } bloque9(+v); S.amis = amis().filter(a => ami9(a).id !== +v); save(); LIEN.sujets(); pageAmis(); }
});
document.addEventListener('input', e => { if (e.target.id === 'nom9') { S.nom = pseudo9(e.target.value); save(); } });
document.addEventListener('keydown', e => { if (e.target.id === 'nom9' && e.key === 'Enter') e.target.blur(); });
// toucher l'écran pendant qu'une carte se joue accélère la manche
document.addEventListener('pointerdown', e => { if (D9 && D9.i >= 0 && !D9.t && e.target.closest('.du9')) { const d = D9; d.vite = 1; clearTimeout(d.vT); d.vT = setTimeout(() => d.vite = 0, 900); } }, { passive: true });
// lien ouvert : on attend que le jeu soit prêt et qu'aucun autre écran ne soit affiché
function lien9() { const c = trouve9(location.hash.startsWith('#a=') ? location.hash : 'x'); if (location.hash.startsWith('#a=')) history.replaceState(null, '', location.pathname + location.search); if (!c) return; let n = 0; const t = setInterval(() => { if ($('.boot') || !window.SCENE || !sheet.hidden || !over.hidden || busy || SCENE.mode === 'open') { if (++n > 1500) clearInterval(t); return; } clearInterval(t); accueille('#a=' + c); }, 400); }
addEventListener('hashchange', lien9); lien9();
