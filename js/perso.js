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
const LOCK = { bitume: 10, garnison: 18, kitsune: 25, gants: 40, givre: 55, canif: 65, orage: 80, faubourg: 95, carnaval: 110, nocturne: 120, lames: 130, volcan: 145, abysse: 160, cathedrale: 180, archives: 205, ecusson: 230, magot: 260, origami: 290, bestiaire: 320, teletel: 350, capsules: 380, catch: 410 };
const lockLeft = id => Math.max(0, (LOCK[id] || 0) - S.st.open);

// un seul fichier .zip : on l'ouvre ici, puis chaque son et image est rangé comme d'habitude
async function unzip(file) {
  const b = await file.arrayBuffer(), v = new DataView(b), out = []; let e = b.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw 0;
  let p = v.getUint32(e + 16, true);
  for (let n = v.getUint16(e + 10, true); n > 0 && out.length < 200; n--) {
    const how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), full = v.getUint32(p + 24, true), len = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true);
    const name = new TextDecoder().decode(new Uint8Array(b, p + 46, len)).split('/').pop(); p += 46 + len + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    if (!name || name.startsWith('._') || full > 8e6) continue;
    const data = new Uint8Array(b, at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), size);
    if (how === 0) out.push(new File([data], name));
    else if (how === 8) out.push(new File([await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob()], name));
  }
  return out;
}
async function openAll(files) {
  const out = []; for (const f of files) { if (!/\.zip$/i.test(f.name)) { out.push(f); continue; } try { out.push(...await unzip(f)); } catch (e) { toast('Ce fichier .zip est illisible.'); } } return out;
}
