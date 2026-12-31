// Succès, vitrine, journal des tirages, statistiques, caisse d'accessoires, promo du jour, recherche.
S.log = S.log || []; S.hist = S.hist || []; S.vit = S.vit || []; S.ach = S.ach || {}; if (S.ach.Compteur) { S.ach[ST] = 1; delete S.ach.Compteur; } // succès renommé en V41

// ---------- journal et courbe de fortune ----------
const fortune = () => S.coins + S.inv.reduce((a, o) => a + price(o), 0);
function releve() { const d = day(), l = S.hist[S.hist.length - 1], v = Math.round(fortune()); if (l && l[0] === d) l[1] = v; else S.hist.push([d, v]); if (S.hist.length > 30) S.hist.shift(); }
const gain0 = gain;
gain = o => { gain0(o); S.log.unshift({ s: o.s, f: o.f, p: o.p, x: o.x, t: Date.now() }); if (S.log.length > 60) S.log.length = 60; releve(); setTimeout(annonceSucces, 1800); };

// ---------- succès ----------
const own = f => S.inv.some(f), nb = r => S.st.rar[r] || 0;
const ACH = [
  ['Premier scan', 'Ouvre 1 caisse', () => S.st.open, 1, 20], ['Habitué', 'Ouvre 25 caisses', () => S.st.open, 25, 100], ['Déballeur', 'Ouvre 100 caisses', () => S.st.open, 100, 300], ['Machine', 'Ouvre 500 caisses', () => S.st.open, 500, 1500],
  ['Du violet', 'Obtiens 5 objets de qualité Limitée', () => nb(1), 5, 60], ['Rose bonbon', 'Obtiens un objet de qualité Classifiée', () => nb(2), 1, 100], ['Alerte rouge', 'Obtiens un objet de qualité Secrète', () => nb(3), 1, 300], ['Le doré', 'Obtiens un objet spécial rare', () => nb(4), 1, 1000], ['Collection dorée', 'Obtiens 5 objets spéciaux rares', () => nb(4), 5, 3000],
  ['Sorti d\'usine', 'Possède un skin quasi parfait (usure sous 0,01)', () => own(o => o.f < .01) ? 1 : 0, 1, 500], ['Vétéran du terrain', 'Possède un skin usure au-dessus de 0,9', () => own(o => o.f > .9) ? 1 : 0, 1, 150], [ST, 'Possède 5 armes ' + ST, () => S.inv.filter(o => o.x).length, 5, 250],
  ['Arsenal', 'Garde 50 objets', () => S.inv.length, 50, 200], ['Entrepôt', 'Garde 200 objets', () => S.inv.length, 200, 800],
  ['Commerçant', 'Vends 50 objets', () => S.st.sell, 50, 150], ['Grossiste', 'Vends 500 objets', () => S.st.sell, 500, 800],
  ['Notaire', 'Signe 5 contrats', () => S.st.contract, 5, 300], ['Pari tenu', 'Réussis 10 upgrades', () => S.st.upg, 10, 300], ['Démineur', 'Gagne 20 jeux de mise', () => S.st.bomb, 20, 300], ['Duelliste', 'Gagne 10 duels', () => S.st.duel, 10, 300],
  ['Mille dollars', 'Aie 1 000 $ en poche', () => S.coins / 20, 1000, 200], ['Coffre-fort', 'Aie 10 000 $ en poche', () => S.coins / 20, 10000, 1000],
  ['Grosse prise', 'Trouve un objet à 500 $', () => S.st.best ? S.st.best.v / 20 : 0, 500, 400], ['Curieux', 'Vois 100 skins différents', () => Object.keys(S.seen).length, 100, 500], ['Global', 'Atteins le rang The Global Elite', () => rankIx() === ELO.length - 1 ? 1 : 0, 1, 5000]
].map(([n, d, f, g, r]) => ({ n, d, f, g, r: r * 20 }));
const achDone = a => a.f() >= a.g, aPrendre = () => ACH.filter(a => achDone(a) && !S.ach[a.n]);
const annonces = new Set(aPrendre().map(a => a.n));
function annonceSucces() { if (busy) return; const a = aPrendre().find(x => !annonces.has(x.n)); if (a) { annonces.add(a.n); toast(`Succès débloqué : ${a.n}`); SFX.ok(); if (tab === 'case' && over.hidden && sheet.hidden) draw(1); } }
function succes() {
  const l = [...ACH].sort((a, b) => (achDone(b) && !S.ach[b.n]) - (achDone(a) && !S.ach[a.n]) || !!S.ach[a.n] - !!S.ach[b.n]);
  show(sheet, `${X('sheet')}<h1 class="ttl">Succès</h1><p class="mut">${Object.keys(S.ach).length} sur ${ACH.length} récupérés</p><div class="achl">${l.map(a => { const v = Math.min(a.g, a.f()), ok = achDone(a), pris = S.ach[a.n]; return `<div class="ach${pris ? ' pris' : ok ? ' ok' : ''}"><div><b>${a.n}</b><small>${a.d}</small><i><u style="width:${v / a.g * 100}%"></u></i></div>${ok && !pris ? `<button class="btn go" data-a="achget" data-v="${esc_(a.n)}">+${usd(a.r)}</button>` : `<em>${pris ? 'Pris' : usd(a.r)}</em>`}</div>`; }).join('')}</div>`);
}

