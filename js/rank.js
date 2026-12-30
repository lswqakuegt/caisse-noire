// Classement : de « Sans rang » à The Global Elite, selon l'argent en poche et la rareté des skins. Insignes maison.
const ELO = [['Silver I', 0], ['Silver II', 250], ['Silver III', 450], ['Silver IV', 700], ['Silver Elite', 1000], ['Silver Elite Master', 1350], ['Gold Nova I', 1750], ['Gold Nova II', 2200], ['Gold Nova III', 2700], ['Gold Nova Master', 3300], ['Master Guardian I', 4000], ['Master Guardian II', 4800], ['Master Guardian Elite', 5700], ['Distinguished Master Guardian', 6800], ['Legendary Eagle', 8100], ['Legendary Eagle Master', 9700], ['Supreme Master First Class', 11600], ['The Global Elite', 14000]];
const RARPTS = [2, 10, 40, 150, 600], TOPN = 50; // seuls les 50 skins les plus rares comptent
const eloSkins = () => S.inv.map(o => RARPTS[SK[o.s].r]).sort((a, b) => b - a).slice(0, TOPN).reduce((a, b) => a + b, 0);
const eloCash = () => Math.round(10 * Math.sqrt(Math.max(0, S.coins) / 20)); // en dollars
const elo = () => eloCash() + eloSkins();
const rankIx = () => { if (!S.st.open) return -1; const e = elo(); let i = 0; while (i + 1 < ELO.length && e >= ELO[i + 1][1]) i++; return i; };
const rank = () => ELO[rankIx()]?.[0] || 'Sans rang';
function badge(i) { // plaque hexagonale : une couleur par palier, une barre par échelon
  const t = i < 0 ? 0 : i < 6 ? 1 : i < 10 ? 2 : i < 14 ? 3 : i < 17 ? 4 : 5, c = ['#59636d', '#c3ccd6', '#f0bc3e', '#4fa3ff', '#b36bff', '#ff5a4d'][t], n = i < 0 ? 0 : i - [0, 0, 6, 10, 14, 17][t] + 1;
  let bars = ''; for (let k = 0; k < Math.min(n, 6); k++) bars += `<rect x="${32 - Math.min(n, 6) * 4 + k * 8 + 1}" y="42" width="6" height="9" rx="1" fill="${c}"/>`;
  const mid = ['<path d="M24 28h16v5H24z"/>', '<path d="M18 30l14-12 14 12v7L32 26 18 37z"/>', '<path d="m32 14 5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" transform="translate(6.4 2) scale(.8)"/>', '<path d="M19 15h26v12q-2 9-13 13-11-4-13-13z"/>', '<path d="M32 36 8 16l17 6 7-9 7 9 17-6z"/>', '<path d="M14 36l-3-20 12 9 9-15 9 15 12-9-3 20z"/>'][t];
  return `<svg class="badge" viewBox="0 0 64 64" role="img" aria-label="${i < 0 ? 'Sans rang' : ELO[i][0]}"><path d="M32 2 59 17v30L32 62 5 47V17z" fill="#10161d"/><path d="M32 2 59 17v30L32 62 5 47V17z" fill="${c}" opacity=".18"/><g fill="${c}">${mid}</g>${bars}</svg>`;
}
function rankBox() {
  const i = rankIx(), next = i < 0 ? null : ELO[i + 1], from = i < 0 ? 0 : ELO[i][1];
  return `<button class="rankbox" data-a="ranks">${badge(i)}<span><b>${rank()}</b><small>${i < 0 ? 'Ouvre ta première caisse pour être classé' : `${nf(elo())} elo${next ? `, ${next[0]} à ${nf(next[1])}` : ', rang maximal'}`}</small><i><u style="width:${next ? Math.min(100, (elo() - from) / (next[1] - from) * 100) : i < 0 ? 0 : 100}%"></u></i></span></button>`;
}
function rankUp() { // annonce une seule fois chaque nouveau rang atteint
  const i = rankIx(); if (i <= (S.topRank ?? -1)) return; const first = S.topRank === undefined && i > 0; S.topRank = i; save(); if (!first) setTimeout(() => { toast(`Nouveau rang : ${ELO[i][0]}`); SFX.win(2); }, 900);
}
