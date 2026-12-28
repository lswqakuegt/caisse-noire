// Scanner à rayons X : on voit l'objet d'abord, on paie ensuite pour le récupérer. Plus de clés.
// Une seule pièce payante en attente à la fois, enregistrée : relancer le jeu ne la change pas.
(() => { // les clés sans caisse sont remboursées une seule fois
  if (S.noKeys) return; for (const c in S.key) { const n = (S.key[c] || 0) - (S.box[c] || 0); if (n > 0 && CASE[c]) S.coins += n * Math.round(CASE[c].price * .7); } S.key = {}; S.noKeys = 1; save(); head();
})();
SFX.scan = () => { tone(180, 1.9, .07, 'sawtooth', 0, 900); tone(90, 1.9, .12, 'sine', 0, 140); for (let i = 0; i < 9; i++) tone(1500 + i * 90, .05, .06, 'square', .12 + i * .2); noise(1.9, .08, 2500); };
const claimCost = cid => S.box[cid] > 0 ? 0 : boxPrice(cid);
let scanFree = null; // la caisse gratuite ne prend pas la place en attente
const openBox = openCase;
openCase = function (cid, n, free) {
  if (free) return openBox(cid, n, free);
  if (busy) return;
  if (S.roue && !(CASE[cid].price && S.scan)) return openBox(cid, n); // roulette : on paie, la bande défile
  const gratis = !CASE[cid].price;
  if (!gratis && S.scan) return showScan(S.scan, false);
  if (lockLeft(cid)) return toast(`Encore ${lockLeft(cid)} caisses à ouvrir pour la débloquer.`);
  if (S.inv.length >= CAP) return toast('Inventaire plein : vends quelques objets.');
  const p = { c: cid, o: rollCase(cid) };
  if (gratis) scanFree = p; else S.scan = p;
  save(); showScan(p, true);
};
async function showScan(p, sweep) {
  const c = CASE[p.c], o = p.o, k = SK[o.s], r = k.r, img = OWNIMG[k.g] || render(o.s + '|' + wearOf(o.f)), box = render('case|' + p.c);
  busy = true; over._back = null;
  show(over, `<p class="big cap">Scanner à rayons X</p><div class="xray${sweep ? '' : ' done'}" style="--c:${RAR[r].c}"><img class="box" src="${box}" alt=""><img class="ghost" src="${img}" alt=""><i></i></div><div class="xinfo" aria-live="polite"></div>`);
  if (sweep) { SFX.scan(); buzz(2); await wait(calm ? 50 : 2000); const x = $('.xray', over); if (x) x.classList.add('done'); SFX.win(r); }
  busy = false; const info = $('.xinfo', over); if (!info) return;
  const cost = claimCost(p.c);
  info.innerHTML = `<span class="tag" style="--c:${RAR[r].c}">${RAR[r].n}</span><h2>${name(o)}</h2><small>${WEAR[wearOf(o.f)].n}, vaut ${usd(price(o))}</small><button class="btn go w tall gap" data-a="claim" data-v="${p === S.scan ? 'paid' : 'free'}" ${S.coins < cost ? 'disabled' : ''}>Récupérer<small>${cost ? usd(cost) : 'gratuit'}</small></button><button class="btn w gap" data-a="close" data-v="over">Plus tard</button>`;
}
ACT.claim = v => {
  const p = v === 'paid' ? S.scan : scanFree; if (!p || busy) return;
  const cost = claimCost(p.c); if (S.coins < cost) { SFX.no(); return toast('Pas assez d’argent.'); }
  if (S.inv.length >= CAP) return toast('Inventaire plein : vends quelques objets.');
  if (cost && inPromo(p.c)) usePromo(p.c); if (S.box[p.c] > 0) S.box[p.c]--; S.coins -= cost; S.st.spent += cost;
  if (v === 'paid') S.scan = null; else scanFree = null;
  NEW.clear(); if (!S.seen[p.o.s]) NEW.add(p.o.i); gain(p.o); S.st.open++; save(); head(); setBg(p.c); result([p.o], p.c);
};
if (tab === 'case' && over.hidden && sheet.hidden) draw(1);