// ---------- vitrine ----------
const vitrine = () => { S.vit = S.vit.filter(i => S.inv.some(o => o.i === i)); return S.vit.length ? S.vit.map(find => S.inv.find(o => o.i === find)) : [...S.inv].sort((a, b) => price(b) - price(a)).slice(0, 6); };
function vitSheet() {
  const l = vitrine();
  show(sheet, `${X('sheet')}<h1 class="ttl">Ma vitrine</h1><p class="mut">${l.length ? `${S.vit.length ? 'Ton choix' : 'Tes plus belles pièces'} · ${usd(l.reduce((a, o) => a + price(o), 0))}` : 'Ouvre des caisses pour remplir ta vitrine.'}</p><div class="podiums">${l.map(o => `<button data-a="v3open" data-v="${o.i}" class="podium" style="--c:${RAR[SK[o.s].r].c}">${thumb(o)}<b>${GUNS[SK[o.s].g]}</b><small>${SK[o.s].n}</small></button>`).join('')}</div>${S.inv.length ? '<button class="btn w gap" data-a="vitpick">Choisir mes 6 pièces</button>' : ''}`);
}
const thumb = o => `<img src="${OWNIMG[SK[o.s].g] || render(o.s + '|' + wearOf(o.f))}" alt="">`;
function vitPick() {
  const l = [...S.inv].sort((a, b) => price(b) - price(a)).slice(0, 60);
  show(sheet, `${X('sheet')}<h2>Choisis jusqu'à 6 pièces</h2><p class="mut">${S.vit.length} choisie${S.vit.length > 1 ? 's' : ''}</p><div class="podiums">${l.map(o => `<button data-a="vittog" data-v="${o.i}" class="podium${S.vit.includes(o.i) ? ' on' : ''}" style="--c:${RAR[SK[o.s].r].c}" aria-pressed="${S.vit.includes(o.i)}">${thumb(o)}<b>${GUNS[SK[o.s].g]}</b><small>${usd(price(o))}</small></button>`).join('')}</div><button class="btn go stick" data-a="vit">Valider</button>`);
}

