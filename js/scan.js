// Scanner à rayons X : on voit l'objet d'abord, on paie ensuite pour le récupérer. Plus de clés.
// Un objet en attente par caisse, enregistré : il ne bloque que la sienne, et relancer le jeu ne le change pas.
(() => { // les clés sans caisse sont remboursées une seule fois
  if (S.noKeys) return; for (const c in S.key) { const n = (S.key[c] || 0) - (S.box[c] || 0); if (n > 0 && CASE[c]) S.coins += n * Math.round(CASE[c].price * .7); } S.key = {}; S.noKeys = 1; save(); head();
})();
const claimCost = (cid, n = 1) => lack(cid, n);
function lotDe(p) { return p.l || [p.o]; } // p.l : les objets quand on scanne plusieurs caisses
let scanFree = null, scanVu = null; // la caisse gratuite ne prend pas la place en attente
const openBox = openCase;
openCase = function (cid, n, free) {
  if (free || S.ouv !== 1) return openBox(cid, n, free); // le scanner ne sert que si on l'a choisi dans le profil
  if (busy) return;
  const gratis = !CASE[cid].price;
  if (!gratis && S.scans[cid]) return showScan(S.scans[cid], false);
  if (lockLeft(cid)) return toast(`Encore ${lockLeft(cid)} caisses à ouvrir pour la débloquer.`);
  if (S.inv.length + n > CAP) return toast('Inventaire plein : vends quelques objets.');
  if (n > 1 && S.coins < lack(cid, n)) { SFX.no(); return toast('Pas assez d’argent.'); } // tout se récupère ensemble : on vérifie avant
  const l = [...Array(n)].map(() => rollCase(cid)), p = { c: cid, o: l.reduce((a, b) => SK[b.s].r > SK[a.s].r ? b : a) }; if (n > 1) p.l = l;
  if (gratis) scanFree = p; else S.scans[cid] = p;
  save(); showScan(p, true);
};
async function showScan(p, sweep) {
  scanVu = p; if (p.l) return showLot(p, sweep);
  const c = CASE[p.c], o = p.o, k = SK[o.s], r = k.r, img = OWNIMG[k.g] || render(o.s + '|' + wearOf(o.f)), box = render('case|' + p.c);
  busy = true; over._back = null;
  show(over, `<p class="big cap">Scanner à rayons X</p><div class="xray${sweep ? '' : ' done'}" style="--c:${RAR[r].c}"><img class="box" src="${box}" alt=""><img class="ghost" src="${img}" alt=""><i></i></div><div class="xinfo" aria-live="polite"></div>`);
  if (sweep) { SFX.scan(); buzz(2); await wait(calm ? 50 : 2000); const x = $('.xray', over); if (x) x.classList.add('done'); SFX.win(r); }
  busy = false; const info = $('.xinfo', over); if (!info) return;
  const cost = claimCost(p.c);
  info.innerHTML = `<span class="tag" style="--c:${RAR[r].c}">${RAR[r].n}</span><h2>${name(o)}</h2><small>${WEAR[wearOf(o.f)].n}, vaut ${usd(price(o))}</small><button class="btn go w tall gap" data-a="claim" data-v="${CASE[p.c].price ? 'paid' : 'free'}" ${S.coins < cost ? 'disabled' : ''}>Récupérer<small>${cost ? usd(cost) : 'gratuit'}</small></button><button class="btn w gap" data-a="close" data-v="over">Plus tard</button>`;
}
// plusieurs caisses : autant de scans, révélés l'un après l'autre, récupérés d'un coup
async function showLot(p, sweep) {
  const box = render('case|' + p.c), n = p.l.length; busy = true; over._back = null; let haut = 0;
  show(over, `<p class="big cap">Scanner à rayons X</p><div class="scans n${n}">${p.l.map((o, j) => { const k = SK[o.s], top = !haut && o.i === p.o.i; if (top) haut = 1; return `<div class="scan${sweep ? '' : ' vu'}"><div class="xray${sweep ? '' : ' done'}${top ? ' top' : ''}" style="--c:${RAR[k.r].c};--d:${j * .28}s"><img class="box" src="${box}" alt=""><img class="ghost" src="${OWNIMG[k.g] || render(o.s + '|' + wearOf(o.f))}" alt=""><i></i></div><b>${name(o)}</b><small>${usd(price(o))}</small></div>`; }).join('')}</div><div class="xinfo" aria-live="polite"></div>`);
  if (sweep) { SFX.scan(); buzz(2); const l = $$('.scan', over); await Promise.all(p.l.map(async (o, j) => { await wait(calm ? 50 : 2000 + j * 280); if (l[j].isConnected) { l[j].classList.add('vu'); $('.xray', l[j]).classList.add('done'); SFX.win(SK[o.s].r); } })); }
  busy = false; const info = $('.xinfo', over); if (!info) return;
  const cost = claimCost(p.c, n);
  info.innerHTML = `<small>${n} objets, valeur totale ${usd(p.l.reduce((a, o) => a + price(o), 0))}</small><button class="btn go w tall gap" data-a="claim" data-v="${CASE[p.c].price ? 'paid' : 'free'}" ${S.coins < cost ? 'disabled' : ''}>Tout récupérer<small>${cost ? usd(cost) : 'gratuit'}</small></button><button class="btn w gap" data-a="close" data-v="over">Plus tard</button>`;
}
const mission = ACT.claim; // les missions utilisent la même action
ACT.claim = v => {
  if (v !== 'paid' && v !== 'free') return mission(v);
  const p = v === 'paid' ? scanVu : scanFree; if (!p || busy || v === 'paid' && S.scans[p.c] !== p) return;
  const l = lotDe(p); if (S.inv.length + l.length > CAP) return toast('Inventaire plein : vends quelques objets.');
  if (!payCase(p.c, l.length)) { SFX.no(); return toast('Pas assez d’argent.'); }
  if (v === 'paid') { delete S.scans[p.c]; scanVu = null; } else scanFree = null;
  NEW.clear(); for (const o of l) { if (!S.seen[o.s]) NEW.add(o.i); gain(o); } S.st.open += l.length; save(); head(); setBg(p.c); result(l, p.c);
};
if (tab === 'case' && over.hidden && sheet.hidden && !$('.boot')) draw(1);
