// Cœur du jeu : sauvegarde, prix, tirages, sons. Aucun affichage ici.
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const KEY = 'caisse-noire-1', fresh = () => ({ v: 1, eco: 2, rev: 0, scans: {}, log: [], hist: [], vit: [], ach: {}, promoD: 0, promoN: 0, mk: {}, mkOn: '', pal: {}, coins: 1000, stars: 3, xp: 0, lv: 1, inv: [], uid: 1, tap: 0, auto: 0, crit: 0, cap: 0, box: { mistral: 3, bitume: 1 }, key: { mistral: 3, bitume: 1 }, eq: {}, stk: {}, op: null, trd: [], offers: null, pack: 0, packL: null, wheel: 0, streak: 0, medal: 0, px: 0, pt: [], pity: 0, q: null, ms: {}, sp: 1, sellb: 0, hap: 1, seen: {}, ch: {}, claim: {}, done: {}, bought: [], free: 0, term: null, hold: 0, last: Date.now(), snd: 1, fast: 0, st: { open: 0, sell: 0, contract: 0, upg: 0, click: 0, bomb: 0, duel: 0, trade: 0, ops: 0, stick: 0, jack: 0, kills: 0, spent: 0, won: 0, best: null, rar: [0, 0, 0, 0, 0] } });
const valid = o => o && o.v === 1 && Array.isArray(o.inv) && Number.isFinite(o.coins);
// avant la V47 (eco 2), les objets rares valaient plus cher : ceux déjà obtenus gardent leur ancien prix (e: 1), et les caisses offertes qui ont baissé sont remboursées
const garde47 = s => { const g = o => { const k = o && SK[o.s]; if (k && k.b0 > k.base) o.e = 1; }; s.inv.forEach(g); for (const p of [s.scan, ...Object.values(s.scans || {})]) if (p) { g(p.o); (p.l || []).forEach(g); } for (const [c, v] of [['gants', 63131], ['lames', 133218], ['canif', 47316]]) { const n = Math.floor(s.box && s.box[c]); if (n > 0) s.coins += n * (v - CASE[c].price); } s.eco = 2; };
// une partie venue d'une version plus récente : les armes encore inconnues ici attendent dans `loin` et reviennent après la mise à jour
const merge = o => { const f = fresh(), s = { ...f, ...o, st: { ...f.st, ...o.st } }; const tout = [...s.inv, ...(Array.isArray(s.loin) ? s.loin : [])]; s.inv = tout.filter(i => SK[i.s]); s.loin = tout.filter(i => !SK[i.s]).slice(0, 600); if (!s.loin.length) delete s.loin; const bon = p => p && CASE[p.c] && p.o && (p.l || [p.o]).every(o => o && SK[o.s]), l = s.scans || {}; s.scans = {}; for (const c in l) if (bon(l[c])) s.scans[c] = l[c]; if (!bon(s.scan)) delete s.scan; else if (s.ouv === 1) { s.scans[s.scan.c] = s.scan; delete s.scan; } for (const k in s.eq) if (!s.inv.some(o => o.i === s.eq[k])) delete s.eq[k]; if (!(o.eco >= 2)) garde47(s); return s; };
const ecrit = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } }, litL = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lis = (t, r = -1) => { try { const o = JSON.parse(t || 'null'); return valid(o) && (o.rev || 0) > r ? merge(o) : null; } catch (e) { return null; } }; // null : vide, abîmée, ou pas plus récente que r
let S = lis(litL(KEY)), hadLocal = !!S, cT = 0; S = S || fresh(); const revLu = S.rev;
// Tout reste dans l'appareil : la partie, une deuxième copie de secours, une copie par jour et les sons personnels
let dbP; const idb = () => dbP = dbP || new Promise((ok, no) => { const q = indexedDB.open('caisse-noire-2', 1); q.onupgradeneeded = () => q.result.createObjectStore('k'); q.onsuccess = () => { q.result.onclose = () => { dbP = 0; }; ok(q.result); }; q.onerror = () => { dbP = 0; no(q.error); }; });
const dbFait = (mode, f) => idb().then(d => new Promise((ok, no) => { const t = d.transaction('k', mode), q = f(t.objectStore('k')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }));
const dbDo = (mode, f) => dbFait(mode, f).catch(e => { if (!e || e.name !== 'InvalidStateError') throw e; dbP = 0; return dbFait(mode, f); }); // le téléphone a fermé la base pendant la veille : on la rouvre
const dbGet = k => dbDo('readonly', s => s.get(k)), dbSet = (k, v) => dbDo('readwrite', s => s.put(v, k)), dbDel = k => dbDo('readwrite', s => s.delete(k));
// Sur Android, l'appli installée et l'onglet de Chrome partagent la même mémoire. Une seule fenêtre écrit : la dernière regardée. Une autre qui revient relit d'abord la partie, sinon elle remettrait sa vieille version par-dessus.
const MOI = Math.random().toString(36).slice(2), QUI = KEY + '-qui'; let tenue = 0, doute = 0, attend = false, ailleurs = () => { }; // tenue : 0 pas encore regardée, 1 c'est elle qui écrit, 2 une autre a pris la main
let surL = false, surD = false; // mémoire pleine : si mon nom n'a pas pu s'écrire, l'ancien nom lu ne veut rien dire
const prend = () => { tenue = 1; ecrit(QUI, MOI); surL = litL(QUI) === MOI; surD = false; dbSet('qui', MOI).then(() => { surD = true; }, () => { }); }, perd = () => { if (tenue === 2) return; tenue = 2; clearTimeout(cT); cT = 0; if (!document.hidden) ailleurs(); };
const aMoi = () => { if (!surL) return true; const q = litL(QUI); if (!q) ecrit(QUI, MOI); return !q || q === MOI; };
let parti9 = 0; const recharge = () => { tenue = 2; if (!parti9++) location.reload(); return false; };
async function reprend() { // vrai : rien n'a bougé, on continue ; sinon la page se recharge avec la bonne partie
  if (tenue === 2) return recharge(); doute++; let q; try { q = await Promise.race([dbGet('qui'), new Promise(r => setTimeout(r, 700))]); } catch (e) { } doute--;
  if (tenue === 0) { if (lis(litL(KEY), revLu)) return recharge(); prend(); } else if (tenue === 2 || !aMoi() || surD && q && q !== MOI) return recharge();
  if (attend && !doute) { attend = false; save(); } return true;
}
if (!document.hidden) prend();
addEventListener('storage', e => { if (e.key === QUI && e.newValue && e.newValue !== MOI && tenue === 1) perd(); });
addEventListener('pageshow', e => { if (e.persisted) reprend(); });
addEventListener('pointerdown', () => { if (tenue !== 1) reprend(); }, { passive: true, capture: true });
// tant que la copie de secours n'a pas été relue, rien ne l'écrase
let relue = false; const copy2 = () => { clearTimeout(cT); cT = 0; if (tenue !== 1) return; if (!relue) { cT = setTimeout(copy2, 2000); return; } return dbSet('save9', JSON.stringify(S)).catch(() => { }); };
function save() { S.rev++; if (tenue === 1 && !doute && !aMoi()) perd(); if (tenue !== 1 || doute) { attend = true; return; } ecrit(KEY, JSON.stringify(S)); if (!cT) cT = setTimeout(copy2, 4000); }
// une copie par jour, et une avant tout remplacement : cinq au plus, à reprendre depuis le profil
const copies = async () => { try { return await dbGet('copies') || []; } catch (e) { return []; } };
async function jalon(force, s = S) {
  if (tenue !== 1 || !s.st.open) return; const k = { t: Date.now(), n: s.st.open, o: s.inv.length, c: s.coins, j: JSON.stringify(s) }, l = await copies(), d = l[0];
  if (d && (!force && Math.abs(k.t - d.t) < 7.2e7 || d.n === k.n && d.o === k.o && d.c === k.c)) return; try { await dbSet('copies', [k, ...l].slice(0, 5)); } catch (e) { }
}
const borne9 = p => Promise.race([p, new Promise(r => setTimeout(r, 1500))]); // une mémoire qui ne répond plus ne bloque pas le jeu
let change9 = () => { }, delie9 = () => { }; // la sauvegarde en ligne (ligne.js) suit les remplacements
async function remplace(o, mot, apres = change9, doux = 0) { await borne9(jalon(!doux)); const r = S.rev; S = o; S.rev = Math.max(r, o.rev || 0) + 1; save(); await borne9(copy2()); apres(); try { sessionStorage.setItem('maj', mot); } catch (e) { } recharge(); }
async function linkCopy(onLoad) { // la partie enregistrée a disparu, est abîmée ou en retard : la copie de secours prend le relais
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); } catch (e) { }
  let b = null; for (const k of ['save9', 'save']) try { b = lis(await dbGet(k), b ? b.rev : hadLocal ? revLu : 0) || b; } catch (e) { }
  if (!b && !hadLocal) for (const c of await copies()) if (b = lis(c.j)) break;
  if (b && S.rev - revLu < 200) { const r = S.rev; S = b; S.rev = Math.max(r, b.rev) + 1; hadLocal = true; save(); onLoad(); } relue = true; jalon();
}
// la partie tient dans un lien : elle passe d'une autre appli à Chrome sans rien envoyer sur internet (ce qui suit le # reste dans le téléphone)
const passe9 = async (d, F) => new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new F('gzip'))).arrayBuffer());
const partieCode = async s => { let d = new TextEncoder().encode(JSON.stringify(s)), p = 'b', t = ''; if (window.CompressionStream) { d = await passe9(d, CompressionStream); p = 'z'; } for (let i = 0; i < d.length; i += 32768) t += String.fromCharCode(...d.subarray(i, i + 32768)); return p + btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const propre9 = d => { const t = JSON.stringify(JSON.parse(d, (k, v) => typeof v === 'string' ? v.replace(/[<>"`&]/g, '') : v)); return /[<>`]/.test(t) ? null : lis(t); }; // une partie venue d'ailleurs peut être de n'importe qui : aucun code ne passe
const partieLit = async c => { let d = Uint8Array.from(atob(c.slice(1).replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0)); if (c[0] === 'z') d = await passe9(d, DecompressionStream); return propre9(new TextDecoder().decode(d)); };
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pickOf = a => a[Math.floor(Math.random() * a.length)];
const wearOf = f => WEAR.findIndex(w => f < w.max), nf = n => Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g, ' ');
// argent : dollars fictifs, 20 unités internes valent 1 $
const NF9 = [0, 2].map(d => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d })), usd = n => { const v = n / 20; return NF9[Math.abs(v) >= 1000 ? 0 : 1].format(v).replace(/\u202f/g, '\u00a0') + '\u00a0$'; }, usdV = n => (n / 20).toFixed(2), unUsd = t => Math.round((parseFloat(String(t).replace(',', '.')) || 0) * 20), perMin = g => usd(g * 60) + '/min';
const day = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
const trend = (id, d = day()) => { const h = hash(id) % 1000 / 159; return 1 + .11 * Math.sin(h + d * .37) + .07 * Math.sin(h * 3 + d * 1.13) + .03 * Math.sin(h * 7 + d * 2.9); };
function price(o, d) { const k = SK[o.s], w = WEAR[wearOf(o.f)].m; let p = (o.e ? Math.max(k.base, k.b0) : k.base) * w * (o.x ? 1.6 : 1) * trend(o.s, d); if (o.f < .01) p *= 1.25; if (k.st === 'heat') p *= .7 + blueShare(o.p) ** 3 * 5; return Math.max(1, Math.round(p)); }
const ST = 'StatTrak™', name = o => { const k = SK[o.s], q = [k.r === 4 && '★', o.x && ST].filter(Boolean).join(' '); return `${GUNS[k.g]}${q && ` (${q})`}\u00a0| ${k.n}`; }; // écriture officielle : Karambit (★ StatTrak™) | Dégradé
const rollFloat = max => Math.min(.999999, usure(Math.random()) * max);
function make(sid, f, x) { const k = SK[sid]; return { i: S.uid++, s: sid, f: +(f ?? rollFloat(k.max)).toFixed(6), p: Math.floor(rnd(1000)), x: x ?? (k.g !== 'gloves' && Math.random() < .1 ? 1 : 0) }; }
function rollRar(w = RAR.map(r => r.p)) { let r = rnd(w.reduce((a, b) => a + b)); for (let i = 0; i < w.length; i++) if ((r -= w[i]) < 0) return i; return 0; }
function rollCase(cid) { const w = CASE[cid].w; if (w) return make(pickOf(CASE[cid].items[rollRar(w)])); S.pity++; S.or9 = (S.or9 || 0) + 1; let r = S.or9 >= OR9 ? 4 : rollRar(); if (S.pity >= PITY) r = Math.max(r, 2); if (r > 1) S.pity = 0; if (r > 3) S.or9 = 0; return make(pickOf(CASE[cid].items[r])); } // malchance bornée : voir PITY et OR9
const roll = (cid, w) => make(pickOf(CASE[cid].items[rollRar(w)]));
const CAP = 500, sature = (n = 1) => S.inv.length + n > CAP && (SFX.no(), toast('Inventaire plein : vends quelques objets.'), true), addTo = (m, k, n = 1) => { m[k] = (m[k] || 0) + n; };
// équipement : chaque objet équipé rapporte de l'argent par seconde
const KNIVES = ['karambit', 'butterfly', 'm9', 'bowie', 'stiletto', 'kukri'], slotOf = o => KNIVES.includes(SK[o.s].g) ? 'knife' : SK[o.s].g, SLOTS = ['knife', 'gloves', 'ak', 'm4', 'm4s', 'awp', 'ssg', 'glock', 'usp', 'deagle', 'mp9', 'mac', 'p90', 'nova', 'famas', 'aug', 'ump', 'p250', 'galil', 'sg553', 'mp7', 'g3sg1', 'duals', 'negev', 'p2000', 'fiveseven', 'cz75', 'r8', 'tec9', 'zeus', 'mag7', 'scie', 'xm1014', 'mp5', 'bizon', 'm249', 'scar20'], slotName = s => s === 'knife' ? 'Couteau' : GUNS[s];
const isEq = o => S.eq[slotOf(o)] === o.i, prot = o => !!(o.l || isEq(o));
const stkBonus = o => (o.k || []).reduce((a, id) => a + (id ? [.02, .04, .08, .15][+id.slice(-1)] : 0), 0);
const itemGain = o => price(o) ** .55 * .02 * (1 + (o.h ? .1 : 0) + stkBonus(o)) * (o.x ? 1.15 : 1);
const kit = () => SLOTS.map(s => S.inv.find(o => o.i === S.eq[s])).filter(Boolean);
function setBonus(l = kit()) { const m = {}; l.forEach(o => addTo(m, SK[o.s].c)); const [c, n] = Object.entries(m).sort((a, b) => b[1] - a[1])[0] || ['', 0]; return { c, n, b: n >= 9 ? .6 : n >= 6 ? .3 : n >= 3 ? .1 : 0 }; }
// un emplacement vide est tenu à moitié prix par le meilleur objet libre : l'inventaire rapporte même sans rien équiper
const kitGain = () => { const l = kit(), pris = new Set(l.map(slotOf)), libre = {}; for (const o of S.inv) { const s = slotOf(o); if (!pris.has(s)) libre[s] = Math.max(libre[s] || 0, itemGain(o)); } return (l.reduce((a, o) => a + itemGain(o), 0) * (1 + setBonus(l).b) + Object.values(libre).reduce((a, g) => a + g, 0) / 2) * (1 + S.medal * .1); };
// la meilleure arme d'un emplacement est la plus chère ; à prix égal, celle qui rapporte le plus
const meilleurs = () => { const b = {}; for (const o of S.inv) { const s = slotOf(o), c = b[s]; if (!c || price(o) > price(c) || price(o) === price(c) && itemGain(o) > itemGain(c)) b[s] = o; } return b; };
const aEquiper = (b = meilleurs()) => SLOTS.filter(s => { if (!b[s] || isEq(b[s])) return false; const e = S.inv.find(o => o.i === S.eq[s]); return !e || price(b[s]) > price(e); });
function bestKit() { const b = meilleurs(), l = aEquiper(b); for (const s of l) S.eq[s] = b[s].i; return l; }
const OPS = [['Reconnaissance', 5, 40, 1, 1], ['Escorte', 30, 160, 3, 2], ['Opération de nuit', 240, 800, 8, 5]], opGain = (k, g) => Math.round(OPS[k][2] + g * OPS[k][1] * 60 * ABS_R); // une mission tourne aussi jeu fermé : elle paie au tarif de l'absence
const PROMOS = ['mistral', 'bitume', 'garnison', 'kitsune', 'givre', 'orage', 'faubourg', 'carnaval', 'nocturne', 'volcan', 'abysse', 'cathedrale', 'archives', 'ecusson', 'magot', 'origami', 'bestiaire', 'teletel', 'capsules', 'catch', 'rayonx', 'gants', 'lames'], promoId = () => PROMOS[day() % PROMOS.length];
const PROMO_MAX = 5, promoLeft = () => PROMO_MAX - (S.promoD === day() ? S.promoN : 0), inPromo = c => c === promoId() && promoLeft() > 0;
const usePromo = c => { if (S.promoD !== day()) { S.promoD = day(); S.promoN = 0; } S.promoN++; };
const keyPrice = () => 0, boxPrice = c => Math.round(CASE[c].price * (inPromo(c) ? .7 : 1));
// prix de n caisses : les offertes d'abord, puis les places de promo restantes, puis le plein tarif
const promoNb = (c, n) => inPromo(c) ? Math.min(Math.max(0, n - (S.box[c] || 0)), promoLeft()) : 0;
const lack = (c, n) => { const a = Math.max(0, n - (S.box[c] || 0)), p = promoNb(c, n); return p * boxPrice(c) + (a - p) * CASE[c].price; };
const payCase = (c, n) => { const p = lack(c, n); if (S.coins < p) return false; for (let i = promoNb(c, n); i > 0; i--) usePromo(c); S.box[c] = Math.max(0, (S.box[c] || 0) - n); S.coins -= p; S.st.spent += p; return true; };
const RANKS = ['Recrue', 'Soldat', 'Caporal', 'Sergent', 'Adjudant', 'Major', 'Lieutenant', 'Capitaine', 'Commandant', 'Colonel', 'Général'];
const rollStk = () => pickOf(Object.keys(STK)) + rollRar([.7992, .1598, .032, .009]), STKC = ['#4b69ff', '#8847ff', '#d32ce6', '#e4ae39'], stkName = id => STK[id.slice(0, -1)][0] + (TIER[+id.slice(-1)] ? ` (${TIER[+id.slice(-1)]})` : '');
// objet dont le prix est proche d'une valeur
const KEYS = Object.keys(SK); function near(v, min = 0, tries = 260) { let b = null, bd = 9; for (let t = 0; t < tries; t++) { const s = pickOf(KEYS), q = { s, f: +rollFloat(SK[s].max).toFixed(6), p: Math.floor(rnd(1000)), x: 0, i: 0 }, p = price(q); if (p < min) continue; const e = Math.abs(Math.log(p / v)); if (e < bd) { bd = e; b = q; if (e < .04) break; } } return b; }
const BOTS = [['Nox', '#7c5cff', 'orage', 1.02], ['Mamie Flick', '#ff7ab0', 'kitsune', .97], ['Tonton Skin', '#ff9a3d', 'bitume', 1.06], ['Zéro Pointé', '#3fd0c9', 'abysse', 1.1]], EXTRA = [['Grosbill', '#e2504a'], ['Pépito', '#e8c13f'], ['Clutch Royal', '#5aa0ff'], ['Lag Man', '#78c46a']];
const troc = b => { const t = Math.floor(Date.now() / 12e5), R = rng(t * 7 + b * 101 + 3), l = []; for (let i = 0; i < 12; i++) { const c = CASES[R() < .5 ? CASES.findIndex(q => q.id === BOTS[b][2]) : Math.floor(R() * CASES.length)], q = R(), r = q < .22 ? 0 : q < .5 ? 1 : q < .76 ? 2 : q < .92 ? 3 : 4, a = c.items[r], s = a[Math.floor(R() * a.length)]; l.push({ key: `t${t}-${b}-${i}`, s, f: +(R() ** 1.5 * SK[s].max * .999).toFixed(6), p: Math.floor(R() * 1000), x: R() < .12 && SK[s].g !== 'gloves' ? 1 : 0 }); } return l.filter(o => !S.trd.includes(o.key)).sort((a, b) => price(b) - price(a)); };
function gain(o) { S.inv.unshift(o); S.seen[o.s] = 1; const r = SK[o.s].r; S.st.rar[r]++; const p = price(o); if (!S.st.best || p > S.st.best.v) S.st.best = { s: o.s, v: p }; xp([4, 8, 20, 60, 200][r]); }
const need = l => 60 * l * l;
let onLevel = () => { };
function xp(n) { S.xp += n; S.px += n; while (S.xp >= need(S.lv)) { S.xp -= need(S.lv); S.lv++; S.stars += 2; S.pack++; S.coins += S.lv * 100; onLevel(); } }
function sell(ids) { const q = new Set(ids); let t = 0, n = 0; S.inv = S.inv.filter(o => { if (!q.has(o.i) || prot(o)) return true; t += price(o); n++; if (o.h) S.ch[o.h] = (S.ch[o.h] || 0) + 1; return false; }); S.coins += t; S.st.sell += n; S.st.won += t; return t; }
function takeOut(ids) { const q = new Set(ids); for (const k in S.eq) if (q.has(S.eq[k])) delete S.eq[k]; S.inv = S.inv.filter(o => { if (!q.has(o.i)) return true; if (o.h) S.ch[o.h] = (S.ch[o.h] || 0) + 1; return false; }); }
// contrats : 10 objets donnent la rareté au-dessus ; 5 rouges donnent un couteau ou des gants
const cNeed = r => r === 3 ? 5 : 3;
function contractPool(list) { const m = {}; for (const o of list) { let out = CASE[SK[o.s].c].items[SK[o.s].r + 1]; if (o.x) out = out.filter(s => SK[s].g !== 'gloves'); for (const s of out) m[s] = (m[s] || 0) + 1 / list.length / out.length; } return Object.entries(m).sort((a, b) => b[1] - a[1]); }
const contractWear = list => list.reduce((a, o) => a + o.f / SK[o.s].max, 0) / list.length;
function contract(list) { const pool = contractPool(list); let r = Math.random(), sid = pool[0][0]; for (const [s, p] of pool) if ((r -= p) < 0) { sid = s; break; } const o = make(sid, Math.min(.999999, contractWear(list) * SK[sid].max), list[0].x); takeOut(list.map(q => q.i)); S.st.contract++; gain(o); return o; }
const MISS = [['open', 'Ouvre des caisses', 10, 3], ['click', 'Frappe la caisse', 300, 2], ['sell', 'Vends des objets', 15, 2], ['contract', 'Signe des contrats', 1, 3], ['upg', 'Réussis des upgrades', 2, 2], ['bomb', 'Gagne aux jeux de mise', 5, 2], ['duel', 'Gagne des duels de caisses', 1, 3], ['trade', 'Conclus des échanges', 2, 3], ['ops', 'Termine des opérations', 1, 2], ['stick', 'Colle des stickers', 2, 2]];
const goal = m => { const n = (S.claim[m[0]] || 0) + 1; return m[2] * n * (n + 1) / 2; };
const market = () => { const t = Math.floor(Date.now() / 6e5), R = rng(t), l = []; for (let i = 0; i < 12; i++) { const c = CASES[Math.floor(R() * CASES.length)], q = R(), r = q < .3 ? 0 : q < .6 ? 1 : q < .83 ? 2 : q < .96 ? 3 : 4, a = c.items[r], s = a[Math.floor(R() * a.length)]; l.push({ key: t + '-' + i, s, f: +(R() ** 1.6 * SK[s].max * .999).toFixed(6), p: Math.floor(R() * 1000), x: R() < .12 && SK[s].g !== 'gloves' ? 1 : 0, k_: .92 + R() * .24 }); } return l; };
const tapCost = () => Math.round(60 * 1.32 ** S.tap), autoCost = () => Math.round(120 * 1.36 ** S.auto), critCost = () => Math.round(250 * 1.7 ** S.crit), tapGain = () => Math.round(1 + S.tap * (1 + S.tap / 8)), workGain = () => S.auto * (1 + S.auto / 8), autoGain = () => Math.round((.2 + S.lv * .05 + workGain() + kitGain()) * 100) / 100;
// absence : vingt fois moins qu'en jeu, et payée 5 minutes au départ. S.cap = palier atteint, jusqu'à 12 heures
const ABS_R = .05, ABS_T = [300, 900, 1800, 3600, 7200, 14400, 28800, 43200], ABS_P = [500, 1500, 4000, 10000, 30000, 80000, 200000], absN = () => Math.max(0, Math.min(S.cap | 0, ABS_P.length)), absMax = () => ABS_T[absN()], absPrix = () => ABS_P[absN()] ?? Infinity, absGain = () => autoGain() * ABS_R, absDuree = (s = absMax()) => s < 3600 ? s / 60 + ' min' : s / 3600 + ' h';
// sons fabriqués en direct
// sur iPhone, le mode « lecture » laisse passer le son même si le bouton silencieux est activé
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
let AC; function ac() { if (!S.snd) return null; try { AC = AC || new (window.AudioContext || webkitAudioContext)(); if (AC.state !== 'running') AC.resume(); } catch (e) { } return AC; }
let bus; function out(a) { // compression + léger écho de hangar
  if (bus && bus.a === a) return bus; const c = a.createDynamicsCompressor(), dry = a.createGain(), wet = a.createGain(), cv = a.createConvolver(), n = Math.floor(a.sampleRate * .9), b = a.createBuffer(2, n, a.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let y = 0, z = 0; for (let i = 0; i < n; i++) { const h = .62 * (1 - i / n) ** 3 + .06; y += (Math.random() * 2 - 1 - y) * h; z += (y - z) * .02; d[i] = (y - z) * (1 - i / n) ** 4 * Math.min(1, i / 400); } [.011, .019, .031, .043].forEach((t, j) => { d[Math.floor(a.sampleRate * (t + k * .0027))] += [2.2, -1.7, 1.3, -.9][j]; }); } // murs proches, puis fond de plus en plus sourd
  c.threshold.value = -16; c.ratio.value = 5; cv.buffer = b; wet.gain.value = .22; dry.connect(c); dry.connect(cv).connect(wet).connect(c); const pre = a.createGain(), doux = a.createWaveShaper(); pre.gain.value = .5; doux.curve = Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 512 - 2, v = Math.abs(x); return v < .7 ? x : Math.sign(x) * (.7 + .28 * Math.tanh((v - .7) / .28)); }); c.connect(pre).connect(doux).connect(a.destination); return bus = { a, i: dry }; // les pointes sont arrondies, jamais coupées net
}
function clack(f, v = .3, w = 0, d = .035, q = 7) { const a = ac(); if (!a) return; const t = a.currentTime + w, n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * 7); const s = a.createBufferSource(), p = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; p.type = 'bandpass'; p.frequency.value = f; p.Q.value = q; g.gain.value = v * 4; s.connect(p).connect(g).connect(out(a).i); s.start(t); }
function tone(f, d = .1, v = .1, ty = 'sine', w = 0, f2) { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + w; o.type = ty; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out(a).i); o.start(t); o.stop(t + d + .02); }
function noise(d = .2, v = .2, fr = 900, w = 0) { const a = ac(); if (!a) return; const b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length) ** 2; const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = fr; g.gain.value = v; s.connect(f).connect(g).connect(out(a).i); s.start(a.currentTime + w); }
const SFX = {
  tick(k = 0) { const j = 1 + Math.random() * .06; clack(3300 * j - k * 700, .55, 0, .026, 5); clack(1250 * j - k * 250, .5, .004, .034, 9); tone(240, .035, .1, 'triangle', 0, 120); }, tap() { noise(.05, .3, 1400); tone(170, .06, .16, 'triangle', 0, 90); }, ui() { tone(620, .04, .03, 'triangle'); },
  keyin() { [5200, 4300, 4700, 3900].forEach((f, i) => clack(f, .26, i * .045, .03, 8)); tone(3100, .16, .025, 'sine', .16); }, turn() { [1900, 2300, 2100].forEach((f, i) => clack(f, .3, i * .055, .04, 6)); clack(900, .6, .2, .09, 5); tone(130, .14, .25, 'triangle', .2, 70); }, latch(w = 0) { clack(2700, .55, w, .05, 5); clack(1100, .5, w + .012, .08, 6); tone(1850, .22, .035, 'sine', w); tone(170, .1, .2, 'triangle', w, 90); }, lid() { for (let i = 0; i < 9; i++) clack(420 + i * 45, .16, .05 + i * .05, .06, 12); noise(.7, .3, 600); tone(70, .8, .28, 'triangle', 0, 230); tone(523, 1.1, .05, 'sine', .15); tone(784, 1.1, .05, 'sine', .22); }, stop() { noise(.1, .6, 2000); tone(150, .22, .3, 'triangle', 0, 70); }, coin() { tone(2600, .25, .06, 'sine'); tone(3900, .2, .03, 'sine', .01); }, stick() { noise(.16, .5, 7000); tone(260, .07, .2, 'triangle', .12, 140); },
  unlock() { noise(.09, .4, 2600); noise(.12, .4, 1800, .17); tone(90, .5, .22, 'triangle', .3, 190); noise(.4, .14, 700, .32); }, sell() { tone(880, .09, .08); tone(1320, .16, .08, 'sine', .07); }, no() { tone(180, .16, .1, 'square', 0, 120); },
  win(r) { [[392, 494], [392, 494, 587], [392, 523, 659, 784], [440, 554, 659, 880, 1109], [392, 523, 659, 784, 1047, 1319, 1568]][r].forEach((f, i) => { tone(f, .5 + r * .16, .09, 'triangle', i * .085); if (r > 2) tone(f * 2, .7, .03, 'sine', i * .085 + .03); }); if (r > 2) noise(.9, .16, 1200); },
  beep() { tone(1950, .06, .08, 'square'); }, boom() { noise(1.5, .9, 480); tone(120, 1, .4, 'sine', 0, 28); }, ok() { tone(700, .09, .09, 'square'); tone(1050, .22, .08, 'square', .1); }
};
