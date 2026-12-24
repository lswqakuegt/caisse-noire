// Images personnelles (gardées dans l'appareil) et paliers des caisses.
const OWNIMG = {}, OWNPIC = {};
const ownImg = k => { const s = SK[k.split('|')[0]]; return s && OWNIMG[s.g] ? `<img src="${OWNIMG[s.g]}" alt="">` : ''; };
const flat_ = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const IMGNAMES = Object.entries(GUNS).flatMap(([g, n]) => [[flat_(g), g], [flat_(n), g]]);
const imgKey = name => { const b = flat_(name.replace(/\.[^.]+$/, '')); return (IMGNAMES.find(x => x[0] === b) || [])[1]; };
function setImg(g, url) { if (!url) { delete OWNIMG[g]; delete OWNPIC[g]; return; } OWNIMG[g] = url; const i = new Image(); i.src = url; OWNPIC[g] = i; }
async function putImg(g, file) { // réduite à 600 px pour ne pas remplir le téléphone
  const b = await createImageBitmap(file), s = Math.min(1, 600 / Math.max(b.width, b.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(b.width * s)); c.height = Math.max(1, Math.round(b.height * s)); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
  const url = c.toDataURL('image/png'); setImg(g, url); await dbSet('img:' + g, url);
}
const loadImgs = () => Promise.all(Object.keys(GUNS).map(async g => { try { const u = await dbGet('img:' + g); if (u) setImg(g, u); } catch (e) { } }));
const clearImgs = () => Promise.all(Object.keys(OWNIMG).map(g => { setImg(g); return dbDel('img:' + g).catch(() => { }); }));

// nombre de caisses à ouvrir avant de débloquer chacune
const LOCK = { bitume: 10, kitsune: 25, gants: 40, givre: 55, orage: 80, carnaval: 110, lames: 130, abysse: 160 };
const lockLeft = id => Math.max(0, (LOCK[id] || 0) - S.st.open);
