/* Cléo · configurateur (fenêtre) : profil, logement, besoins et contrats actuels.
   Ouvert par « Configurer mon parcours » (ordinateur), le bouton de l'accueil et l'écran Profil (téléphone).
   Tant que le profil n'est pas enregistré, seul l'accueil est ouvert : les autres pages affichent une fenêtre
   qui invite à configurer son profil (voir window.__cleoGate dans profil.js).
   Le brouillon est gardé pendant la session (sessionStorage « cleo-profil-brouillon »). */
(function () {
  'use strict';
  var P = window.CleoProfil; if (!P) return;
  var V = window.__cleoView || { v: 'pc' }, MOB = V.v === 'mob';
  var DRAFT = 'cleo-profil-brouillon';
  var CATS = ['assurance', 'energie', 'internet', 'mobile', 'banque'];
  var ICON = { assurance: 'a4434ebada8d', energie: '8cb160b33c8a', internet: 'f86400df6033', mobile: 'fe7fdbe5e1ed', banque: 'd279fed05746' };

  function lang() { var l = null; try { l = sessionStorage.getItem('cleo-lang'); } catch (e) {} return l || window.__cleoLang || 'fr'; }
  var en = false;
  function T(fr, e) { return en ? e : fr; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function blank() {
    return { done: false,
      toi: { prenom: '', age: '', situation: '', boursier: '', garant: '', date: '' },
      logement: { budget: '', loyer: '', type: '', meuble: '', destination: '', mode: '', minutes: '' },
      besoins: { data: '', etranger: '', internet: '', energie: '', banque: [], assurance: '' },
      contrats: { assurance: {}, energie: {}, internet: {}, mobile: {}, banque: {} } };
  }
  function merge(a, b) { var o = JSON.parse(JSON.stringify(a)); for (var k in b) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) o[k] = Object.assign({}, o[k] || {}, b[k]); else o[k] = b[k]; } return o; }
  function loadDraft() { var d = null; try { d = JSON.parse(sessionStorage.getItem(DRAFT) || 'null'); } catch (e) {} var p = P.get(); return merge(blank(), d || (p && !p.exemple ? p : {})); }
  function saveDraft() { try { sessionStorage.setItem(DRAFT, JSON.stringify(data)); } catch (e) {} }
  function getPath(path) { var o = data; path.split('.').forEach(function (k) { o = o == null ? o : o[k]; }); return o; }
  function setPath(path, v) { var ks = path.split('.'), o = data; for (var i = 0; i < ks.length - 1; i++) { if (o[ks[i]] == null) o[ks[i]] = {}; o = o[ks[i]]; } o[ks[ks.length - 1]] = v; saveDraft(); }

  // ---------- questions ----------
  // [type, chemin, libellé FR, libellé EN, options|aide]
  var C = function (v, fr, e) { return [v, fr, e]; };
  var STEPS = [
    { fr: 'Toi', en: 'You', q: [
      ['text', 'toi.prenom', 'Ton prénom', 'Your first name', { ph: ['Par exemple : Inès', 'For example: Inès'], auto: 'given-name' }],
      ['num', 'toi.age', 'Ton âge', 'Your age', { min: 15, max: 35, suf: ['ans', 'years'] }],
      ['chips', 'toi.situation', 'Ta situation à la rentrée', 'Your situation this year', [C('etudiant', 'Étudiant·e', 'Student'), C('alternant', 'En alternance', 'Work-study'), C('actif', 'Jeune actif·ve', 'Young worker'), C('recherche', 'En recherche d’emploi', 'Job hunting')]],
      ['chips', 'toi.boursier', 'Tu es boursier·e du Crous ?', 'Do you get a Crous grant?', [C('oui', 'Oui', 'Yes'), C('non', 'Non', 'No'), C('nsp', 'Je ne sais pas encore', 'Not sure yet')]],
      ['chips', 'toi.garant', 'Qui se porte garant pour ton loyer ?', 'Who guarantees your rent?', [C('parents', 'Mes parents', 'My parents'), C('visale', 'Visale (gratuit)', 'Visale (free)'), C('aucun', 'Personne pour l’instant', 'Nobody yet')]],
      ['date', 'toi.date', 'Quand emménages-tu ?', 'When are you moving in?', {}]
    ] },
    { fr: 'Logement', en: 'Home', q: [
      ['num', 'logement.budget', 'Ton argent chaque mois, tout compris (bourse, APL, aide des parents, salaire)', 'Your money each month, all in (grant, housing aid, parents, wages)', { min: 0, max: 5000, step: 50, suf: ['€ / mois', '€ / month'], ph: ['900', '900'] }],
      ['num', 'logement.loyer', 'Loyer maximum, charges comprises', 'Maximum rent, charges included', { min: 0, max: 3000, step: 10, suf: ['€ / mois', '€ / month'], ph: ['500', '500'] }],
      ['chips', 'logement.type', 'Ce que tu cherches', 'What you are looking for', [C('studio', 'Studio', 'Studio'), C('t1', 'T1 ou T2', '1 or 2 rooms'), C('coloc', 'Colocation', 'Flat-share'), C('residence', 'Résidence étudiante', 'Student residence')]],
      ['chips', 'logement.meuble', 'Meublé ?', 'Furnished?', [C('oui', 'Meublé', 'Furnished'), C('non', 'Vide', 'Unfurnished'), C('egal', 'Peu importe', 'Either')]],
      ['dest', 'logement.destination', 'Ta destination : fac, école ou travail', 'Where you go every day: university, school or work', { ph: ['Par exemple : Campus Lettres et Sciences humaines', 'For example: Campus Lettres et Sciences humaines'] }],
      ['chips', 'logement.mode', 'Comment t’y rends-tu ?', 'How do you get there?', [C('pied', 'À pied', 'On foot'), C('velo', 'À vélo', 'By bike'), C('transports', 'Transports', 'Public transport'), C('voiture', 'Voiture', 'By car')]],
      ['chips', 'logement.minutes', 'Temps de trajet maximum', 'Longest commute you accept', [C(10, '10 min', '10 min'), C(15, '15 min', '15 min'), C(20, '20 min', '20 min'), C(30, '30 min', '30 min')]]
    ] },
    { fr: 'Besoins', en: 'Needs', q: [
      ['chips', 'besoins.data', 'Ta consommation de data mobile par mois', 'Your mobile data use per month', [C('petit', 'Moins de 20 Go', 'Under 20 GB'), C('moyen', '20 à 100 Go', '20 to 100 GB'), C('gros', 'Plus de 100 Go', 'Over 100 GB')]],
      ['chips', 'besoins.etranger', 'Tu appelles souvent à l’étranger ?', 'Do you often call abroad?', [C('oui', 'Oui', 'Yes'), C('non', 'Non', 'No')]],
      ['chips', 'besoins.internet', 'Internet à la maison', 'Home internet', [C('box', 'Il me faut une box', 'I need a box'), C('inclus', 'Compris dans le logement', 'Included in the rent'), C('aucun', 'Pas besoin, mon forfait suffit', 'No need, my phone plan is enough')]],
      ['chips', 'besoins.energie', 'L’électricité', 'Electricity', [C('contrat', 'Contrat à mon nom', 'A contract in my name'), C('inclus', 'Comprise dans les charges', 'Included in the charges')]],
      ['multi', 'besoins.banque', 'Ce qui compte pour ta banque (plusieurs choix)', 'What matters for your bank (pick several)', [C('gratuite', 'Un compte gratuit', 'A free account'), C('voyage', 'Voyages, Erasmus', 'Travel, Erasmus'), C('especes', 'Déposer des espèces', 'Paying in cash')]],
      ['chips', 'besoins.assurance', 'Assurance habitation', 'Home insurance', [C('souscrire', 'À souscrire', 'I need one'), C('deja', 'J’en ai déjà une', 'I already have one'), C('incluse', 'Fournie par ma résidence', 'Provided by my residence')]]
    ] },
    { fr: 'Contrats actuels', en: 'Current contracts', contrats: true },
    { fr: 'Récap', en: 'Summary', recap: true }
  ];

  // ---------- fenêtre ----------
  var css = '' +
    '#cfg,#cfg-lock{position:fixed;top:0;right:0;bottom:0;left:0;z-index:100001;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;background:rgba(2,19,18,.84);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#FCF5ED;font-family:"DM Sans",system-ui,sans-serif;animation:cfgIn .25s ease both}' +
    '#cfg[hidden],#cfg-lock[hidden]{display:none}' +
    '@keyframes cfgIn{from{opacity:0}to{opacity:1}}@keyframes cfgUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
    '#cfg .box,#cfg-lock .box{position:relative;width:100%;max-width:780px;max-height:92vh;display:flex;flex-direction:column;border-radius:26px;background:#0A2E2C;border:1px solid #2A9D8F;box-shadow:0 0 60px rgba(42,157,143,.25);animation:cfgUp .3s ease both;overflow:hidden}' +
    '#cfg-lock .box{max-width:520px;padding:30px}' +
    '#cfg header{padding:24px 28px 16px;border-bottom:1px solid #1C4A46}' +
    '#cfg .tag,#cfg-lock .tag{margin:0;font-family:"JetBrains Mono",monospace;font-size:12px;color:#5CC4B5;letter-spacing:.02em}' +
    '#cfg h2,#cfg-lock h2{margin:6px 0 0;font-size:28px;line-height:1.15;letter-spacing:-.02em}' +
    '#cfg .x,#cfg-lock .x{position:absolute;top:16px;right:16px;width:44px;height:44px;border-radius:50%;border:1px solid #1C4A46;background:transparent;color:#FCF5ED;font-size:22px;cursor:pointer}' +
    '#cfg .x:hover,#cfg-lock .x:hover{border-color:#FFC858}' +
    '#cfg ol.steps{list-style:none;display:flex;gap:6px;margin:16px 0 0;padding:0;font-family:"JetBrains Mono",monospace;font-size:12px;flex-wrap:wrap}' +
    '#cfg ol.steps button{font:inherit;color:#B9D3CF;background:transparent;border:1px solid #1C4A46;border-radius:999px;padding:7px 12px;cursor:pointer;min-height:34px}' +
    '#cfg ol.steps button[aria-current=step]{background:#FFC858;color:#04201F;border-color:#FFC858;font-weight:700}' +
    '#cfg ol.steps button.ok{color:#5CC4B5;border-color:#2A9D8F}' +
    '#cfg .body{flex:1 1 auto;overflow-y:auto;padding:22px 28px;scrollbar-gutter:stable}' +
    '#cfg .lead{margin:0 0 18px;color:#B9D3CF;font-size:15px;line-height:1.55}' +
    '#cfg .q{margin:0 0 20px;padding:0;border:0}' +
    '#cfg .q>legend,#cfg .q>label{display:block;margin:0 0 9px;font-size:15px;font-weight:700;padding:0}' +
    '#cfg .chips{display:flex;flex-wrap:wrap;gap:8px}' +
    '#cfg .chip{font:inherit;font-size:14px;color:#FCF5ED;background:rgba(2,22,21,.6);border:1px solid #1C4A46;border-radius:999px;padding:9px 15px;min-height:40px;cursor:pointer;transition:border-color .2s,background .2s}' +
    '#cfg .chip:hover{border-color:#FFC858}' +
    '#cfg .chip[aria-pressed=true]{background:#FFC858;color:#04201F;border-color:#FFC858;font-weight:700}' +
    '#cfg .field{display:flex;align-items:center;gap:10px}' +
    '#cfg input{font:inherit;font-size:16px;color:#FCF5ED;background:#021615;border:1px solid #1C4A46;border-radius:12px;padding:11px 14px;min-height:44px;box-sizing:border-box;width:100%;max-width:420px;color-scheme:dark}' +
    '#cfg input[type=number]{max-width:140px}#cfg input.prix{max-width:120px}' +
    '#cfg input:focus{outline:2px solid #FFC858;outline-offset:1px;border-color:#FFC858}' +
    '#cfg .suf{font-family:"JetBrains Mono",monospace;font-size:13px;color:#B9D3CF;white-space:nowrap}' +
    '#cfg .ct{display:grid;grid-template-columns:44px 1fr;gap:6px 14px;align-items:start;padding:16px;margin:0 0 12px;border:1px solid #1C4A46;border-radius:18px;background:rgba(2,22,21,.5)}' +
    '#cfg .ct img{width:44px;height:44px;object-fit:contain;grid-row:span 3}' +
    '#cfg .ct h3{margin:0;font-size:16px}' +
    '#cfg .ct .row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}' +
    '#cfg .ct .row input:first-child{flex:1 1 200px}' +
    '#cfg .rec{margin:0;font-size:14px;line-height:1.45;color:#B9D3CF;min-height:20px}' +
    '#cfg .rec b{color:#FCF5ED}' +
    '#cfg .v{display:inline-block;margin-top:2px;padding:4px 10px;border-radius:999px;font-family:"JetBrains Mono",monospace;font-size:11px;font-weight:700;letter-spacing:.02em}' +
    '#cfg .v.meilleure,#cfg .v.inclus{background:#5CC4B5;color:#04201F}#cfg .v.economie{background:#FF8243;color:#04201F}#cfg .v.a-souscrire,#cfg .v.a-comparer{background:#0F3936;color:#FCF5ED;border:1px solid #2A9D8F}' +
    '#cfg .sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0 0 18px}' +
    '#cfg .sum div{padding:12px 14px;border:1px solid #1C4A46;border-radius:14px;background:rgba(2,22,21,.5)}' +
    '#cfg .sum dt{font-family:"JetBrains Mono",monospace;font-size:11px;color:#5CC4B5}#cfg .sum dd{margin:4px 0 0;font-weight:700}' +
    '#cfg footer{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:16px 28px;border-top:1px solid #1C4A46;background:#08292A}' +
    '#cfg footer .sp{flex:1}' +
    '#cfg .btn,#cfg-lock .btn{font:inherit;font-size:15px;font-weight:700;border-radius:999px;padding:12px 20px;min-height:46px;cursor:pointer;border:1px solid #2A9D8F;background:transparent;color:#FCF5ED}' +
    '#cfg .btn:hover,#cfg-lock .btn:hover{border-color:#FFC858}' +
    '#cfg .btn.go,#cfg-lock .btn.go{background:#FF8243;border-color:#FF8243;color:#04201F;box-shadow:0 0 24px rgba(255,130,67,.35)}' +
    '#cfg .lnk{font:inherit;font-size:13px;background:none;border:0;color:#B9D3CF;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:8px 4px;min-height:36px}' +
    '#cfg .lnk:hover{color:#FFC858}' +
    '#cfg .ok-big{font-size:44px;line-height:1;margin:0 0 6px}' +
    '#cfg-lock p.t{margin:14px 0 0;color:#B9D3CF;font-size:16px;line-height:1.55}' +
    '#cfg-lock .acts{display:flex;flex-direction:column;gap:10px;margin-top:22px}' +
    '#cfg .vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}' +
    /* téléphone : fenêtre plein écran dans le cadre */
    '.v-mob #cfg,.v-mob #cfg-lock{position:absolute;inset:12px;border-radius:46px;padding:0;align-items:flex-end;overflow:hidden}' +
    '.v-mob.full #cfg,.v-mob.full #cfg-lock{position:fixed;inset:0;border-radius:0}' +
    '.v-mob #cfg .box{max-height:100%;height:calc(100% - 28px);border-radius:26px 26px 0 0;border-bottom:0}' +
    '.v-mob #cfg-lock .box{border-radius:26px 26px 0 0;border-bottom:0;padding:26px 22px calc(26px + env(safe-area-inset-bottom))}' +
    '.v-mob #cfg header{padding:20px 20px 12px}.v-mob #cfg h2{font-size:23px;padding-right:44px}.v-mob #cfg .body{padding:18px 20px}' +
    '.v-mob #cfg footer{padding:12px 16px calc(12px + env(safe-area-inset-bottom))}.v-mob #cfg footer .btn{flex:1 1 auto;padding:12px 14px}' +
    '.v-mob #cfg ol.steps{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.v-mob #cfg ol.steps button{white-space:nowrap}' +
    '.v-mob #cfg .ct{grid-template-columns:36px 1fr;padding:14px}.v-mob #cfg .ct img{width:36px;height:36px}' +
    'html.cfg-open,html.cfg-open body{overflow:hidden}' +
    '#cfg .body,#cfg-lock .box{overscroll-behavior:contain;min-height:0}' +
    '#cfg-lock .box{box-sizing:border-box;overflow-y:auto}' +
    '#cfg .q,#cfg input,#cfg .ct>*,#cfg .sum dd{min-width:0;overflow-wrap:anywhere}' +
    '#cfg .tag,#cfg-lock .tag,#cfg-lock h2{padding-right:42px}' +
    '@media (max-width:699px),(max-height:560px){' +
      '#cfg,#cfg-lock{padding:0;align-items:flex-end}' +
      '#cfg .box,#cfg-lock .box{max-height:98vh;max-height:98dvh;border-radius:22px 22px 0 0}' +
      '#cfg .box{height:94vh;height:94dvh}' +
      '#cfg-lock .box{padding:24px 20px calc(20px + env(safe-area-inset-bottom))}' +
      '#cfg header{padding:16px 16px 10px}#cfg h2,#cfg-lock h2{font-size:23px;padding-right:42px}' +
      '#cfg ol.steps{display:grid;grid-auto-flow:column;grid-auto-columns:max-content;overflow-x:auto;margin-top:10px;padding:4px;scrollbar-width:none}' +
      '#cfg ol.steps::-webkit-scrollbar{display:none}#cfg ol.steps button{min-height:40px}' +
      '#cfg .body{padding:16px}#cfg .chip{min-height:44px}' +
      '#cfg .ct{grid-template-columns:32px minmax(0,1fr);padding:12px;gap:8px 10px}' +
      '#cfg .ct img{width:32px;height:32px}#cfg .ct .row,#cfg .ct .rec{grid-column:1/-1}' +
      '#cfg .ct img{grid-row:1}#cfg .ct h3{align-self:center}' +
      '#cfg footer{padding:10px 14px calc(10px + env(safe-area-inset-bottom));gap:6px}' +
      '#cfg footer .sp{display:none}#cfg footer .btn{flex:1 1 auto;padding:10px;font-size:14px}' +
      '#cfg footer .lnk{flex:1 1 130px;min-height:44px}#cfg .x,#cfg-lock .x{right:12px;top:10px}' +
    '}' +
    '@media (max-height:480px){#cfg header .tag,#cfg header ol.steps{display:none}#cfg header{padding:10px 16px 16px}#cfg .x{top:4px}#cfg .box{height:100%;max-height:100%}}' +
    '@media (prefers-reduced-motion:reduce){#cfg,#cfg-lock,#cfg .box,#cfg-lock .box{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function mountPoint() { return MOB ? document.getElementById('frame') : document.body; }
  var box = document.createElement('div'); box.id = 'cfg'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'cfg-title');
  var lock = document.createElement('div'); lock.id = 'cfg-lock'; lock.hidden = true;
  lock.setAttribute('role', 'dialog'); lock.setAttribute('aria-modal', 'true'); lock.setAttribute('aria-labelledby', 'cfg-lock-title');
  mountPoint().appendChild(box); mountPoint().appendChild(lock);

  var data = loadDraft(), step = 0, saved = false, lastFocus = null, wanted = null;

  // ---------- rendu ----------
  function q(item) {
    var type = item[0], path = item[1], label = T(item[2], item[3]), o = item[4] || {}, id = 'cfg-' + path.replace('.', '-'), v = getPath(path);
    if (type === 'chips' || type === 'multi') {
      return '<fieldset class="q"><legend>' + esc(label) + '</legend><div class="chips">' + o.map(function (c) {
        var on = type === 'multi' ? (v || []).indexOf(c[0]) >= 0 : String(v) === String(c[0]);
        return '<button type="button" class="chip" data-' + type + '="' + path + '" data-val="' + c[0] + '" aria-pressed="' + on + '">' + esc(T(c[1], c[2])) + '</button>';
      }).join('') + '</div></fieldset>';
    }
    var inp = type === 'num' ? '<input id="' + id + '" type="number" inputmode="numeric" data-path="' + path + '" min="' + o.min + '" max="' + o.max + '"' + (o.step ? ' step="' + o.step + '"' : '') + (o.ph ? ' placeholder="' + esc(T(o.ph[0], o.ph[1])) + '"' : '') + ' value="' + esc(v) + '">'
      : type === 'date' ? '<input id="' + id + '" type="date" data-path="' + path + '" value="' + esc(v) + '">'
      : '<input id="' + id + '" type="text" data-path="' + path + '"' + (o.auto ? ' autocomplete="' + o.auto + '"' : ' autocomplete="off"') + (type === 'dest' ? ' list="cfg-lieux"' : '') + (o.ph ? ' placeholder="' + esc(T(o.ph[0], o.ph[1])) + '"' : '') + ' value="' + esc(v) + '">';
    return '<div class="q"><label for="' + id + '">' + esc(label) + '</label><div class="field">' + inp + (o.suf ? '<span class="suf">' + esc(T(o.suf[0], o.suf[1])) + '</span>' : '') + '</div></div>';
  }
  function asked(cat) {
    var b = data.besoins;
    if (cat === 'energie' && b.energie === 'inclus') return false;
    if (cat === 'internet' && (b.internet === 'inclus' || b.internet === 'aucun')) return false;
    if (cat === 'assurance' && b.assurance !== 'deja') return false;
    return true;
  }
  function catName(cat) { return P.CAT_NAMES[cat][en ? 1 : 0]; }
  function vClass(v) { return { meilleure: T('✓ DÉJÀ LA MEILLEURE OFFRE', '✓ ALREADY THE BEST DEAL'), economie: T('ÉCONOMIE POSSIBLE', 'YOU CAN SAVE'), inclus: T('✓ RIEN À FAIRE', '✓ NOTHING TO DO'), 'a-souscrire': T('À SOUSCRIRE', 'TO SIGN UP'), 'a-comparer': T('PRIX À INDIQUER', 'PRICE NEEDED') }[v]; }
  function recLine(cat) {
    var c = data.contrats[cat] || {};
    if (!c.fournisseur) return T('Pas de contrat pour l’instant ? Laisse vide : Cléo te proposera la meilleure offre.', 'No contract yet? Leave it empty: Cléo will suggest the best deal.');
    var r = P.recognize(cat, c.fournisseur), v = P.verdict(cat, data, en);
    var head = r ? T('Cléo reconnaît <b>' + esc(r.name) + '</b>.', 'Cléo recognises <b>' + esc(r.name) + '</b>.') : T('Fournisseur non reconnu : indique ton prix pour comparer.', 'Provider not recognised: add your price to compare.');
    return head + ' <span class="v ' + v.v + '">' + vClass(v.v) + '</span><br>' + esc(v.text);
  }
  function contratsStep() {
    var list = CATS.filter(asked);
    var h = '<p class="lead">' + T('Écris le nom de ton fournisseur, même approximatif (par exemple « red by sfr » ou « nickel bank ») : Cléo le reconnaît et te dit si tu as déjà la meilleure offre.', 'Type your provider’s name, even roughly (for example “red by sfr” or “nickel bank”): Cléo recognises it and tells you whether you already have the best deal.') + '</p>';
    h += list.map(function (cat) {
      var c = data.contrats[cat] || {}, id = 'cfg-c-' + cat;
      return '<div class="ct"><img src="' + (window.__cleoBase || '') + 'assets/img/' + ICON[cat] + '.webp" alt=""><h3><label for="' + id + '">' + esc(catName(cat)) + '</label></h3>' +
        '<div class="row"><input id="' + id + '" type="text" list="cfg-prov-' + cat + '" autocomplete="off" data-four="' + cat + '" placeholder="' + esc(T('Ton fournisseur actuel', 'Your current provider')) + '" value="' + esc(c.fournisseur || '') + '">' +
        '<input class="prix" type="text" inputmode="decimal" data-prix="' + cat + '" aria-label="' + esc(T('Prix par mois, ', 'Price per month, ') + catName(cat)) + '" placeholder="' + T('0,00', '0.00') + '" value="' + esc(c.prix == null ? '' : String(c.prix).replace('.', en ? '.' : ',')) + '"><span class="suf">' + T('€ / mois', '€ / month') + '</span></div>' +
        '<p class="rec" data-rec="' + cat + '" aria-live="polite">' + recLine(cat) + '</p>' +
        '<datalist id="cfg-prov-' + cat + '">' + P.PROV[cat].map(function (p) { return '<option value="' + esc(p[0]) + '">'; }).join('') + '</datalist></div>';
    }).join('');
    var skipped = CATS.filter(function (c) { return !asked(c); });
    if (skipped.length) h += '<p class="lead" style="margin-top:6px">' + T('Pas de question sur : ', 'Nothing to ask about: ') + skipped.map(catName).join(', ') + T(' (d’après tes besoins).', ' (based on your needs).') + '</p>';
    return h;
  }
  function label(path, val) {
    var item = null; STEPS.forEach(function (s) { (s.q || []).forEach(function (x) { if (x[1] === path) item = x; }); });
    var o = item && Array.isArray(item[4]) ? item[4].filter(function (c) { return String(c[0]) === String(val); })[0] : null;
    return o ? T(o[1], o[2]) : val;
  }
  function recapStep() {
    var t = data.toi, l = data.logement, dash = '—';
    var cells = [
      [T('PRÉNOM', 'NAME'), t.prenom || dash], [T('SITUATION', 'SITUATION'), t.situation ? label('toi.situation', t.situation) : dash],
      [T('BUDGET', 'BUDGET'), l.budget ? P.euro(+l.budget, en) + T(' / mois', ' / month') : dash], [T('LOYER MAX', 'MAX RENT'), l.loyer ? P.euro(+l.loyer, en) : dash],
      [T('LOGEMENT', 'HOME'), l.type ? label('logement.type', l.type) : dash], [T('TRAJET', 'COMMUTE'), l.minutes ? l.minutes + ' min' + (l.mode ? ', ' + label('logement.mode', l.mode).toLowerCase() : '') : dash]
    ];
    var h = '<p class="lead">' + T('Voici ce que Cléo a compris. Tu pourras tout modifier plus tard avec « Configurer mon parcours ».', 'Here is what Cléo understood. You can change everything later with “Set up my journey”.') + '</p>';
    h += '<dl class="sum">' + cells.map(function (c) { return '<div><dt>' + esc(c[0]) + '</dt><dd>' + esc(c[1]) + '</dd></div>'; }).join('') + '</dl>';
    h += CATS.map(function (cat) {
      var v = P.verdict(cat, data, en);
      return '<div class="ct"><img src="' + (window.__cleoBase || '') + 'assets/img/' + ICON[cat] + '.webp" alt=""><h3>' + esc(catName(cat)) + '</h3><p class="rec"><span class="v ' + v.v + '">' + vClass(v.v) + '</span><br>' + esc(v.text) + '</p></div>';
    }).join('');
    return h;
  }
  function doneStep() {
    var p = data.toi.prenom;
    return '<p class="ok-big" aria-hidden="true">✓</p><p class="lead" style="font-size:17px;color:#FCF5ED">' +
      T('C’est enregistré' + (p ? ', ' + esc(p) : '') + ' ! Tout le site est maintenant ouvert : Cléo a adapté les contrats à ton profil, et tu peux revenir sur chaque partie quand tu en as besoin.',
        'All saved' + (p ? ', ' + esc(p) : '') + '! The whole site is now open: Cléo has tailored the contracts to your profile, and you can come back to any part whenever you need it.') + '</p>' +
      '<p class="lead">' + T('Ton profil reste dans ce navigateur, il n’est envoyé nulle part.', 'Your profile stays in this browser and is never sent anywhere.') + '</p>';
  }

  function render(focusSel) {
    en = lang() === 'en';
    var s = STEPS[step], last = STEPS.length - 1;
    var title = saved ? T('Profil enregistré', 'Profile saved') : step === 0 ? T('Configure ton profil', 'Set up your profile') : T(s.fr, s.en);
    var h = '<div class="box"><header><p class="tag">┌── ' + T('CONFIGURATEUR CLÉO', 'CLÉO SET-UP') + (saved ? '' : ' · ' + T('ÉTAPE ', 'STEP ') + (step + 1) + '/' + STEPS.length) + '</p>' +
      '<h2 id="cfg-title">' + esc(title) + '</h2><button type="button" class="x" data-act="close" aria-label="' + T('Fermer', 'Close') + '">×</button>';
    if (!saved) h += '<ol class="steps" aria-label="' + T('Étapes du configurateur', 'Set-up steps') + '">' + STEPS.map(function (x, i) {
      return '<li><button type="button" data-goto="' + i + '"' + (i === step ? ' aria-current="step"' : '') + (i < step ? ' class="ok"' : '') + '>' + (i < step ? '✓ ' : (i + 1) + '. ') + esc(T(x.fr, x.en)) + '</button></li>';
    }).join('') + '</ol>';
    h += '</header><div class="body">';
    if (saved) h += doneStep();
    else if (s.contrats) h += contratsStep();
    else if (s.recap) h += recapStep();
    else {
      if (step === 0) h += '<p class="lead">' + T('Quelques questions pour que Cléo te connaisse : ta situation, ton logement, tes besoins et tes contrats actuels. Tant que ton profil n’est pas enregistré, seul l’accueil est ouvert.', 'A few questions so Cléo gets to know you: your situation, your home, your needs and your current contracts. Until your profile is saved, only the home page is open.') + '</p>';
      if (step === 2) h += '<p class="lead">' + T('Ces réponses décident des offres que Cléo te conseille dans Contrats.', 'These answers decide which deals Cléo recommends in Contracts.') + '</p>';
      h += s.q.map(q).join('');
    }
    h += '</div><footer>';
    if (saved) {
      h += '<button type="button" class="lnk" data-act="clear">' + T('Effacer mon profil', 'Delete my profile') + '</button><span class="sp"></span>' +
        '<button type="button" class="btn" data-act="goto" data-page="Logement.dc.html">' + T('Mes logements', 'My homes') + '</button>' +
        '<button type="button" class="btn go" data-act="goto" data-page="Contrats.dc.html">' + T('Voir mes contrats →', 'See my contracts →') + '</button>';
    } else {
      if (step === 0) h += '<button type="button" class="lnk" data-act="exemple">' + T('Remplir avec le profil d’exemple (Inès)', 'Use the sample profile (Inès)') + '</button>';
      else h += '<button type="button" class="btn" data-act="prev">← ' + T('Retour', 'Back') + '</button>';
      if (P.done() && step === 0) h += '<button type="button" class="lnk" data-act="clear">' + T('Effacer mon profil', 'Delete my profile') + '</button>';
      h += '<span class="sp"></span>';
      h += step < last ? '<button type="button" class="btn go" data-act="next">' + T('Suivant →', 'Next →') + '</button>'
        : '<button type="button" class="btn go" data-act="save">' + T('Enregistrer mon profil', 'Save my profile') + '</button>';
    }
    h += '</footer></div><datalist id="cfg-lieux">' + ((window.CLEO_DATA && window.CLEO_DATA.lieux) || []).map(function (l) { return '<option value="' + esc(l.n) + '">'; }).join('') + '</datalist>';
    box.innerHTML = h;
    var active = box.querySelector('[aria-current=step]');
    if (active) {
      var strip = active.closest('ol');
      strip.scrollLeft = active.getBoundingClientRect().left - strip.getBoundingClientRect().left - (strip.clientWidth - active.offsetWidth) / 2;
    }
    var f = focusSel && box.querySelector(focusSel);
    if (!f && matchMedia('(max-width:699px), (max-height:560px)').matches) {
      f = box.querySelector('#cfg-title');
      f.tabIndex = -1;
    }
    (f || box.querySelector('.body input, .body button, footer .go') || box.querySelector('.x')).focus({ preventScroll: true });
  }

  // ---------- événements ----------
  box.addEventListener('click', function (e) {
    if (e.target === box) { close(); return; }
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-chips')) { var pth = b.getAttribute('data-chips'), val = b.getAttribute('data-val'); if (/minutes$/.test(pth)) val = +val; setPath(pth, String(getPath(pth)) === String(val) ? '' : val); b.parentNode.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === b && getPath(pth) !== '')); }); return; }
    if (b.hasAttribute('data-multi')) { var pm = b.getAttribute('data-multi'), vm = b.getAttribute('data-val'), arr = (getPath(pm) || []).slice(), k = arr.indexOf(vm); if (k >= 0) arr.splice(k, 1); else arr.push(vm); setPath(pm, arr); b.setAttribute('aria-pressed', String(k < 0)); return; }
    if (b.hasAttribute('data-goto')) { step = +b.getAttribute('data-goto'); render('[aria-current=step]'); return; }
    var act = b.getAttribute('data-act');
    if (act === 'close') close();
    else if (act === 'next') { step = Math.min(STEPS.length - 1, step + 1); render(); box.querySelector('.body').scrollTop = 0; }
    else if (act === 'prev') { step = Math.max(0, step - 1); render(); }
    else if (act === 'save') save(data);
    else if (act === 'exemple') { data = merge(blank(), P.exemple()); save(data); }
    else if (act === 'clear') { P.clear(); try { sessionStorage.removeItem(DRAFT); } catch (x) {} data = blank(); saved = false; step = 0; close(); if (window.__cleoPage !== 'Main.dc.html' && window.__go) window.__go('Main.dc.html'); else refresh(); }
    else if (act === 'goto') { var pg = b.getAttribute('data-page'); wanted = null; close(); if (window.__go) window.__go(pg); }
  });
  box.addEventListener('input', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-path')) { setPath(t.getAttribute('data-path'), t.value); return; }
    var cat = t.getAttribute('data-four') || t.getAttribute('data-prix'); if (!cat) return;
    var c = data.contrats[cat] = data.contrats[cat] || {};
    if (t.hasAttribute('data-four')) {
      c.fournisseur = t.value;
      var r = P.recognize(cat, t.value), pi = box.querySelector('[data-prix=' + cat + ']');
      // prix prérempli avec celui de l'offre reconnue, tant que la personne ne l'a pas saisi elle-même
      if (pi && (!pi.value || pi.__auto)) { if (r && r.price != null) { c.prix = r.price; pi.value = String(r.price).replace('.', en ? '.' : ','); pi.__auto = true; } else if (pi.__auto) { c.prix = ''; pi.value = ''; pi.__auto = false; } }
    } else { c.prix = t.value.replace(',', '.').replace(/[^\d.]/g, ''); t.__auto = false; }
    saveDraft();
    var line = box.querySelector('[data-rec=' + cat + ']'); if (line) line.innerHTML = recLine(cat);
  });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); var n = box.querySelector('footer .go'); if (n) n.click(); return; }
    trap(e, box);
  });
  function trap(e, el) {
    if (e.key !== 'Tab') return;
    var f = Array.prototype.filter.call(el.querySelectorAll('button, input'), function (x) { return x.offsetParent !== null; }); if (!f.length) return;
    if (e.shiftKey && (document.activeElement === f[0] || document.activeElement.id === 'cfg-title')) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }

  function save(p) {
    p.done = true; p.date = new Date().toISOString().slice(0, 10);
    P.save(p); try { sessionStorage.removeItem(DRAFT); } catch (e) {}
    saved = true; render('footer .go'); refresh();
  }
  // la page affichée tient compte du nouveau profil
  function refresh() { var pg = window.__cleoPage; if (pg && pg !== 'Main.dc.html' && window.__go) window.__go(pg); }

  function open(at) {
    lock.hidden = true;
    if (!box.hidden) return;
    lastFocus = document.activeElement;
    saved = false; data = loadDraft();
    step = typeof at === 'number' ? at : 0;
    document.documentElement.classList.add('cfg-open');
    box.hidden = false; render();
  }
  function close() {
    document.documentElement.classList.remove('cfg-open');
    box.hidden = true; box.innerHTML = '';
    var go = saved && wanted; wanted = null; saved = false;
    if (go && window.__go) { window.__go(go); return; }
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }

  // ---------- fenêtre « page verrouillée » ----------
  var PAGE_NAMES = { 'Logement.dc.html': ['Logement', 'Home'], 'Contrats.dc.html': ['Contrats', 'Contracts'], 'Demarches.dc.html': ['Démarches', 'Paperwork'] };
  function showLock(name) {
    if (!box.hidden) return;
    en = lang() === 'en'; wanted = name;
    var pn = PAGE_NAMES[name] ? PAGE_NAMES[name][en ? 1 : 0] : '';
    lastFocus = document.activeElement;
    lock.innerHTML = '<div class="box"><button type="button" class="x" data-act="stay" aria-label="' + T('Fermer', 'Close') + '">×</button>' +
      '<p class="tag">🔒 ' + T('PAGE VERROUILLÉE', 'PAGE LOCKED') + (pn ? ' · ' + esc(pn.toUpperCase()) : '') + '</p>' +
      '<h2 id="cfg-lock-title">' + T('Configure d’abord ton profil', 'Set up your profile first') + '</h2>' +
      '<p class="t">' + T('Cléo a besoin de te connaître pour comparer les logements et les contrats à ta place. Ça prend deux minutes, et ensuite tout le site est ouvert.', 'Cléo needs to know you to compare homes and contracts for you. It takes two minutes, then the whole site is open.') + '</p>' +
      '<div class="acts"><button type="button" class="btn go" data-act="config">' + T('Configurer mon profil', 'Set up my profile') + '</button>' +
      '<button type="button" class="btn" data-act="exemple">' + T('Essayer avec le profil d’exemple (Inès)', 'Try the sample profile (Inès)') + '</button>' +
      '<button type="button" class="btn" data-act="stay" style="border-color:#1C4A46">' + T('Rester sur l’accueil', 'Stay on the home page') + '</button></div></div>';
    document.documentElement.classList.add('cfg-open');
    lock.hidden = false;
    lock.querySelector('.go').focus({ preventScroll: true });
  }
  function hideLock() {
    lock.hidden = true; lock.innerHTML = '';
    document.documentElement.classList.remove('cfg-open');
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }
  lock.addEventListener('click', function (e) {
    if (e.target === lock) { hideLock(); wanted = null; return; }
    var b = e.target.closest('button'); if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'stay') { hideLock(); wanted = null; }
    else if (act === 'config') { var w = wanted; hideLock(); open(); wanted = w; }
    else if (act === 'exemple') { var pg = wanted; hideLock(); wanted = null; P.save(P.exemple()); if (pg && window.__go) window.__go(pg); }
  });
  lock.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); hideLock(); wanted = null; } else trap(e, lock); });

  window.CleoConfig = { open: open, close: close, lock: showLock };
  if (window.__cleoPending) { var pd = window.__cleoPending; window.__cleoPending = null; pd(); }
})();
