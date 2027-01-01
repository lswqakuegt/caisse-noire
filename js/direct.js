// Liaison en direct entre les téléphones de deux amis, pour se voir en ligne et jouer l'un contre l'autre.
// Les messages passent par trois relais publics en même temps : si l'un tombe, les autres suffisent. Chaque message est chiffré
// avec une clé que seuls les deux amis ont (elle voyage dans leurs liens). Le relais ne voit ni pseudo, ni arme, ni nom du jeu.
const RELAIS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://public.cloud.shiftr.io/mqtt'], INVITE = /shiftr/; // le troisième demande l'identifiant commun à tous, écrit dans sa notice;
const LIEN = (() => {
  const possible = !!(window.crypto && crypto.subtle && window.WebSocket), TE = new TextEncoder(), TD = new TextDecoder();
  const hasard = n => crypto.getRandomValues(new Uint8Array(n)), b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const sha = t => crypto.subtle.digest('SHA-256', TE.encode(t)).then(b => new Uint8Array(b));
  // une clé donne une adresse illisible et un coffre ; on ne les calcule qu'une fois
  const COF = new Map(), coffre = k => { if (!COF.has(k)) { if (COF.size > 200) COF.clear(); COF.set(k, Promise.all([sha('adresse ' + k), sha('coffre ' + k)]).then(async ([a, c]) => ({ t: b64(a).slice(0, 24), c: await crypto.subtle.importKey('raw', c, 'AES-GCM', false, ['encrypt', 'decrypt']) }))); } return COF.get(k); };
  const ferme = async (k, o) => { const iv = hasard(12), d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, (await coffre(k)).c, TE.encode(JSON.stringify(o)))), r = new Uint8Array(12 + d.length); r.set(iv); r.set(d, 12); return r; };
  const ouvre = async (k, b) => JSON.parse(TD.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, (await coffre(k)).c, b.slice(12))));
  const duo = (a, b) => 'duo ' + (a < b ? a + b : b + a), maCle = () => { if (!/^[\w-]{22}$/.test(S.cle9 || '')) { S.cle9 = b64(hasard(16)); save(); } return S.cle9; };

  // ---------- un relais : le strict nécessaire du protocole MQTT 3.1.1 ----------
  const mot = t => { const b = TE.encode(t); return [b.length >> 8, b.length & 255, ...b]; }, taille = n => { const r = []; do { const c = n % 128; n = Math.floor(n / 128); r.push(n ? c | 128 : c); } while (n); return r; };
  const paquet = (type, tete, corps = []) => { const l = taille(tete.length + corps.length), r = new Uint8Array(1 + l.length + tete.length + corps.length); r[0] = type; r.set(l, 1); r.set(tete, 1 + l.length); r.set(corps, 1 + l.length + tete.length); return r; };
  function relais(url) {
    const R = { pret: false, url, mort: 0 }; let ws = null, tampon = new Uint8Array(0), rate = 0, tm = 0, doute = 0;
    const jette = () => { clearTimeout(doute); doute = 0; const w = ws, avant = R.pret; ws = null; R.pret = false; tampon = new Uint8Array(0); if (w) { w.onopen = w.onmessage = w.onclose = w.onerror = null; try { w.close(); } catch (e) { } } if (avant) change(); };
    const retente = () => { if (!R.pret) R.mort++; jette(); if (!voulu) return; clearTimeout(tm); tm = setTimeout(R.va, Math.min(60000, (R.mort ? 7000 : 1000) * 2 ** rate++) * (.8 + Math.random() * .4)); };
    const envoie = b => { if (ws && ws.readyState === 1) try { ws.send(b); return true; } catch (e) { } return false; };
    R.va = () => {
      clearTimeout(tm); if (ws || !voulu) return; try { ws = new WebSocket(url, 'mqtt'); } catch (e) { return retente(); } ws.binaryType = 'arraybuffer'; doute = setTimeout(retente, 9000);
      ws.onopen = () => envoie(paquet(0x10, [...mot('MQTT'), 4, INVITE.test(url) ? 194 : 2, 0, 60, ...mot('c' + b64(hasard(12)).replace(/[-_]/g, 'x')), ...(INVITE.test(url) ? [...mot('public'), ...mot('public')] : [])])); ws.onclose = ws.onerror = retente;
      ws.onmessage = e => { if (!(e.data instanceof ArrayBuffer)) return; const n = new Uint8Array(e.data), t = new Uint8Array(tampon.length + n.length); t.set(tampon); t.set(n, tampon.length); tampon = t; if (tampon.length > 2e5) return retente(); lis(); };
    };
    function lis() {
      for (;;) {
        if (tampon.length < 2) return; let n = 0, m = 1, i = 1, c; do { if (i >= tampon.length) return; if (i > 4) return retente(); c = tampon[i++]; n += (c & 127) * m; m *= 128; } while (c & 128); if (tampon.length < i + n) return;
        const type = tampon[0], b = tampon.slice(i, i + n); tampon = tampon.slice(i + n);
        if (type >> 4 === 2) { if (b[1]) return retente(); clearTimeout(doute); doute = 0; rate = 0; R.mort = 0; R.pret = true; R.abonne(); change(); } else if (type >> 4 === 13) { clearTimeout(doute); doute = 0; }
        else if (type >> 4 === 3 && n > 2) { const l = b[0] << 8 | b[1], p = 2 + l + (type & 6 ? 2 : 0); if (p <= n && n - p <= 6000) recu(TD.decode(b.slice(2, 2 + l)), b.slice(p)); }
      }
    }
    R.abonne = () => { const l = [...SUJ.keys()].map(s => s + (s.endsWith('/h') ? '/+' : '')); for (let i = 0; i < l.length; i += 8) envoie(paquet(0x82, [0, 1 + i / 8, ...l.slice(i, i + 8).flatMap(s => [...mot(s), 0])])); };
    R.publie = (s, b, garde) => R.pret && envoie(paquet(0x30 | (garde ? 1 : 0), mot(s), b));
    // au retour dans le jeu, une liaison peut paraître ouverte alors qu'elle est morte : on l'interroge, sans réponse on la refait
    R.sonde = ms => { if (!ws) { rate = 0; R.va(); } else if (R.pret && !doute) { envoie(new Uint8Array([0xc0, 0])); doute = setTimeout(retente, ms); } };
    R.jette = () => { clearTimeout(tm); rate = 0; if (ws && R.pret) envoie(new Uint8Array([0xe0, 0])); jette(); }; return R;
  }

  // ---------- les trois relais ensemble ----------
  const tous = RELAIS.map(relais), SUJ = new Map(), DEJA = new Set(), EN = new Map(); let voulu = false, avant = 0, debit = 0, sec = 0, dit = 0, occupe = 0;
  const change = () => { const n = tous.filter(r => r.pret).length; const a = avant; avant = n; if (n > a) { L9.liaison(true); presence(1); } else if (!n && a) L9.liaison(false); };
  let L9 = { liaison() { }, ami() { }, presence() { }, message() { }, code() { } };
  async function sujets() { // ma boîte, les présences de mes amis, et ma case dans chaque duo
    const moi = maCle(), m = await coffre(moi), l = [[m.t + '/h', { k: moi, h: 1 }]]; for (const a of amis()) { const P = ami9(a); if (!P.k) continue; const f = await coffre(P.k), d = await coffre(duo(moi, P.k)); l.push([f.t + '/p', { k: P.k, id: P.id, p: 1 }], [d.t + '/' + moi9(), { k: duo(moi, P.k), id: P.id }]); }
    const neuf = l.some(([s]) => !SUJ.has(s)); SUJ.clear(); l.forEach(([s, v]) => SUJ.set(s, v)); if (neuf) tous.forEach(r => r.pret && r.abonne());
  }
  async function recu(sujet, b) {
    const s = Math.floor(Date.now() / 1000); if (s !== sec) { sec = s; debit = 0; } if (b.length < 30 || ++debit > 90) return; const id = String.fromCharCode(...b.slice(0, 12)); if (DEJA.has(id)) return; DEJA.add(id); if (DEJA.size > 600) DEJA.delete(DEJA.values().next().value);
    const h = /^(.+\/h)\/[\w-]+$/.exec(sujet), q = SUJ.get(h ? h[1] : sujet); if (!q || !!h !== !!q.h) return; let o; try { o = await ouvre(q.k, b); } catch (e) { return; } if (!o || typeof o !== 'object') return;
    try {
      if (q.h) { tous.forEach(r => r.publie(sujet, new Uint8Array(0), 1)); if (typeof o.c === 'string') L9.ami(o.c); }
      else if (q.p) { const nv = !enLigne(q.id); if (o.off) EN.delete(q.id); else EN.set(q.id, { t: Date.now(), o: o.o ? 1 : 0 }); if (typeof o.c === 'string') L9.code(q.id, o.c); if (o.n) setTimeout(presence, Math.random() * 350, 2); if (o.off || nv) L9.presence(q.id, !o.off); }
      else { const e = EN.get(q.id); EN.set(q.id, { t: Date.now(), o: e ? e.o : 0 }); L9.message(q.id, o); if (!e) L9.presence(q.id, true); }
    } catch (e) { console.warn(e); }
  }
  // n = 1 : j'arrive, répondez-moi ; n = 2 : je réponds avec mon inventaire ; rien : je suis toujours là
  async function presence(n) { if (!voulu || !avant && !tous.some(r => r.pret)) return; const t = Date.now(); if (n === 2 && t - dit < 2500) return; if (n) dit = t; const k = maCle(), b = await ferme(k, { ...(n ? { c: codeDe() } : {}), ...(n === 1 ? { n: 1 } : {}), o: occupe }), s = (await coffre(k)).t + '/p'; tous.forEach(r => r.publie(s, b)); }
  const enLigne = id => { const e = EN.get(id); return !!e && Date.now() - e.t < 52000; };
  async function envoie(P, o) { if (!P || !P.k || !possible) return false; const k = duo(maCle(), P.k), b = await ferme(k, o), s = (await coffre(k)).t + '/' + P.id; return tous.filter(r => r.publie(s, b)).length > 0; }
  // se présenter à un ami dont on vient d'ouvrir le lien : le relais garde le message s'il n'est pas là
  async function salue(P) { if (!P.k) return; const k = maCle(), b = await ferme(P.k, { c: codeDe() }), s = (await coffre(P.k)).t + '/h/' + (await coffre(k)).t.slice(0, 10); tous.forEach(r => r.publie(s, b, 1)); }
  // l'un après l'autre, les plus sûrs d'abord : sur certains téléphones, un relais en panne fait attendre ceux lancés après lui
  async function lance() { for (const r of [...tous].sort((a, b) => a.mort - b.mort)) { r.va(); for (let i = 0; i < 15 && voulu && !r.pret; i++) await new Promise(f => setTimeout(f, 100)); } }
  function ouvert() { if (!possible || voulu || document.hidden) return; voulu = true; sujets().then(() => lance()); }
  async function coupe() { if (!voulu) return; if (avant) { const k = maCle(), b = await ferme(k, { off: 1 }), s = (await coffre(k)).t + '/p'; tous.forEach(r => r.publie(s, b)); } voulu = false; tous.forEach(r => r.jette()); EN.clear(); avant = 0; }
  setInterval(() => { if (!voulu || document.hidden) return; presence(); tous.forEach(r => r.sonde(8000)); for (const [id, e] of EN) if (Date.now() - e.t >= 52000) { EN.delete(id); L9.presence(id, false); } }, 20000);
  return { possible, maCle, ouvert, coupe, sujets, envoie, salue, presence, enLigne, hasard: n => b64(hasard(n)), scelle: t => sha(t).then(u => b64(u).slice(0, 32)), occupe: v => { v = v ? 1 : 0; if (v !== occupe) { occupe = v; presence(); } }, prend: id => { const e = EN.get(id); return !!(e && e.o); }, reveil() { if (!voulu) return ouvert(); for (const r of [...tous].sort((a, b) => a.mort - b.mort)) r.sonde(2500); }, ecoute: o => { L9 = { ...L9, ...o }; }, get pret() { return avant > 0; }, get tous() { return tous; } };
})();
