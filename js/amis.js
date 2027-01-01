// Amis : on s'ajoute par un lien, on compare ses armes, on se défie à la carte la mieux choisie.
// Aucun serveur : le lien contient le pseudo et les plus belles armes, rien d'autre. Ce qui suit le # n'est jamais envoyé au site.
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
  const nom = new TextEncoder().encode(pseudo9(S.nom) || 'Joueur'), l = vitrine9(); u8(1); u32(moi9()); u8((plus.defi ? 1 : 0) | (plus.res ? 2 : 0)); vi(S.lv); vi(S.st.open); vi(S.inv.length); vi(Object.keys(S.seen).length); vi(S.inv.reduce((a, o) => a + price(o), 0)); u8(nom.length); nom.forEach(u8); u8(l.length);
  for (const o of l) { const h = hash(o.s) & 0xffffff, f = Math.round(Math.min(1, Math.max(0, o.f)) * FQ); u8(h >> 16); u8(h >> 8); u8(h); u8(f >> 12); u8(f >> 4); u8((f & 15) << 4 | (o.p >> 6 & 15)); u8((o.p & 63) << 2 | (o.x ? 1 : 0)); }
  if (plus.defi) { u32(plus.defi.g); for (const o of plus.defi.m) { const i = l.indexOf(o); u8(i < 0 ? 255 : i); } } if (plus.res) { u32(plus.res.g); u8(plus.res.a << 4 | plus.res.b); }
  const c = crc9(b, b.length); u8(c >> 8); u8(c); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function lisCode(t) { // renvoie le profil, ou null si le lien est coupé ou trafiqué
  try {
    const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')), n = s.length - 2; if (n < 20 || n > 900) return null; const b = Uint8Array.from(s, c => c.charCodeAt(0)); if (crc9(b, n) !== (b[n] << 8 | b[n + 1])) return null;
    let i = 0; const u8 = () => { if (i >= n) throw 0; return b[i++]; }, u32 = () => (u8() * 16777216 + (u8() << 16 | u8() << 8 | u8())), vi = () => { let v = 0, m = 1, c; do { c = u8(); v += (c & 127) * m; m *= 128; if (m > 1e17) throw 0; } while (c & 128); return v; };
    if (u8() !== 1) return null; const P = { id: u32() }, d = u8(); P.lv = vi(); P.op = vi(); P.nb = vi(); P.vu = vi(); P.val = vi(); const k = u8(); if (k > 60) return null; const nom = []; for (let j = 0; j < k; j++) nom.push(u8()); P.n = pseudo9(new TextDecoder().decode(new Uint8Array(nom))) || 'Joueur'; P.it = []; const tous = [];
    for (let q = u8(); q > 0; q--) { const h = u8() << 16 | u8() << 8 | u8(), f1 = u8() << 12 | u8() << 4, c = u8(), e = u8(), sid = sidDe(h), o = sid ? { i: 'a' + tous.length, s: sid, f: Math.min(.999999, (f1 | c >> 4) / FQ), p: Math.min(999, (c & 15) << 6 | e >> 2), x: e & 1 && SK[sid].g !== 'gloves' ? 1 : 0 } : null; tous.push(o); if (o) P.it.push(o); }
    if (d & 1) { const g = u32(), m = [0, 1, 2, 3, 4].map(() => tous[u8()]); if (m.every(Boolean) && new Set(m).size === 5) P.defi = { g, m }; } if (d & 2) { const g = u32(), c = u8(); P.res = { g, a: Math.min(5, c >> 4), b: Math.min(5, c & 15) }; }
    return P;
  } catch (e) { return null; }
}
const LU9 = new Map(), ami9 = a => { const c = a && typeof a.c === 'string' ? a.c : ''; if (!LU9.has(c)) { if (LU9.size > 80) LU9.clear(); LU9.set(c, lisCode(c)); } return LU9.get(c); };
const adresse9 = () => location.origin + location.pathname.replace(/index\.html$/, ''), lienDe = plus => adresse9() + '#a=' + codeDe(plus), trouve9 = t => { const m = /(?:#a=|^\s*)([\w-]{40,1400})/.exec(String(t || '')); return m && m[1]; };
const CAMI = ['#c2342e', '#6b7a1e', '#2f8f4e', '#b57c0c', '#7a3fb0', '#c2557f', '#22848a', '#a6572a'], teinteA = id => CAMI[id % CAMI.length], rond9 = (n, c, z = '') => `<i class="rond9 ${z}" style="background:${c}">${esc([...n][0].toUpperCase())}</i>`, moiN = () => pseudo9(S.nom) || 'Toi';
const dAmis = () => Array.isArray(S.amis) && S.amis.some(a => a && a.df);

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
  const l = amis(), a = l.find(x => ami9(x).id === P.id), fait = g => (S.duels9 || []).includes(g); if (a) { a.c = c; if (P.defi && !fait(P.defi.g)) a.df = 1; else if (P.defi) delete a.df; }
  let r = ''; if (P.res && a && !fait(-P.res.g)) { S.duels9 = [-P.res.g, ...(S.duels9 || [])].slice(0, 60); if (P.res.a > P.res.b) a.x = (a.x || 0) + 1; else if (P.res.a < P.res.b) a.w = (a.w || 0) + 1; r = P.res.a > P.res.b ? 'perdu' : P.res.a < P.res.b ? 'gagné' : 'égal'; } save();
  const top = main9(P.it, null)[0], n = esc(P.n), k = teinteA(P.id), img = top ? th(top.s + '|' + wearOf(top.f)) : `<img src="${render('case|mistral')}" alt="">`, ecran = (p, h, q, b) => show(sheet, `<div class="abs9 pal9 rec9" style="--f:${ech9()};background:${k}"><i class="ry9" style="background:${rayA}"></i>${X('sheet')}${img}<p>${p}</p><h1 style="font-size:min(calc(92px*var(--f)),${Math.round(1500 / Math.max(7, h.length)) / 10}vw)">${h}</h1><p>${q}</p>${b}${iosWeb() ? '<button class="go9 bis9" data-a="verslapp"><b>J\'ai l\'appli : copier le lien</b></button>' : ''}</div>`, k);
  attend9 = { c, id: P.id }; const jeton = `data-v="${P.id}"`; SFX.up(); buzz(2);
  if (r) ecran(`${n} a relevé ton défi`, r === 'égal' ? 'Égalité' : r === 'gagné' ? 'Gagné' : 'Perdu', `${P.res.b} à ${P.res.a}`, `<button class="go9" data-a="duel9" ${jeton}><b>Revanche</b></button>`);
  else if (P.defi && a && !a.df) { toast(`Tu as déjà joué ce défi de ${P.n}`); ACT.ami(P.id); }
  else ecran(P.defi ? 'Un défi de' : a ? 'Inventaire à jour' : 'Un ami t\'invite', n, `${usd(P.val)} d'armes, niveau ${nf(P.lv)}`, (P.defi ? `<button class="go9" data-a="accepte" data-v="1"><b>Relever le défi</b></button>` : `<button class="go9" data-a="accepte" data-v="0"><b>${a ? 'Comparer' : 'Ajouter'}</b></button>`) );
  return true;
}
let attend9 = null; const ech9 = () => Math.min(1.15, Math.max(.62, Math.min(innerHeight / 860, innerWidth / 400))).toFixed(3), rayA = 'repeating-conic-gradient(from 0deg,#fff0 0deg,#ffffff24 5deg,#ffffff24 11deg,#fff0 16deg,#fff0 24deg)';
function ajoute9() { const { c, id } = attend9 || {}, P = c && lisCode(c); if (!P) return null; const l = amis(); let a = l.find(x => ami9(x).id === id); if (!a) { if (l.length >= AMI_MAX) { toast(`${AMI_MAX} amis au maximum : retires-en un`); return null; } a = { c, w: 0, x: 0 }; l.unshift(a); S.amis = l; if (P.defi) a.df = 1; } save(); return a; }

// ---------- pages ----------
const bilan9 = a => a.w || a.x ? `${a.w || 0} gagné${a.w > 1 ? 's' : ''}, ${a.x || 0} perdu${a.x > 1 ? 's' : ''}` : 'Aucun duel encore';
function pageAmis() {
  const l = amis(), vieux = $('#nom9') && document.activeElement === $('#nom9');
  show(sheet, `<div data-re="amis" class="fiche9 amis9">${X('sheet')}<h1 class="ttl gros9">Amis</h1><label for="nom9">Ton pseudo</label><input id="nom9" maxlength="14" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Écris-le ici" value="${esc(pseudo9(S.nom))}"><div class="duo9"><button data-a="inviter">${ic('envoi')}Inviter</button><button data-a="coller">${ic('colle')}Coller un lien</button></div><div class="lis9 gap">${l.map(a => { const P = ami9(a); return `<button class="li9 am9" data-a="ami" data-v="${P.id}" style="--c:${teinteA(P.id)}">${rond9(P.n, '#ffffff2b')}<span><b>${esc(P.n)}</b><small>${a.df ? 'Te lance un défi !' : `${usd(P.val)} d'armes. ${bilan9(a)}`}</small></span>${a.df ? '<i class="dot"></i>' : ''}</button>`; }).join('')}<button class="li9 am9" data-a="duel9" data-v="0" style="--c:#4d5a66">${ic('duel')}<span><b>S'entraîner</b><small>Un duel contre un joueur simulé</small></span></button></div>${l.length ? '' : '<p class="mut gap">Envoie ton lien à un ami. Il t\'envoie le sien, tu le copies, puis tu touches « Coller un lien ».</p>'}</div>`, '#2566a8'); if (vieux) $('#nom9').focus();
}
const ligneS = (n, a, b, f) => `<div class="vs9"><b class="${a > b ? 'g' : ''}">${f(a)}</b><small>${n}</small><b class="${b > a ? 'g' : ''}">${f(b)}</b></div>`;
function pageAmi(id) {
  const a = amis().find(x => ami9(x).id === +id); if (!a) return pageAmis(); const P = ami9(a), k = teinteA(P.id), n = esc(P.n), M = meilleurs(), T = {}; for (const o of P.it) { const s = slotOf(o); if (!T[s] || price(o) > price(T[s])) T[s] = o; }
  let g = 0, p = 0; const cote = (o, w) => o ? `<button class="${w ? 'g' : ''}" data-a="voir9" data-v="${o.i}">${th(o.s + '|' + wearOf(o.f))}<small>${esc(SK[o.s].n)}</small><b>${usd(price(o))}</b></button>` : '<span><small>Rien</small></span>', rang = SLOTS.filter(s => M[s] || T[s]).map(s => { const x = M[s] ? price(M[s]) : 0, y = T[s] ? price(T[s]) : 0; if (x > y) g++; else if (y > x) p++; return [Math.max(x, y), `<div class="face9">${cote(M[s], x > y)}<h3>${slotName(s)}</h3>${cote(T[s], y > x)}</div>`]; }).sort((x, y) => y[0] - x[0]);
  show(sheet, `<div data-re="ami" data-rv="${P.id}" class="fiche9 amis9" style="--a:${k}">${X('sheet')}<div class="tetes9"><div>${rond9(moiN(), '#3f86e0', 'gr')}<b>${esc(moiN())}</b></div><strong>${g}<i></i>${p}</strong><div>${rond9(P.n, k, 'gr')}<b>${n}</b></div></div><p class="sous9">${g === p ? 'Vous êtes à égalité' : g > p ? `Tu as la meilleure arme sur ${g} emplacement${g > 1 ? 's' : ''}` : `${n} a la meilleure arme sur ${p} emplacement${p > 1 ? 's' : ''}`}</p>
<button class="go9 gap" data-a="duel9" data-v="${P.id}"><b>${a.df ? 'Relever son défi' : 'Duel'}</b></button><p class="sous9">${bilan9(a)}</p>${ligneS('Valeur', S.inv.reduce((q, o) => q + price(o), 0), P.val, usd)}${ligneS('Objets', S.inv.length, P.nb, nf)}${ligneS('Collection', Object.keys(S.seen).length, P.vu, nf)}${ligneS('Caisses', S.st.open, P.op, nf)}${ligneS('Niveau', S.lv, P.lv, nf)}<div class="gap">${rang.map(x => x[1]).join('')}</div><div class="duo9 gap"><button data-a="inviter">${ic('envoi')}Envoyer mon lien</button><button data-a="oublie" data-v="${P.id}">Retirer</button></div></div>`, k); voisin9 = P;
}
let voisin9 = null, sur9 = 0;

// ---------- le duel : cinq cartes chacun, cinq manches, une règle par manche ----------
const float9 = o => o.f.toFixed(4).replace('.', ','), REGLES = [
  ['La plus chère', '#1f7a48', o => price(o), o => usd(price(o))], ['La plus neuve', '#1f63a8', o => -o.f, float9], ['La plus usée', '#94501c', o => o.f, float9],
  ['La moins chère', '#77389f', o => -price(o), o => usd(price(o))], ['La plus rare', '#a8740c', o => SK[o.s].r, o => RAR[SK[o.s].r].n], ['Le plus gros motif', '#a83256', o => o.p, o => 'n° ' + o.p]];
const regles9 = g => { const R = rng(g), l = REGLES.map((_, i) => i); for (let i = 5; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l.slice(0, 5); };
let D9 = null; const ral9 = ms => wait(D9 && D9.vite ? ms * .3 : ms), carte9 = (o, r, x = '') => { const k = SK[o.s]; return `<div class="ca9" style="--c:${RAR[k.r].c}">${th(o.s + '|' + wearOf(o.f))}${o.x ? `<em>${ST}</em>` : ''}<b>${GUNS[k.g]}</b><u>${r ? r[3](o) : usd(price(o))}</u>${x}</div>`; };
// adversaire simulé : des armes proches des tiennes
function pantin9() { const m = main9(), v = m.map(price), it = v.map((p, i) => ({ ...(near(Math.max(4, p * rnd(.7, 1.35))) || make(KEYS[0])), i: 'a' + i })); it[1].f = +rnd(0, .05).toFixed(6); it[2].f = +Math.min(SK[it[2].s].max * .99, rnd(.5, .95)).toFixed(6); const b = pickOf([...BOTS, ...EXTRA]); return { id: 0, n: b[0], it, c: b[1] }; }
function lanceDuel(id) {
  if (busy) return; if (S.inv.length < 5) { SFX.no(); toast(`Il te faut 5 armes : encore ${5 - S.inv.length} à trouver`); return; } const a = +id ? amis().find(x => ami9(x).id === +id) : null, P = a ? ami9(a) : +id ? null : pantin9(); if (!P) return pageAmis();
  const defi = a && a.df && P.defi; if (!defi && P.it.length < 5) { SFX.no(); return toast(`${P.n} n'a pas encore 5 armes`); }
  const g = defi ? defi.g : Math.floor(Math.random() * 4294967295) + 1; D9 = { a, P, k: a ? teinteA(P.id) : '#4d5a66', defi: defi || null, g, R: regles9(g), m: main9(), o: defi ? [...defi.m] : main9(P.it, null), i: -1, s: [0, 0], joue: [], t: 0 }; if (!defi) { const q = Math.random; D9.o.sort(() => q() - .5); } tableDuel();
}
function tableDuel() {
  const d = D9; show(sheet, `<div class="du9" style="--f:${ech9()};--r:#26313c">${X('sheet')}<div class="sc9"><div>${rond9(moiN(), '#3f86e0')}<b>${esc(moiN())}</b><strong>0</strong></div><div><strong>0</strong><b>${esc(d.P.n)}</b>${rond9(d.P.n, d.k)}</div></div><div class="dos9">${d.o.map(() => '<i></i>').join('')}</div><div class="re9"><h1>Ta main</h1><p>Touche une carte pour la changer. Tu ne perds jamais tes armes.</p></div><div class="ar9"></div><div class="ma9">${d.m.map((o, i) => `<button data-a="pose9" data-v="${i}" style="--i:${i}">${carte9(o)}</button>`).join('')}</div><div class="bd9"><button class="go9" data-a="debut9"><b>Jouer</b></button></div></div>`, '#26313c');
}
const regleTxt = i => { const d = D9, r = REGLES[d.R[i]], s = d.R[i + 1]; return `<h1 class="tombe9">${r[0]}<br>gagne</h1><p>${s === undefined ? 'Dernière carte' : 'Ensuite : ' + REGLES[s][0].toLowerCase()}</p>`; };
function manche9() {
  const d = D9, e = $('.du9', sheet); if (!e) return; d.i++; d.t = 1; const r = REGLES[d.R[d.i]]; e.style.setProperty('--r', r[1]); $('.re9', e).innerHTML = regleTxt(d.i); $('.ar9', e).innerHTML = '<div class="pl9 a"><i class="vide9"></i></div><div class="pl9 b"><div class="ca9 dosc"></div></div>'; SFX.flick(); buzz(1); const dos = $$('.dos9 i:not(.parti)', e).pop(); dos && dos.classList.add('parti'); bouge9($('.ar9 .b', e), [{ transform: 'translateY(-70vh) rotate(-24deg)' }, { transform: 'none' }], { duration: 340, delay: 160, easing: 'cubic-bezier(.3,.9,.4,1.1)', fill: 'backwards' }).then(() => D9 === d && e.isConnected && SFX.latch());
  $$('.ma9 button', e).forEach(b => { const o = d.m[b.dataset.v]; if (!d.joue.includes(o)) $('u', b).textContent = r[3](o); }); e.dataset.e = 'choix';
  if (d.i === 4) setTimeout(() => { if (D9 === d && d.t) { const b = $('.ma9 button:not(.parti)', sheet); b && pose9(b.dataset.v); } }, 1300);
}
const bouge9 = (e, k, o) => { if (!e || !e.animate) return Promise.resolve(); const a = e.animate(k, { ...o, duration: o.duration * (D9 && D9.vite ? .35 : 1) }); return Promise.race([a.finished.catch(() => { }), wait(o.duration + (o.delay || 0) + 250)]); };
function eclat9(x, y, c, n = 16) { const z = $('.du9', sheet); if (!z) return; for (let i = 0; i < n; i++) { const e = document.createElement('i'), a = i / n * 6.28 + Math.random() * .4, v = 90 + Math.random() * 130; e.className = 'ec9'; e.style.cssText = `left:${x}px;top:${y}px;background:${i % 3 ? c : '#fff'}`; z.append(e); const q = e.animate([{ transform: 'translate(-50%,-50%) scale(1.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v}px) rotate(${a * 200}deg) scale(.2)`, opacity: 0 }], { duration: 520 + Math.random() * 260, easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'forwards' }); setTimeout(() => e.remove(), 800); } }
async function pose9(v) {
  const d = D9, e = $('.du9', sheet); if (!d || !e || !d.t) return; const o = d.m[v]; if (!o || d.joue.includes(o)) return; d.t = 0; e.dataset.e = 'joue'; d.joue.push(o); const r = REGLES[d.R[d.i]], ar = $('.ar9', e), b = $(`.ma9 [data-v="${v}"]`, e);
  // la carte adverse : celle du défi reçu, sinon la meilleure trois fois sur quatre
  let t; if (d.defi) t = d.o[d.i]; else { const l = d.o.filter(Boolean); t = Math.random() < .72 ? l.reduce((a, q) => r[2](q) > r[2](a) ? q : a) : pickOf(l); } if (!d.defi) d.o[d.o.indexOf(t)] = null;
  const A = b.getBoundingClientRect(), ga = $('.a', ar), gb = $('.b', ar); ga.innerHTML = carte9(o, r); hyd(ga); const B = ga.getBoundingClientRect(); b.classList.add('parti'); SFX.draw(SK[o.s].g); buzz(1);
  const q = A.width / Math.max(1, B.width); await bouge9(ga, [{ transform: `translate(${A.left + A.width / 2 - B.left - B.width / 2}px,${A.top + A.height / 2 - B.top - B.height / 2}px) scale(${q})` }, { transform: 'translate(0,-16px) scale(1.06)', offset: .8 }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,.7,.3,1)' });
  SFX.latch(); if (D9 !== d) return; await ral9(d.i > 2 ? 420 : 240);
  if (D9 !== d || !e.isConnected) return; SFX.turn && SFX.turn(); await bouge9(gb, [{ transform: 'none' }, { transform: 'scale(1.1) rotateY(90deg)' }], { duration: 150, easing: 'ease-in', fill: 'forwards' }); gb.innerHTML = carte9(t, r); hyd(gb); await bouge9(gb, [{ transform: 'scale(1.1) rotateY(-90deg)' }, { transform: 'none' }], { duration: 190, easing: 'ease-out', fill: 'forwards' }); if (SK[t.s].r > 2) SFX.hint(SK[t.s].r);
  await ral9(620); if (D9 !== d || !e.isConnected) return; const x = r[2](o), y = r[2](t), w = x > y ? 1 : x < y ? -1 : 0, G = w > 0 ? ga : gb, P = w > 0 ? gb : ga, s = w > 0 ? 1 : -1;
  if (w) {
    SFX.heart(); await bouge9(G, [{ transform: 'none' }, { transform: `translateX(${-22 * s}px) scale(1.06) rotate(${-5 * s}deg)` }], { duration: 170, easing: 'ease-out', fill: 'forwards' }); const c = P.getBoundingClientRect(), z = e.getBoundingClientRect(); bouge9(G, [{ transform: `translateX(${-22 * s}px) scale(1.06) rotate(${-5 * s}deg)` }, { transform: `translateX(${46 * s}px) scale(1.16) rotate(${5 * s}deg)`, offset: .35 }, { transform: 'scale(1.1)' }], { duration: 420, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' });
    await ral9(110); SFX.stop(); buzz(2); eclat9(c.left - z.left + c.width / 2, c.top - z.top + c.height / 2, w > 0 ? '#ffd84a' : '#ff6a5c', 20); bouge9(P, [{ transform: 'none', opacity: 1 }, { transform: `translate(${90 * s}px,-40px) rotate(${16 * s}deg)`, opacity: 1, offset: .25 }, { transform: `translate(${190 * s}px,90vh) rotate(${80 * s}deg)`, opacity: 1 }], { duration: 760, easing: 'cubic-bezier(.3,.2,.7,1)', fill: 'forwards' });
    bouge9($('.ar9', e), [0, 9, -8, 6, -4, 0].map(k => ({ transform: `translate(${k}px,${-k * .6}px)` })), { duration: 300 }); d.s[w > 0 ? 0 : 1]++; const n = $$('.sc9 strong', e)[w > 0 ? 0 : 1]; n.textContent = d.s[w > 0 ? 0 : 1]; n.classList.remove('pop9'); void n.offsetWidth; n.classList.add('pop9'); w > 0 ? SFX.win(Math.min(3, d.s[0])) : SFX.no();
  } else { SFX.no(); }
  $('.re9', e).innerHTML = `<h1 class="tombe9">${w > 0 ? 'Gagné' : w ? 'Perdu' : 'Égalité'}</h1><p>${w ? `${d.s[0]} à ${d.s[1]}` : 'Personne ne marque'}</p>`; await ral9(w ? 980 : 800); if (D9 !== d || !e.isConnected) return; d.i < 4 ? manche9() : finDuel();
}
function caisseDuel() { const v = main9().map(price).sort((a, b) => a - b)[2] * .6, l = CASES.filter(c => !c.hidden && c.price && c.price <= v).sort((a, b) => b.price - a.price)[0]; return l || CASE.mistral; }
function finDuel() {
  const d = D9, [a, b] = d.s, w = a > b ? 1 : a < b ? -1 : 0, n = esc(d.P.n), jour = day(); let gain = ''; if (w > 0) S.st.duel++; xp(w > 0 ? 30 : 10);
  if (d.a) { if (w > 0) d.a.w = (d.a.w || 0) + 1; else if (w) d.a.x = (d.a.x || 0) + 1; if (S.duelJ !== jour) { S.duelJ = jour; S.duelN = 0; } if (w > 0 && d.a.r !== jour && S.duelN < 3) { d.a.r = jour; S.duelN++; const c = caisseDuel(); giveKey(c.id); gain = `Une caisse ${c.n.replace(/^Caisse /, '')} offerte`; } if (d.defi) { delete d.a.df; S.duels9 = [d.g, ...(S.duels9 || [])].slice(0, 60); } }
  save(); head(); const top = w < 0 ? d.defi ? d.defi.m[4] : main9(d.P.it, null)[0] : d.joue.reduce((p, q) => price(q) > price(p) ? q : p), c = w > 0 ? '#1f7a48' : w ? '#8c2b2b' : '#4d5a66'; d.fini = w;
  const envoi = d.a ? d.defi ? `Envoyer le résultat` : `Défier ${n}` : 'Inviter un ami';
  show(sheet, `<div class="abs9 pal9 rec9" style="--f:${ech9()};background:${c}"><i class="ry9" style="background:${rayA}"></i>${X('sheet')}${th(top.s + '|' + wearOf(top.f))}<p>${d.a ? 'Contre ' + n : 'Entraînement contre ' + n}</p><h1 class="saute9">${w > 0 ? 'Victoire' : w ? 'Défaite' : 'Égalité'}</h1><p class="grand9">${a} à ${b}</p><p>${gain || (w > 0 ? '+30 points d\'expérience' : '+10 points d\'expérience')}</p><button class="go9" data-a="${d.a ? 'envoie9' : 'amis'}"><b>${envoi}</b></button><button class="go9 bis9" data-a="duel9" data-v="${d.a ? d.P.id : 0}"><b>Rejouer</b></button></div>`, c);
  if (w > 0) { SFX.win(3); confetti('#ffd84a', 130); buzz(3); } else if (!w) SFX.ok(); else SFX.no();
}
Object.assign(ACT, {
  amis: pageAmis, ami: pageAmi, duel9: lanceDuel, pose9(v) { const d = D9; if (!d) return; if (d.i >= 0) return pose9(v); sur9 = +v; const l = S.inv.filter(o => !d.m.includes(o)).map(o => [price(o), o]).sort((a, b) => b[0] - a[0]).slice(0, 120).map(x => x[1]); if (!l.length) return toast('Tu n\'as pas d\'autre arme'); show(sheet, `<div class="fiche9"><button class="ret9" data-a="table9">${ic('back')}<b>Ta main</b></button><p class="mut">Choisis l'arme qui remplace ${esc(name(d.m[v]))}.</p><div class="grid gap">${l.map(o => card(o, 'change9', `<small>Usure ${float9(o)}</small>`)).join('')}</div></div>`, '#26313c'); },
  table9() { D9 ? tableDuel() : pageAmis(); }, change9(v) { const o = S.inv.find(x => x.i === +v); if (!o || !D9) return; D9.m[sur9] = o; S.main9 = D9.m.map(x => x.i); save(); SFX.flick(); tableDuel(); },
  debut9() { const d = D9, b = $('.bd9', sheet); if (!d || d.i >= 0) return; if (b) b.remove(); $('.du9', sheet).dataset.e = 'choix'; manche9(); },
  inviter() { if (!sansNom()) partage({}, `${pseudo9(S.nom)} t'invite sur Caisse noire. Compare tes armes et fais un duel !`); },
  envoie9() { const d = D9; if (!d || !d.a) return; if (!pseudo9(S.nom)) { toast('Écris d\'abord ton pseudo'); return pageAmis(); } const n = pseudo9(S.nom); d.defi ? partage({ res: { g: d.g, a: d.s[0], b: d.s[1] } }, d.s[0] > d.s[1] ? `${n} a gagné ton défi ${d.s[0]} à ${d.s[1]} sur Caisse noire !` : `${n} a relevé ton défi sur Caisse noire : ${d.s[0]} à ${d.s[1]}.`) : partage({ defi: { g: d.g, m: d.joue } }, `${n} te lance un défi sur Caisse noire : 5 armes, 5 manches.`); },
  async coller() { let t = ''; try { t = await navigator.clipboard.readText(); } catch (e) { } if (trouve9(t)) return void accueille(t); show(sheet, `<div class="fiche9 amis9">${X('sheet')}<h1 class="ttl gros9">Coller un lien</h1><p class="mut">${t ? 'Le texte copié n\'est pas un lien d\'ami. ' : ''}Copie le lien envoyé par ton ami, puis colle-le ici.</p><textarea class="zone9 gap" id="zone9" rows="6" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Colle le lien ici"></textarea><button class="go9 gap" data-a="lire9"><b>Ajouter</b></button></div>`, '#2566a8'); },
  lire9() { accueille($('#zone9').value); }, accepte(v) { const a = ajoute9(); if (!a) return; const P = ami9(a); SFX.ok(); v === '1' && a.df ? S.inv.length < 5 ? (toast(`Il te faut 5 armes : encore ${5 - S.inv.length} à trouver`), pageAmi(P.id)) : lanceDuel(P.id) : pageAmi(P.id); },
  async verslapp() { const u = adresse9() + '#a=' + attend9.c; try { await navigator.clipboard.writeText(u); } catch (e) { return toast('Copie le lien depuis ton message'); } SFX.ok(); show(sheet, `<div class="abs9 pal9 rec9" style="--f:${ech9()};background:#2566a8">${X('sheet')}<h1>Copié</h1><p>Ouvre Caisse noire depuis ton écran d'accueil.<br>Va dans Jeux, puis Amis.<br>Touche « Coller un lien ».</p></div>`, '#2566a8'); },
  voir9(v) { const o = String(v)[0] === 'a' ? voisin9 && voisin9.it.find(x => x.i === v) : S.inv.find(x => x.i === +v); if (o) toast(`${name(o)}, ${WEAR[wearOf(o.f)].n}, ${float9(o)}`); },
  oublie(v) { const b = $('[data-a=oublie]', sheet); if (b && !b.dataset.s) { b.dataset.s = 1; b.textContent = 'Retirer pour de bon ?'; return setTimeout(() => { if (b.isConnected) { delete b.dataset.s; b.textContent = 'Retirer'; } }, 3000); } S.amis = amis().filter(a => ami9(a).id !== +v); save(); pageAmis(); }
});
document.addEventListener('input', e => { if (e.target.id === 'nom9') { S.nom = pseudo9(e.target.value); save(); } });
document.addEventListener('keydown', e => { if (e.target.id === 'nom9' && e.key === 'Enter') e.target.blur(); });
// toucher l'écran pendant qu'une carte se joue accélère la manche
document.addEventListener('pointerdown', e => { if (D9 && D9.i >= 0 && !D9.t && e.target.closest('.du9')) { const d = D9; d.vite = 1; clearTimeout(d.vT); d.vT = setTimeout(() => d.vite = 0, 900); } }, { passive: true });
// lien ouvert : on attend que le jeu soit prêt et qu'aucun autre écran ne soit affiché
function lien9() { const c = trouve9(location.hash.startsWith('#a=') ? location.hash : 'x'); if (location.hash.startsWith('#a=')) history.replaceState(null, '', location.pathname + location.search); if (!c) return; let n = 0; const t = setInterval(() => { if ($('.boot') || !window.SCENE || !sheet.hidden || !over.hidden || busy || SCENE.mode === 'open') { if (++n > 1500) clearInterval(t); return; } clearInterval(t); accueille('#a=' + c); }, 400); }
addEventListener('hashchange', lien9); lien9();
