// Android : installer le jeu en un bouton, et la touche « retour » du téléphone ferme la page ouverte au lieu de quitter.
const ANDROID = /Android/i.test(navigator.userAgent), APPLI = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, VUE_WEB = /; wv\)/.test(navigator.userAgent); // VUE_WEB : lien ouvert à l'intérieur d'une autre appli, où rien ne s'installe
const boutonPose = () => ANDROID && !APPLI ? '<button class="btn w" data-a="poser">Installer le jeu</button>' : '';
function poseVue(force) {
  if (!ANDROID || APPLI || !(force || $('.pose9', sheet))) return; const samsung = /SamsungBrowser/.test(navigator.userAgent), pret = !!window.poseur;
  const mot = VUE_WEB ? 'Ouvre-le dans Chrome<br>pour pouvoir l\'installer.' : pret ? 'Plein écran, même sans internet.<br>Il se met à jour tout seul.<br>Ta partie te suit.' : samsung ? 'Touche les trois traits en bas,<br>« Ajouter la page à »,<br>puis « Écran d\'accueil ».' : 'Touche les trois points du navigateur,<br>puis « Ajouter à l\'écran d\'accueil ».';
  const bas = VUE_WEB ? `<a class="go9" href="intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end"><b>Ouvrir dans Chrome</b></a>` : pret ? '<button class="go9" data-a="installe9"><b>Installer</b></button>' : '<button class="go9" data-a="close" data-v="sheet"><b>Compris</b></button>';
  show(sheet, `<div class="abs9 pal9 rec9 pose9" style="--f:${ech9()};background:#1f7a48"><i class="ry9" style="background:${rayA}"></i>${X('sheet')}<img src="${render('case|' + cur)}" alt=""><p>Garde-le sur ton téléphone</p><h1 style="font-size:min(calc(84px*var(--f)),15vw)">Installe le jeu</h1><p>${mot}</p>${bas}</div>`, '#1f7a48');
}
Object.assign(ACT, {
  poser() { poseVue(1); },
  async installe9() { const p = window.poseur; if (!p) return poseVue(1); window.poseur = null; save(); try { p.prompt(); const r = await p.userChoice; if (r && r.outcome === 'accepted') { close(sheet); toast('Installation : le jeu arrive sur ton écran d\'accueil'); SFX.ok(); return; } } catch (e) { } close(sheet); }
});
if (ANDROID) {
  // L'appli installée partage sa mémoire avec Chrome : elle y laisse une marque, pour ne plus rien proposer à qui l'a déjà.
  const MARQUE = 'cn9-appli'; try { if (APPLI) localStorage.setItem(MARQUE, 1); } catch (e) { }
  addEventListener('appinstalled', () => { try { localStorage.setItem(MARQUE, 1); } catch (e) { } });
  // Proposé dès que Chrome sait installer et que le joueur souffle ; refusé, on revient trois jours plus tard, trois fois au plus. Dans une autre appli, c'est tout de suite : sa partie y resterait enfermée.
  if (!APPLI) {
    const debut = Date.now(); let doigt = 0; addEventListener('pointerdown', () => doigt = Date.now(), { passive: true, capture: true });
    const moment = () => { const t = Date.now(); if ((S.pose9 || 0) > 2 || t - (S.poseT || 0) < 2592e5) return false;
      if (!VUE_WEB && !window.poseur) { let la = 0; try { la = localStorage.getItem(MARQUE); } catch (e) { } if (la || S.st.open < 3 || t - debut < 6e4) return false; } // navigateur qui n'annonce rien : Chrome parle après une trentaine de secondes, on lui en laisse soixante
      return t - doigt > 2500 && !document.hidden && !$('.boot') && !busy && !S.abs && !v3 && tab === 'case' && /home|win/.test(SCENE.mode) && !SCENE.auto && over.hidden && sheet.hidden && !$('#dp9') && !location.hash; };
    setInterval(() => { if (!moment()) return; S.pose9 = (S.pose9 || 0) + 1; S.poseT = Date.now(); save(); poseVue(1); }, 1200);
  }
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
