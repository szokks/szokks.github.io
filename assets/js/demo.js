/* Cléo · démonstration guidée de la page d'accueil.
   Lancement : ?demo dans l'adresse (ex. https://szokks.github.io/?demo), ou bouton « Démonstration guidée » de la fenêtre ?choix.
   Des bulles expliquent les éléments de l'accueil, une par une, sur les écrans ordinateur comme téléphone, en français ou en anglais.
   Clavier : → suivant, ← précédent, Échap pour quitter. */
(function () {
  'use strict';
  var V = window.__cleoView || { v: 'pc' };
  var MOB = V.v === 'mob';

  // ---------- trouver un élément de la page ----------
  var app = function () { return document.getElementById('app'); };
  function sel(list) {
    return function () {
      for (var i = 0; i < list.length; i++) { var el = app().querySelector(list[i]); if (el && visible(el)) return el; }
      return null;
    };
  }
  function sectionWith(words) {
    return function () {
      var s = app().querySelectorAll('section');
      for (var i = 0; i < s.length; i++) for (var j = 0; j < words.length; j++) if (s[i].innerText.indexOf(words[j]) >= 0) return s[i];
      return null;
    };
  }
  function closest(find, tag) { return function () { var el = find(); return el && el.closest(tag); }; }
  function visible(el) { var r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4; }
  var btnByText = function (fr, en) {
    return function () {
      var b = app().querySelectorAll('button, a');
      for (var i = 0; i < b.length; i++) { var t = b[i].innerText.trim(); if ((t === fr || t === en) && visible(b[i])) return b[i]; }
      return null;
    };
  };

  // sur tablette et téléphone, les étapes du parcours sont dans la barre d'onglets du bas
  function either(a, b) { return function () { return a() || b(); }; }
  function orNav(find) { return function () { var el = find(), n = document.getElementById('proto-nav'); return el || (n && visible(n) ? n : null); }; }

  // ---------- contenu des bulles ----------
  // [cible, titre FR, texte FR, titre EN, texte EN]
  var PC = [
    [orNav(sel(['ol[aria-label="Étapes du parcours"]', 'ol[aria-label="Journey steps"]'])),
      'Un parcours en 4 étapes', 'Profil, logement, contrats, démarches : Cléo guide le jeune dans l’ordre où les choses se font vraiment. La barre du haut suit son avancement.',
      'A 4-step journey', 'Profile, home, contracts, paperwork: Cléo guides young people in the order things really happen. The top bar tracks their progress.'],
    [sel(['[aria-label="Langue · Language"]']),
      'Bilingue', 'Tout le site passe du français à l’anglais en un clic, sans recharger la page : Cléo s’adresse aussi aux étudiants étrangers qui arrivent à Nancy.',
      'Bilingual', 'The whole site switches between French and English in one click, without reloading: Cléo also serves international students arriving in Nancy.'],
    [btnByText('Configurer mon parcours', 'Set up my journey'),
      'Le configurateur', 'Profil, logement, besoins et contrats actuels : Cléo reconnaît les contrats (RED by SFR, Nickel…) et dit quand on a déjà la meilleure offre. Tant que le profil n’est pas enregistré, seul l’accueil est ouvert.',
      'The set-up', 'Profile, home, needs and current contracts: Cléo recognises contracts (RED by SFR, Nickel…) and says when you already have the best deal. Until the profile is saved, only the home page is open.'],
    [sel(['button[aria-label="Ton profil"]', 'button[aria-label="Your profile"]']),
      'L’espace personnel', 'Connexion, tableau de bord, aide, avis et demande de partenariat. Dans Aide, on choisit le thème : sombre, clair ou contraste élevé.',
      'Personal space', 'Sign-in, dashboard, help, reviews and partnership requests. Help also lets you pick a theme: dark, light or high contrast.'],
    [sel(['section#parcours']),
      'Chaque étape est un comparateur', 'Logements partenaires, puis contrats (électricité, internet, assurance, banque, mobile), puis démarches administratives avec une checklist datée.',
      'Every step is a comparison tool', 'Partner homes, then contracts (electricity, internet, insurance, bank, mobile), then paperwork with a dated checklist.'],
    [sectionWith(['POURQUOI CLÉO', 'WHY CLÉO']),
      'Le problème', 'Les chiffres du départ de chez les parents : ce qu’il faut avancer avant le premier loyer et ce qui reste une fois le loyer payé. Les sources sont citées.',
      'The problem', 'The numbers behind leaving home: what must be paid before the first rent, and what is left once rent is paid. Sources are cited.'],
    [sel(['section#personas']),
      'Pour qui ?', 'Des personas fictifs montrent que le même parcours s’adapte à des situations différentes : premier départ, alternance, colocation…',
      'Who is it for?', 'Fictional personas show how the same journey adapts to different situations: first move, work-study, flat-share…'],
    [sel(['section#budget']),
      'Le budget, avant de signer', 'Loyer et contrats s’additionnent à chaque choix : on voit tout de suite ce qu’il reste pour vivre. Exemple avec Inès, 900 € par mois.',
      'The budget, before signing', 'Rent and contracts add up with every choice, so you instantly see what is left to live on. Example: Inès, €900 a month.'],
    [sel(['section#ia']),
      'L’IA de Cléo', 'Sous chaque offre, un avis en une phrase : pour qui elle est faite et ce qu’elle coûte vraiment. Le classement reste fondé sur le prix.',
      'Cléo’s AI', 'Under each offer, a one-sentence review: who it suits and what it really costs. Rankings stay based on price.'],
    [sel(['section#paye']),
      'Le modèle économique', 'Gratuit pour l’utilisateur : le fournisseur verse une commission à Cléo à chaque souscription, sans hausse de prix. Les montants sont affichés en toute transparence.',
      'The business model', 'Free for users: the provider pays Cléo a commission on each sign-up, at no extra cost. Amounts are shown openly.'],
    [either(btnByText('Commencer', 'Get started'), btnByText('Configurer mon parcours', 'Set up my journey')),
      'À vous de jouer', 'Ce bouton lance le parcours. La barre en bas de l’écran mène aux pages Logement, Contrats et Démarches.',
      'Your turn', 'This button starts the journey. The bar at the bottom of the screen leads to the Home, Contracts and Paperwork pages.']
  ];
  var M = [
    [function () { var h = app().querySelector('header'); return h && visible(h) ? h : null; },
      'L’application mobile', 'Les mêmes fonctions que le site, pensées pour le pouce : langue et profil en haut, navigation en bas de l’écran.',
      'The mobile app', 'The same features as the website, designed for one-handed use: language and profile at the top, navigation at the bottom.'],
    [closest(sel(['h1']), 'section'),
      'Un accueil personnel', 'Cléo rappelle la date d’emménagement et le logement choisi. « Configurer mon parcours » ouvre le configurateur : profil, logement, besoins et contrats actuels.',
      'A personal welcome', 'Cléo recalls the move-in date and the chosen home. “Set up my journey” opens the set-up: profile, home, needs and current contracts.'],
    [sel(['button[aria-label="Ton profil"]', 'button[aria-label="Your profile"]']),
      'L’espace personnel', 'Connexion, tableau de bord, aide, avis et partenariats. Dans Aide, on choisit le thème : sombre, clair ou contraste élevé.',
      'Personal space', 'Sign-in, dashboard, help, reviews and partnerships. Help also lets you pick a theme: dark, light or high contrast.'],
    [sel(['section[aria-label="Ton parcours"]', 'section[aria-label="Your journey"]']),
      'Où en est le parcours', 'La progression sur les démarches et la prochaine chose à faire, avec le bon site officiel.',
      'Journey progress', 'Progress on the paperwork and the next thing to do, with the right official website.'],
    [sel(['section[aria-label="Ton budget"]', 'section[aria-label="Your budget"]']),
      'Le mois en un coup d’œil', 'Loyer, contrats et reste à vivre, recalculés à chaque choix.',
      'The month at a glance', 'Rent, contracts and money left to live on, recalculated with every choice.'],
    [sel(['section[aria-label="L\'IA de Cléo"]', 'section[aria-label="Cléo\'s AI"]']),
      'L’IA de Cléo', 'Un avis en une phrase sous chaque offre. Le classement reste fondé sur le prix payé.',
      'Cléo’s AI', 'A one-sentence review under each offer. Rankings stay based on the price you pay.'],
    [sel(['section[aria-label="Raccourcis"]', 'section[aria-label="Shortcuts"]']),
      'Les raccourcis', 'Le logement retenu et les contrats souscrits, au même prix qu’en direct : Cléo est payé par les fournisseurs.',
      'Shortcuts', 'The chosen home and signed contracts, at the same price as going direct: Cléo is paid by the providers.'],
    [sel(['nav[aria-label="Navigation principale"]', 'nav[aria-label="Main navigation"]']),
      'La navigation', 'Les onglets mènent directement aux étapes du parcours : profil, logement, contrats et démarches.',
      'Navigation', 'The tabs lead straight to each step: profile, home, contracts and paperwork.']
  ];
  var STEPS = MOB ? M : PC;
  var en = function () { try { return sessionStorage.getItem('cleo-lang') === 'en'; } catch (e) { return false; } };
  var T = function (fr, e) { return en() ? e : fr; };

  // ---------- interface ----------
  var css = document.createElement('style');
  css.textContent =
    '#demo-spot{position:fixed;z-index:99990;pointer-events:none;border-radius:16px;border:2px solid #FFC858;box-shadow:0 0 0 9999px rgba(2,12,11,.62),0 0 32px rgba(255,200,88,.45);transition:top .35s,left .35s,width .35s,height .35s}' +
    '#demo-tip{position:fixed;z-index:99995;width:340px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:18px 18px 14px;border-radius:18px;background:#04201F;border:1px solid #FFC858;box-shadow:0 18px 50px rgba(0,0,0,.55);color:#FCF5ED;font-family:"DM Sans",system-ui,sans-serif;transition:top .35s,left .35s}' +
    '#demo-tip .n{margin:0;font:12px "JetBrains Mono",monospace;color:#FFC858}' +
    '#demo-tip h2{margin:6px 0 0;font-size:20px;line-height:1.2;letter-spacing:-.01em}' +
    '#demo-tip p.t{margin:8px 0 0;font-size:15px;line-height:1.5;color:#B9D3CF}' +
    '#demo-tip .bar{margin-top:12px;height:4px;border-radius:4px;background:#1C4A46;overflow:hidden}#demo-tip .bar i{display:block;height:100%;background:#FFC858;transition:width .35s}' +
    '#demo-tip .act{margin-top:14px;display:flex;gap:8px;align-items:center}' +
    '#demo-tip button{min-height:40px;padding:0 14px;border-radius:999px;font:700 14px "DM Sans",system-ui,sans-serif;cursor:pointer}' +
    '#demo-tip .prev{background:transparent;color:#FCF5ED;border:1px solid #1C4A46}' +
    '#demo-tip .next{margin-left:auto;background:#FFC858;color:#04201F;border:1px solid #FFC858}' +
    '#demo-tip .x{position:absolute;top:10px;right:10px;width:34px;min-height:34px;padding:0;border-radius:50%;background:transparent;color:#B9D3CF;border:1px solid #1C4A46;font-size:16px}' +
    '#demo-tip button:focus-visible{outline:2px solid #FCF5ED;outline-offset:2px}' +
    '#demo-badge{position:fixed;z-index:99980;top:12px;left:50%;transform:translateX(-50%);padding:6px 12px;border-radius:999px;background:#FFC858;color:#04201F;font:700 12px "JetBrains Mono",monospace;pointer-events:none}' +
    '@media (max-width:520px){#demo-badge{display:none}}' +
    '@media (prefers-reduced-motion:reduce){#demo-spot,#demo-tip,#demo-tip .bar i{transition:none}}';
  document.head.appendChild(css);

  var spot, tip, badge, i = 0, on = false, target = null;
  function build() {
    spot = document.createElement('div'); spot.id = 'demo-spot'; spot.setAttribute('aria-hidden', 'true');
    tip = document.createElement('div'); tip.id = 'demo-tip'; tip.setAttribute('role', 'dialog'); tip.setAttribute('aria-live', 'polite');
    badge = document.createElement('div'); badge.id = 'demo-badge';
    document.body.appendChild(spot); document.body.appendChild(badge); document.body.appendChild(tip);
    tip.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('x')) stop();
      else if (b.classList.contains('prev')) show(i - 1);
      else if (b.classList.contains('next')) { if (i >= STEPS.length - 1) stop(); else show(i + 1); }
    });
  }
  function show(k) {
    // passe les étapes dont l'élément n'est pas affiché
    var dir = k >= i ? 1 : -1, el = null;
    while (k >= 0 && k < STEPS.length && !(el = STEPS[k][0]())) k += dir;
    if (!el) { if (k >= STEPS.length) stop(); return; }
    i = k; target = el;
    var s = STEPS[i], last = i === STEPS.length - 1;
    badge.textContent = T('● Démonstration', '● Demo');
    tip.setAttribute('aria-label', T(s[1], s[3]));
    tip.innerHTML = '<button type="button" class="x" aria-label="' + T('Quitter la démonstration', 'Leave the demo') + '">×</button>' +
      '<p class="n">' + T('Étape', 'Step') + ' ' + (i + 1) + ' / ' + STEPS.length + '</p>' +
      '<h2>' + T(s[1], s[3]) + '</h2><p class="t">' + T(s[2], s[4]) + '</p>' +
      '<div class="bar"><i style="width:' + Math.round((i + 1) / STEPS.length * 100) + '%"></i></div>' +
      '<div class="act">' + (i > 0 ? '<button type="button" class="prev">← ' + T('Précédent', 'Back') + '</button>' : '') +
      '<button type="button" class="next">' + (last ? T('Terminer', 'Finish') : T('Suivant', 'Next') + ' →') + '</button></div>';
    var big = el.getBoundingClientRect().height > window.innerHeight * 0.7;
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: big ? 'start' : 'center' });
    place(); setTimeout(place, 400);
    setTimeout(function () { // si le défilement doux a été interrompu, on recentre
      if (!on || target !== el) return; var q = el.getBoundingClientRect();
      if (!big && (q.top < 0 || q.bottom > window.innerHeight)) el.scrollIntoView({ block: 'center' });
      place();
    }, 900);
    tip.querySelector('.next').focus({ preventScroll: true });
  }
  function place() {
    if (!on || !target) return;
    if (!target.isConnected) { var again = STEPS[i][0](); if (!again) return; target = again; }
    var r = target.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight, pad = 8;
    var top = Math.max(r.top - pad, 4), bottom = Math.min(r.bottom + pad, vh - 4);
    var left = Math.max(r.left - pad, 4), right = Math.min(r.right + pad, vw - 4);
    spot.style.top = top + 'px'; spot.style.left = left + 'px';
    spot.style.width = Math.max(0, right - left) + 'px'; spot.style.height = Math.max(0, bottom - top) + 'px';
    var tw = tip.offsetWidth, th = tip.offsetHeight, gap = 14, y, x;
    if (bottom + gap + th < vh) y = bottom + gap;            // sous l'élément
    else if (top - gap - th > 0) y = top - gap - th;         // au-dessus
    else y = vh - th - 16;                                   // grand élément : en bas de l'écran
    x = Math.min(Math.max(12, (left + right) / 2 - tw / 2), vw - tw - 12);
    tip.style.top = Math.max(12, y) + 'px'; tip.style.left = x + 'px';
  }
  function start() {
    if (on) return; on = true; if (!spot) build();
    spot.hidden = tip.hidden = badge.hidden = false; i = 0; show(0);
  }
  function stop() {
    on = false; target = null;
    if (spot) spot.hidden = tip.hidden = badge.hidden = true;
    if (/[?&]demo\b/.test(location.search)) history.replaceState(null, '', location.pathname.replace(/[^/]*$/, '') + location.hash);
  }
  window.addEventListener('scroll', function () { if (on) place(); }, true);
  window.addEventListener('resize', function () { if (on) place(); });
  // langue changée pendant la visite : la bulle suit
  document.addEventListener('click', function (e) { if (on && e.target.closest && e.target.closest('[aria-label="Langue · Language"]')) setTimeout(function () { show(i); }, 350); }, true);
  document.addEventListener('keydown', function (e) {
    if (!on) return;
    if (e.key === 'Escape') stop();
    else if (e.key === 'ArrowRight' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); if (i >= STEPS.length - 1) stop(); else show(i + 1); }
    else if (e.key === 'ArrowLeft' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); show(i - 1); }
  });

  // Lancement : sur l'accueil, une fois la langue choisie (la fenêtre « Choisis ta langue » doit être fermée).
  window.__cleoDemo = function () {
    if (!/^#\/(Main)?$/.test(location.hash) && location.hash) { if (window.__go) window.__go('Main.dc.html'); }
    var tries = 0;
    (function wait() {
      var askLang = /Choisis ta langue/.test(app().innerText);
      if (!askLang && STEPS.some(function (st) { return st[0](); })) { setTimeout(start, 300); return; }
      if (++tries < 600) setTimeout(wait, 300);
    })();
  };
  if (/[?&]demo\b/.test(location.search)) window.__cleoDemo();
})();