// ---------- journal ----------
function journal() {
  show(sheet, `${X('sheet')}<h1 class="ttl">Journal des tirages</h1><p class="mut">Tes ${S.log.length} derniers objets obtenus.</p><div class="achl">${S.log.map(o => `<div class="ach teinte" style="--c:${RAR[SK[o.s].r].c}"><div><b>${name(o)}</b><small>${WEAR[wearOf(o.f)].n} · ${new Date(o.t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small></div><em>${usd(price(o))}</em></div>`).join('') || '<p class="mut">Rien pour l\'instant.</p>'}</div>`);
}

// ---------- statistiques ----------
function courbe() {
  const h = S.hist.length > 1 ? S.hist : [[0, 0], ...S.hist]; if (h.length < 2) return '';
  const v = h.map(x => x[1]), lo = Math.min(...v), hi = Math.max(...v), pts = v.map((p, i) => `${i / (v.length - 1) * 300},${90 - (p - lo) / (hi - lo || 1) * 80}`).join(' ');
  return `<svg class="courbe" viewBox="0 0 300 100" preserveAspectRatio="none" role="img" aria-label="Fortune sur les derniers jours"><polygon points="0,100 ${pts} 300,100" fill="#8fe07f22"/><polyline points="${pts}" fill="none" stroke="#8fe07f" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`;
}
function stats() {
  releve(); const tot = S.st.rar.reduce((a, b) => a + b, 0);
  show(sheet, `${X('sheet')}<h1 class="ttl">Statistiques</h1><p class="mut">Fortune (argent et skins)</p><h2>${usd(fortune())}</h2>${courbe()}<dl><dt>Caisses ouvertes</dt><dd>${nf(S.st.open)}</dd><dt>Dépensé</dt><dd>${usd(S.st.spent)}</dd><dt>Gagné en ventes et jeux</dt><dd>${usd(S.st.won)}</dd><dt>Plus belle prise</dt><dd>${S.st.best ? `${GUNS[SK[S.st.best.s].g]} ${SK[S.st.best.s].n}, ${usd(S.st.best.v)}` : 'aucune'}</dd></dl><h3>Ce que tu as tiré</h3><div class="odds">${RAR.map((r, i) => `<div style="--c:${r.c}"><span>${r.n}</span><i style="width:${nb(i) ? Math.max(1.5, nb(i) / tot * 100) : 0}%"></i><span>${nf(nb(i))}</span></div>`).join('')}</div>`);
}

// ---------- caisse d'accessoires : stickers et porte-bonheurs ----------
const ACCPRIX = 40; // 2 $
function accSheet(res) {
  const st = Object.entries(S.stk).filter(x => x[1] > 0), ch = Object.entries(S.ch).filter(x => x[1] > 0);
  show(sheet, `${X('sheet')}<h1 class="ttl">Accessoires</h1><p class="mut">Un sticker ou un porte-bonheur à coller sur tes armes.</p><div class="accwin${res ? ' pop' : ''}" style="--c:${res ? res.c : '#2d3844'}">${res ? `<img src="${render(res.k)}" alt=""><b>${res.n}</b>` : '<span>?</span>'}</div><button class="btn go w tall gap" data-a="accopen" ${S.coins < ACCPRIX ? 'disabled' : ''}>Ouvrir<small>${usd(ACCPRIX)}</small></button><h3 class="gap">Ta réserve</h3><div class="grid">${st.map(([id, n]) => `<div class="it tile" style="--c:${STKC[+id.slice(-1)]}">${th('stk|' + id)}<b>${stkName(id)}</b><small>×${n}</small></div>`).join('')}${ch.map(([id, n]) => `<div class="it tile" style="--c:${CHARMS[id][1]}">${th('charm|' + id)}<b>${CHARMS[id][0]}</b><small>×${n}</small></div>`).join('') || (st.length ? '' : '<p class="mut">Vide pour l\'instant.</p>')}</div>`);
}
function accOpen() {
  if (S.coins < ACCPRIX) { SFX.no(); return toast('Pas assez d’argent.'); } S.coins -= ACCPRIX; S.st.spent += ACCPRIX;
  let r; if (Math.random() < .7) { const id = rollStk(); addTo(S.stk, id); const t = +id.slice(-1); r = { k: 'stk|' + id, n: stkName(id), c: STKC[t], t }; }
  else { const id = pickOf(Object.keys(CHARMS)); addTo(S.ch, id); r = { k: 'charm|' + id, n: CHARMS[id][0], c: CHARMS[id][1], t: 1 }; }
  save(); head(); SFX.win(Math.min(4, r.t + 1)); buzz(2); if (r.t > 1) confetti(r.c, 90); accSheet(r);
}

// ---------- recherche dans l'inventaire ----------
let cherche = '';
const simple = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function filtrer() { const q = simple(cherche); $$('.grid .it', main).forEach(e => e.hidden = q && !simple(e.textContent).includes(q)); }
const inv0 = VIEW.inv;
VIEW.inv = () => { inv0(); const g = $('.grid', main); if (!g || invSeg !== 'mine') return; g.insertAdjacentHTML('beforebegin', `<input id="cherche" type="search" placeholder="Chercher une arme ou un skin" aria-label="Chercher" value="${esc_(cherche)}">`); filtrer(); };
document.addEventListener('input', e => { if (e.target.id === 'cherche') { cherche = e.target.value; filtrer(); } });

// ---------- raccourcis et promo sur l'écran des caisses ----------
const IC = { succes: 'M8 4h8v5a4 4 0 0 1-8 0zM8 5H4v2a3 3 0 0 0 4 3M16 5h4v2a3 3 0 0 1-4 3M12 13v4M8 20h8', vit: 'M4 20h16M6 20v-5h12v5M12 4l2.2 4.4 4.8.7-3.5 3.3', acc: 'M12 3l2.5 6 6.5.5-5 4.3 1.6 6.2L12 16.6 6.4 20l1.6-6.2-5-4.3 6.5-.5z', journal: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4', stats: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-7' };
const tuiles = () => `<div class="tuiles">${[['succes', 'Succès'], ['vit', 'Vitrine'], ['acc', 'Accessoires'], ['journal', 'Journal'], ['stats', 'Stats']].map(([k, n]) => `<button data-a="${k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>${n}${k === 'succes' && aPrendre().length ? `<span>${aPrendre().length}</span>` : ''}</button>`).join('')}</div>`;
const nextBox = () => { const l = Object.keys(LOCK).filter(lockLeft).sort((a, b) => LOCK[a] - LOCK[b])[0]; if (!l) return ''; const from = Math.max(0, ...Object.values(LOCK).filter(v => v <= S.st.open)); return `<button class="promo next" data-a="case" data-v="${l}">${th('case|' + l)}<span><b>Prochaine : ${CASE[l].n}</b><small>encore ${lockLeft(l)} ouverture${lockLeft(l) > 1 ? 's' : ''}</small><i><u style="width:${(S.st.open - from) / (LOCK[l] - from) * 100}%"></u></i></span></button>`; };
const result0 = result;
result = (got, cid, free) => { result0(got, cid, free); if (!cid) return; const n = S.st.open - got.length, c = Object.keys(LOCK).find(k => LOCK[k] > n && LOCK[k] <= S.st.open); if (c) setTimeout(() => { toast(`Nouvelle caisse débloquée : ${CASE[c].n}`); SFX.unlock(); confetti('#8fe07f', 120); }, 2400); };
const promoBox = () => { const c = CASE[promoId()]; if (!promoLeft()) return ''; return `<button class="promo" data-a="case" data-v="${c.id}" style="--c:${c.k}">${th('case|' + c.id)}<span><b>Promo du jour : ${c.n}</b><small><s>${usd(c.price)}</s> ${usd(boxPrice(c.id))}, encore ${promoLeft()} aujourd'hui</small></span></button>`; };
const case0 = VIEW.case;
VIEW.case = () => { case0(); const b = $('.rankbox', main); if (b) b.insertAdjacentHTML('beforebegin', tuiles() + nextBox() + promoBox()); };

// ---------- albums : un par caisse, les manquants en silhouette ----------
const PRIME = [5, 10, 15, 25, 40]; // étoiles pour une rareté complète
let album = null;
const vus = l => l.filter(s => S.seen[s]).length;
const primeDue = c => RAR.some((r, i) => c.items[i].length && !S.pal[c.id + i] && vus(c.items[i]) === c.items[i].length) || !S.done[c.id] && vus(c.items.flat()) === c.items.flat().length;
function albums() {
  const tout = CASES.flatMap(c => c.items.flat());
  return `<div class="row sp gap"><h2>${vus(tout)} sur ${tout.length}</h2><small>skins découverts</small></div><div class="bar"><i style="width:${vus(tout) / tout.length * 100}%"></i></div><div class="albums">${CASES.map(c => { const l = c.items.flat(), n = vus(l); return `<button data-a="album" data-v="${c.id}" style="--c:${c.k}">${th('case|' + c.id)}<b>${c.n.replace(/^(Caisse|Collection) /, '')}</b><small>${n} sur ${l.length}</small><i><u style="width:${n / l.length * 100}%"></u></i>${primeDue(c) ? '<em class="dot"></em>' : ''}</button>`; }).join('')}</div>`;
}
function pageAlbum() {
  const c = CASE[album], l = c.items.flat(), n = vus(l);
  return `<div class="row gtop"><button class="btn" data-a="album" data-v="" aria-label="Tous les albums">${ic('back')}</button><h2>${c.n}</h2></div><div class="row sp"><small>${n} sur ${l.length} découverts</small></div><div class="bar"><i style="width:${n / l.length * 100}%"></i></div>${n === l.length && !S.done[c.id] ? `<button class="btn go gap" style="width:100%" data-a="dex" data-v="${c.id}">Album complet : prendre 25 étoiles</button>` : ''}${[4, 3, 2, 1, 0].filter(i => c.items[i].length).map(i => { const a = c.items[i], k = vus(a), plein = k === a.length; return `<div class="rang" style="--c:${RAR[i].c}"><b>${RAR[i].n}</b><small>${k} sur ${a.length}</small>${S.pal[c.id + i] ? '<em>Récompense prise</em>' : plein ? `<button class="btn go" data-a="albumprime" data-v="${i}">${ic('star')}${PRIME[i]}</button>` : `<em>${ic('star')}${PRIME[i]} si complet</em>`}</div><div class="grid">${a.map(s => `<button class="it r${i} ${S.seen[s] ? '' : 'manque'}" style="--c:${RAR[i].c}" data-a="albumvoir" data-v="${s}">${th(s + '|0')}<b>${GUNS[SK[s].g]}</b><small>${SK[s].n}</small></button>`).join('')}</div>`; }).join('')}`;
}
function albumVoir(sid) {
  const k = SK[sid], c = CASE[k.c], l = S.inv.filter(o => o.s === sid).sort((a, b) => price(b) - price(a)); if (l.length) return inspect(l[0]);
  const p = c.hidden ? 0 : RAR[k.r].p / c.items[k.r].length * 100, lk = lockLeft(c.id);
  show(sheet, `${X('sheet')}<div class="fiche${S.seen[sid] ? '' : ' manque'}">${th(sid + '|0')}</div><div class="drop"><span class="tag" style="--c:${RAR[k.r].c}">${RAR[k.r].n}</span><h2>${name({ s: sid })}</h2><small>${S.seen[sid] ? 'Déjà obtenu, plus en stock.' : 'Pas encore découvert.'}</small></div><div class="pan"><dl><dt>Se trouve dans</dt><dd>${c.hidden ? 'Terminal du courtier' : c.n}</dd>${p ? `<dt>Chance par ouverture</dt><dd>${p.toLocaleString('fr-FR', { maximumFractionDigits: p < 1 ? 3 : 2 })} %</dd>` : ''}${lk ? `<dt>Caisse débloquée dans</dt><dd>${lk} ouvertures</dd>` : ''}</dl></div>${c.hidden ? '' : `<button class="btn go gap tall" style="width:100%" data-a="albumcaisse" data-v="${c.id}">Aller à la caisse</button>`}`, RAR[k.r].c);
}
const inv1 = VIEW.inv;
VIEW.inv = () => { if (invSeg !== 'dex') return inv1(); main.innerHTML = seg('invseg', invSeg, [['mine', 'Mes objets'], ['dex', 'Collection']]) + (album ? pageAlbum() : albums()); };
DOT.inv = () => CASES.some(primeDue);
const invseg0 = ACT.invseg;
Object.assign(ACT, {
  invseg(v) { album = null; invseg0(v); }, album(v) { album = v || null; draw(); }, albumvoir: albumVoir,
  albumprime(v) { const c = CASE[album], i = +v; if (!c || S.pal[c.id + i] || vus(c.items[i]) !== c.items[i].length) return; S.pal[c.id + i] = 1; S.stars += PRIME[i]; save(); head(); SFX.sell(); confetti(RAR[i].c, 90); toast(`+${PRIME[i]} étoiles`); draw(1); },
  albumcaisse(v) { sheet.hidden = true; sheet.innerHTML = ''; tab = 'case'; cur = v; setBg(v); draw(); }
});

// ---------- doublons : on garde le plus cher de chaque skin, jamais un rare ni un objet personnalisé ----------
function doublons() {
  const eu = new Set(); return [...S.inv].sort((a, b) => price(b) - price(a)).filter(o => { if (!eu.has(o.s)) { eu.add(o.s); return false; } return !prot(o) && SK[o.s].r < 3 && !o.x && !o.n && !o.h && !(o.k || []).some(Boolean); });
}
function doublonsSheet() {
  const l = doublons(); if (!l.length) return toast('Aucun doublon à vendre.');
  show(sheet, `${X('sheet')}<h2>Vendre les doublons</h2><p class="mut">Tu gardes le plus cher de chaque skin. Les objets de qualité Secrète, spéciaux rares et ${ST}, renommés, décorés, protégés ou équipés restent aussi.</p><button class="btn go gap tall" style="width:100%" data-a="doubvendre">Vendre ${l.length} objet${l.length > 1 ? 's' : ''}<small>${usd(l.reduce((a, o) => a + price(o), 0))}</small></button><div class="grid">${l.slice(0, 90).map(o => card(o, 'none')).join('')}</div>`);
}
const inv2 = VIEW.inv;
VIEW.inv = () => { inv2(); if (invSeg !== 'mine' || sel) return; const n = doublons().length, g = $('#cherche', main); if (n && g) g.insertAdjacentHTML('beforebegin', `<button class="btn gap" style="width:100%" data-a="doub">Vendre les doublons (${n})</button>`); };

// ---------- contrat : les objets se fondent en un seul ----------
const csign0 = ACT.csign;
Object.assign(ACT, {
  doub: doublonsSheet,
  doubvendre() { const l = doublons(); if (!l.length) return; const t = sell(l.map(o => o.i)); save(); SFX.sell(); toast(`${l.length} doublons vendus, +${usd(t)}`); head(); close(sheet); },
  async csign() {
    const l = S.inv.filter(o => cSel.includes(o.i)); if (l.length !== cNeed(cRar) || busy) return; busy = true; over._back = null;
    show(over, `<p class="big cap">Signature du contrat</p><div class="fusion" style="--c:${RAR[cRar + 1].c}">${l.map((o, i) => `<span style="--a:${i / l.length}turn;--d:${i * .06}s">${th(o.s + '|' + wearOf(o.f))}</span>`).join('')}<i></i></div>`, RAR[cRar + 1].c);
    l.forEach((o, i) => setTimeout(() => SFX.tick(i / l.length), i * 110)); setTimeout(() => SFX.hint(Math.max(2, cRar + 1)), 900);
    await wait(S.fast ? 80 : 2000); busy = false; csign0();
  }
});

// ---------- gros tirages : éclat et secousse ----------
const scan0 = showScan;
showScan = async (p, sweep) => { await scan0(p, sweep); const r = SK[p.o.s].r; if (!sweep || r < 2 || over.hidden) return; const x = $('.xray.top', over) || $('.xray', over); if (x) { x.classList.add('eclat'); if (r > 2) x.classList.add('secoue'); } if (r > 2) { confetti(RAR[r].c, r === 4 ? 190 : 100); buzz(3); } };

Object.assign(ACT, {
  succes, vit: vitSheet, vitpick: vitPick, journal, stats, acc: () => accSheet(), accopen: accOpen,
  vittog(v) { v = +v; if (S.vit.includes(v)) S.vit = S.vit.filter(i => i !== v); else if (S.vit.length < 6) S.vit.push(v); else return toast('Six pièces au maximum.'); save(); const y = sheet.scrollTop; vitPick(); sheet.scrollTop = y; },
  achget(v) { const a = ACH.find(x => x.n === v); if (!a || S.ach[v] || !achDone(a)) return; S.ach[v] = 1; S.coins += a.r; S.stars += 1; save(); head(); SFX.sell(); confetti('#ffd23e', 70); toast(`+${usd(a.r)} et 1 étoile`); const y = sheet.scrollTop; succes(); sheet.scrollTop = y; }
});
releve(); save();
if (tab === 'case' && !busy && over.hidden && sheet.hidden && !$('.boot')) draw(1);
