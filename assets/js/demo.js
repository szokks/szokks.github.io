/* Cléo · démonstration guidée de la page d'accueil.
   Lancement : ?demo dans l'adresse (ex. https://szokks.github.io/?demo), ou bouton « Démonstration guidée » de l’accueil.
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
      'Ton installation en quatre étapes', 'Commence par ton profil. Cléo utilise tes critères pour filtrer les logements et comparer les contrats. Tu peux ensuite suivre tes démarches.',
      'Four steps to moving in', 'Start with your profile. Cléo uses your preferences to filter homes and compare plans. Then you can track your moving checklist.'],
    [sel(['[aria-label="Langue · Language"]']),
      'Bilingue', 'Tout le site passe du français à l’anglais en un clic, sans recharger la page : Cléo s’adresse aussi aux étudiants étrangers qui arrivent à Nancy.',
      'Switch languages', 'Switch between English and French at any time without losing your progress.'],
    [sel(['.configure']),
      'Le configurateur', 'Profil, logement, besoins et contrats actuels : Cléo reconnaît les contrats (RED by SFR, Nickel…) et dit quand on a déjà la meilleure offre. Tant que le profil n’est pas enregistré, seul l’accueil est ouvert.',
      'Your profile', 'Tell Cléo about your budget and current plans to see whether switching could save you money. Save your profile to unlock the other pages.'],
    [sel(['button[aria-label="Ton profil"]', 'button[aria-label="Your profile"]']),
      'L’espace personnel', 'Connexion, tableau de bord, aide, avis et demande de partenariat. Dans Aide, on choisit le thème : sombre, clair ou contraste élevé.',
      'Your profile menu', 'Edit your profile, get help or give feedback. The Help section also lets you choose a light, dark or high-contrast theme.'],
    [sel(['section#parcours']),
      'Le parcours d’Inès', 'Explore les quatre étapes avec un exemple de budget étudiant.',
      'Moving with Inès', 'Explore all four steps using a sample student budget.'],
    [sectionWith(['POURQUOI CLÉO', 'WHY CLÉO']),
      'Le problème', 'Les chiffres du départ de chez les parents : ce qu’il faut avancer avant le premier loyer et ce qui reste une fois le loyer payé. Les sources sont citées.',
      'Moving out in numbers', 'See the upfront costs of renting and how much students have left after paying rent.'],
    [sel(['section#personas']),
      'Pour qui ?', 'Des personas fictifs montrent que le même parcours s’adapte à des situations différentes : premier départ, alternance, colocation…',
      'Who is it for?', 'Fictional personas show how the same journey adapts to different situations: first move, work-study, flat-share…'],
    [sel(['section#budget']),
      'Le budget, avant de signer', 'Loyer et contrats s’additionnent à chaque choix : on voit tout de suite ce qu’il reste pour vivre. Exemple avec Inès, 900 € par mois.',
      'The budget, before signing', 'Rent and contracts add up with every choice, so you instantly see what is left to live on. Example: Inès, €900 a month.'],
    [sel(['section#ia']),
      'Les avis de Cléo', 'Compare tes contrats actuels aux autres offres et repère l’écart de prix mensuel.',
      'Cléo’s advice', 'See how much more or less you would pay each month if you switched plans.'],
    [sel(['section#paye']),
      'Le modèle économique', 'Gratuit pour l’utilisateur : le fournisseur verse une commission à Cléo à chaque souscription, sans hausse de prix. Les montants sont affichés en toute transparence.',
      'How Cléo is funded', 'Cléo is free to use. The demo shows what a provider would pay Cléo if you signed up.'],
    [either(btnByText('Commencer', 'Get started'), sel(['.configure'])),
      'À vous de jouer', 'Ce bouton lance le parcours. Le menu donne accès aux pages Logement, Contrats et Démarches.',
      'Your turn', 'This button starts the journey. The menu links to Housing, Contracts and Paperwork.']
  ];
  var STEPS = PC;
  var en = function () { try { return sessionStorage.getItem('cleo-lang') === 'en'; } catch (e) { return false; } };
  var T = function (fr, e) { return en() ? e : fr; };

  // ---------- interface ----------
  var css = document.createElement('style');
  css.textContent =
    '#demo-spot{position:fixed;z-index:99990;pointer-events:none;border-radius:16px;border:2px solid #FFC858;box-shadow:0 0 0 9999px rgba(2,12,11,.62),0 0 32px rgba(255,200,88,.45);transition:top .35s,left .35s,width .35s,height .35s}' +
    '#demo-tip{position:fixed;max-height:calc(100vh - 24px);overflow:auto;z-index:99995;width:340px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:18px 18px 14px;border-radius:18px;background:#04201F;border:1px solid #FFC858;box-shadow:0 18px 50px rgba(0,0,0,.55);color:#FCF5ED;font-family:"DM Sans",system-ui,sans-serif;transition:top .35s,left .35s}' +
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
    tip.scrollTop=0;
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
  window.__endDemo = stop;
  window.__cleoDemo = function () {
    if (!/^#\/(Main)?$/.test(location.hash) && location.hash) { if (window.__go) window.__go('Main.dc.html'); }
    var tries = 0;
    (function wait() {
      var askLang = /Choisis ta langue/.test(app().innerText);
      if (!askLang && STEPS.some(function (st) { return st[0](); })) { start(); return; }
      if (++tries < 600) setTimeout(wait, 300);
    })();
  };
  if (/[?&]demo\b/.test(location.search)) window.__cleoDemo();
})();
