// Android : installer le jeu en un bouton, et la touche « retour » du téléphone ferme la page ouverte au lieu de quitter.
const ANDROID = /Android/i.test(navigator.userAgent), APPLI = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, VUE_WEB = /; wv\)/.test(navigator.userAgent); // VUE_WEB : lien ouvert à l'intérieur d'une autre appli, où rien ne s'installe
const boutonPose = () => ANDROID && !APPLI ? '<button class="btn w" data-a="poser">Installer le jeu</button>' : '';
function poseVue(force) {
  if (!ANDROID || APPLI || !(force || $('.pose9', sheet))) return; const samsung = /SamsungBrowser/.test(navigator.userAgent), pret = !!window.poseur;
  const mot = VUE_WEB ? 'Ouvre-le dans Chrome<br>pour pouvoir l\'installer.' : pret ? 'Plein écran, même sans internet.<br>Ta partie te suit.' : samsung ? 'Touche les trois traits en bas,<br>« Ajouter la page à »,<br>puis « Écran d\'accueil ».' : 'Touche les trois points du navigateur,<br>puis « Ajouter à l\'écran d\'accueil ».';
  const bas = VUE_WEB ? `<a class="go9" href="intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end"><b>Ouvrir dans Chrome</b></a>` : pret ? '<button class="go9" data-a="installe9"><b>Installer</b></button>' : '<button class="go9" data-a="close" data-v="sheet"><b>Compris</b></button>';
  show(sheet, `<div class="abs9 pal9 rec9 pose9" style="--f:${ech9()};background:#1f7a48"><i class="ry9" style="background:${rayA}"></i>${X('sheet')}<img src="${render('case|' + cur)}" alt=""><p>Garde-le sur ton téléphone</p><h1 style="font-size:min(calc(84px*var(--f)),15vw)">Installe le jeu</h1><p>${mot}</p>${bas}</div>`, '#1f7a48');
}
Object.assign(ACT, {
  poser() { poseVue(1); },
  async installe9() { const p = window.poseur; if (!p) return poseVue(1); window.poseur = null; save(); try { p.prompt(); const r = await p.userChoice; if (r && r.outcome === 'accepted') { close(sheet); toast('Installation : le jeu arrive sur ton écran d\'accueil'); SFX.ok(); return; } } catch (e) { } close(sheet); }
});
if (ANDROID) {
  // proposé une seule fois, quand le joueur a déjà goûté au jeu ; tout de suite dans une autre appli, car sa partie y resterait enfermée
  if (!APPLI && !S.pose9) { const t = setInterval(() => { if (S.pose9) return clearInterval(t); if (!(VUE_WEB || window.poseur) || S.st.open < (VUE_WEB ? 0 : 3) || $('.boot') || busy || S.abs || tab !== 'case' || SCENE.mode !== 'home' || !over.hidden || !sheet.hidden || $('#dp9') || location.hash) return; clearInterval(t); S.pose9 = 1; save(); poseVue(1); }, 1200); }
  // Quatre crans d'avance dans l'historique : chaque « retour » en consomme un et ferme une page. Chrome n'accepte ces crans qu'après un toucher, on les remet donc à chaque toucher.
  const CRANS = 4, reste = () => history.state && history.state.g9 || 0; let quitter = false;
  const remplit = () => { quitter = false; for (let n = reste() + 1; n <= CRANS; n++) history.pushState({ g9: n }, ''); };
  const visible = b => b.offsetWidth > 0 && !b.disabled, ferme = (e, q) => { const b = [...e.querySelectorAll(q)].filter(visible).pop(); if (b) b.click(); return !!b; };
  const recule = () => {
    if ($('.boot')) return false; if (v3) { close3d(); return true; }
    if (!sheet.hidden) { ferme(sheet, '.ret9,.x,[data-a=close],[data-a=recolte]'); return true; }
    if (!over.hidden) { if (!busy && !ferme(over, '.x,[data-a=close],[data-a=skip]')) ACT.close('over'); return true; }
    if (busy || bomb || mine && !mine.end) return true;
    if (tab !== 'case') { if (!ferme($('#main'), '.ret9')) ACT.tab('case'); return true; }
    if (SCENE.mode === 'win') { ACT.garder(); return true; } return SCENE.mode !== 'home';
  };
  addEventListener('pointerup', () => setTimeout(remplit), { passive: true, capture: true });
  addEventListener('popstate', () => { if (location.hash || quitter) return; if (recule()) return; quitter = true; save(); toast('Touche encore retour pour quitter'); if (reste()) history.go(-reste()); });
}
