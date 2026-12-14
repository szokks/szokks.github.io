// Le parcours demandé reprend après validation du profil.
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
  function loadDraft() { if(P.testing()) return merge(blank(),P.get()); var d = null; try { d = JSON.parse(sessionStorage.getItem(DRAFT) || 'null'); } catch (e) {} var p = P.get(); return merge(blank(), d ? Object.assign(d, { picks:p && p.picks, withC:p && p.withC, home:p && p.home, tasks:p && p.tasks }) : (p || {})); }
  function saveDraft() { if(preview || P.testing()) return; try { sessionStorage.setItem(DRAFT, JSON.stringify(data)); } catch (e) {} }
  function getPath(path) { var o = data; path.split('.').forEach(function (k) { o = o == null ? o : o[k]; }); return o; }
  function setPath(path, v) { var ks = path.split('.'), o = data; for (var i = 0; i < ks.length - 1; i++) { if (o[ks[i]] == null) o[ks[i]] = {}; o = o[ks[i]]; } o[ks[ks.length - 1]] = v; saveDraft(); }

  // ---------- questions ----------
  // [type, chemin, libellé FR, libellé EN, options|aide]
  var C = function (v, fr, e) { return [v, fr, e]; };
  var STEPS = [
    { fr: 'Toi', en: 'You', q: [
      ['text', 'toi.prenom', 'Ton prénom', 'Your first name', { ph: ['Par exemple : Camille', 'For example: Camille'], auto: 'given-name' }],
      ['num', 'toi.age', 'Ton âge', 'Your age', { min: 1, max: 120, suf: ['ans', 'years'] }],
      ['chips', 'toi.situation', 'Ta situation à la rentrée', 'What will you be doing this academic year?', [C('etudiant', 'Étudiant·e', 'Student'), C('alternant', 'En alternance', 'Apprenticeship'), C('actif', 'Jeune actif·ve', 'Young professional'), C('recherche', 'En recherche d’emploi', 'Job hunting')]],
      ['chips', 'toi.boursier', 'Tu es boursier·e du Crous ?', 'Do you get a Crous grant?', [C('oui', 'Oui', 'Yes'), C('non', 'Non', 'No'), C('nsp', 'Je ne sais pas encore', 'Not sure yet')]],
      ['chips', 'toi.garant', 'Qui se porte garant pour ton loyer ?', 'Who guarantees your rent?', [C('parents', 'Mes parents', 'My parents'), C('visale', 'Visale (gratuit)', 'Visale (free)'), C('aucun', 'Personne pour l’instant', 'Nobody yet')]],
      ['date', 'toi.date', 'Quand emménages-tu ?', 'When are you moving in?', {}]
    ] },
    { fr: 'Logement', en: 'Housing', q: [
      ['num', 'logement.budget', 'Budget mensuel, aides et revenus compris', 'Monthly budget, including grants, housing benefits, family support and wages', { min: 0.01, max: 99999999, step: 0.01, suf: ['€ / mois', '€ / month'], ph: ['900', '900'] }],
      ['num', 'logement.loyer', 'Loyer maximum, charges comprises', 'Maximum monthly rent including service charges', { min: 0.01, max: 99999999, step: 0.01, suf: ['€ / mois', '€ / month'], ph: ['500', '500'] }],
      ['chips', 'logement.type', 'Ce que tu cherches', 'What you are looking for', [C('egal', 'Tous les types', 'All types'), C('studio', 'Studio', 'Studio'), C('t1', 'T1 ou T2', 'One- or two-room flat'), C('t3', 'T3 et plus', 'Three rooms or more'), C('coloc', 'Colocation', 'Flat-share'), C('residence', 'Résidence étudiante', 'Student residence')]],
      ['chips', 'logement.meuble', 'Meublé ?', 'Furnished?', [C('oui', 'Meublé', 'Furnished'), C('non', 'Vide', 'Unfurnished'), C('egal', 'Peu importe', 'Either')]],
      ['dest', 'logement.destination', 'Ta destination : fac, école ou travail', 'Where do you study or work?', { ph: ['Par exemple : Campus Lettres et Sciences humaines', 'For example: Campus Lettres et Sciences humaines'] }],
      ['chips', 'logement.mode', 'Comment t’y rends-tu ?', 'How do you get there?', [C('pied', 'À pied', 'On foot'), C('velo', 'À vélo', 'By bike'), C('transports', 'Transports', 'Public transport'), C('voiture', 'Voiture', 'By car')]],
      ['chips', 'logement.minutes', 'Temps de trajet maximum', 'Maximum commute time', [C(10, '10 min', '10 min'), C(15, '15 min', '15 min'), C(20, '20 min', '20 min'), C(30, '30 min', '30 min'), C(45,'45 min','45 min'), C(60,'1 h','1 hour')]]
    ] },
    { fr: 'Besoins', en: 'Needs', q: [
      ['chips', 'besoins.data', 'Ta consommation de data mobile par mois', 'Your mobile data use per month', [C('petit', 'Moins de 20 Go', 'Under 20 GB'), C('moyen', '20 à 100 Go', '20 to 100 GB'), C('gros', 'Plus de 100 Go', 'Over 100 GB')]],
      ['chips', 'besoins.etranger', 'Tu appelles souvent à l’étranger ?', 'Do you often call abroad?', [C('oui', 'Oui', 'Yes'), C('non', 'Non', 'No')]],
      ['chips', 'besoins.internet', 'Internet à la maison', 'Home internet', [C('box', 'Il me faut une box', 'I need broadband'), C('inclus', 'Compris dans le logement', 'Included in the rent'), C('aucun', 'Pas besoin, mon forfait suffit', 'No need, my phone plan is enough')]],
      ['chips', 'besoins.energie', 'L’électricité', 'Electricity', [C('contrat', 'Contrat à mon nom', 'A contract in my name'), C('inclus', 'Comprise dans les charges', 'Included in the rent')]],
      ['multi', 'besoins.banque', 'Ce qui compte pour ta banque (plusieurs choix)', 'Which banking features matter to you? Select all that apply.', [C('gratuite', 'Un compte gratuit', 'A free account'), C('voyage', 'Voyages, Erasmus', 'Travel, Erasmus'), C('especes', 'Déposer des espèces', 'Cash deposits')]],
      ['chips', 'besoins.assurance', 'Assurance habitation', 'Home insurance', [C('souscrire', 'À souscrire', 'I need one'), C('deja', 'J’en ai déjà une', 'I already have one'), C('incluse', 'Fournie par ma résidence', 'Provided by my residence')]]
    ] },
    { fr: 'Contrats actuels', en: 'Current contracts', contrats: true },
    { fr: 'Récap', en: 'Summary', recap: true }
  ];

  // ---------- fenêtre ----------
  var css = '' +
    '#cfg{position:fixed;top:0;right:0;bottom:0;left:0;z-index:100001;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;background:rgba(2,19,18,.84);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#FCF5ED;font-family:"DM Sans",system-ui,sans-serif;animation:cfgIn .25s ease both}' +
    '#cfg[hidden]{display:none}' +
    '@keyframes cfgIn{from{opacity:0}to{opacity:1}}@keyframes cfgUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
    '#cfg .box{position:relative;width:100%;max-width:780px;max-height:92vh;display:flex;flex-direction:column;border-radius:26px;background:#0A2E2C;border:1px solid #2A9D8F;box-shadow:0 0 60px rgba(42,157,143,.25);animation:cfgUp .3s ease both;overflow:hidden}' +
    '#cfg header{padding:24px 28px 16px;border-bottom:1px solid #1C4A46}' +
    '#cfg .tag{margin:0;font-family:"JetBrains Mono",monospace;font-size:12px;color:#5CC4B5;letter-spacing:.02em}' +
    '#cfg h2{margin:6px 0 0;font-size:28px;line-height:1.15;letter-spacing:-.02em}' +
    '#cfg .x{position:absolute;top:16px;right:16px;width:44px;height:44px;border-radius:50%;border:1px solid #1C4A46;background:transparent;color:#FCF5ED;font-size:22px;cursor:pointer}' +
    '#cfg .x:hover{border-color:#FFC858}' +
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
    '#cfg .cfg-error:not(:empty){padding:8px 18px;color:#ffc858}#cfg .ct>*,#cfg .ct .row{min-width:0}#cfg select{width:100%;min-width:0;padding:12px;background:#021615;color:#fcf5ed;border:1px solid #39877f;border-radius:10px;font:inherit;font-size:16px}' +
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
    '#cfg .btn{font:inherit;font-size:15px;font-weight:700;border-radius:999px;padding:12px 20px;min-height:46px;cursor:pointer;border:1px solid #2A9D8F;background:transparent;color:#FCF5ED}' +
    '#cfg .btn:hover{border-color:#FFC858}' +
    '#cfg .btn.go{background:#FF8243;border-color:#FF8243;color:#04201F;box-shadow:0 0 24px rgba(255,130,67,.35)}' +
    '#cfg .lnk{font:inherit;font-size:13px;background:none;border:0;color:#B9D3CF;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:8px 4px;min-height:36px}' +
    '#cfg .lnk:hover{color:#FFC858}' +
    '#cfg .ok-big{font-size:44px;line-height:1;margin:0 0 6px}' +
    '#cfg .vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}' +
    /* téléphone : fenêtre plein écran dans le cadre */
    '.v-mob #cfg .box{max-height:100%;height:calc(100% - 28px);border-radius:26px 26px 0 0;border-bottom:0}' +
    '.v-mob #cfg header{padding:20px 20px 12px}.v-mob #cfg h2{font-size:23px;padding-right:44px}.v-mob #cfg .body{padding:18px 20px}' +
    '.v-mob #cfg footer{padding:12px 16px calc(12px + env(safe-area-inset-bottom))}.v-mob #cfg footer .btn{flex:1 1 auto;padding:12px 14px}' +
    '.v-mob #cfg ol.steps{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.v-mob #cfg ol.steps button{white-space:nowrap}' +
    '.v-mob #cfg .ct{grid-template-columns:36px 1fr;padding:14px}.v-mob #cfg .ct img{width:36px;height:36px}' +
    'html.cfg-open,html.cfg-open body{overflow:hidden}' +
    '#cfg .body{overscroll-behavior:contain;min-height:0}' +
    '#cfg .q,#cfg input,#cfg .ct>*,#cfg .sum dd{min-width:0;overflow-wrap:anywhere}' +
    '#cfg .tag{padding-right:42px}' +
    '@media (max-width:699px),(max-height:560px){' +
      '#cfg{padding:0;align-items:flex-end}' +
      '#cfg .box{max-height:98vh;max-height:98dvh;border-radius:22px 22px 0 0}' +
      '#cfg .box{height:94vh;height:94dvh}' +
      '#cfg header{padding:16px 16px 10px}#cfg h2{font-size:23px;padding-right:42px}' +
      '#cfg ol.steps{display:grid;grid-auto-flow:column;grid-auto-columns:max-content;overflow-x:auto;margin-top:10px;padding:4px;scrollbar-width:none}' +
      '#cfg ol.steps::-webkit-scrollbar{display:none}#cfg ol.steps button{min-height:40px}' +
      '#cfg .body{padding:16px}#cfg .chip{min-height:44px}' +
      '#cfg .ct{grid-template-columns:32px minmax(0,1fr);padding:12px;gap:8px 10px}' +
      '#cfg .ct img{width:32px;height:32px}#cfg .ct .row,#cfg .ct .rec{grid-column:1/-1}' +
      '#cfg .ct img{grid-row:1}#cfg .ct h3{align-self:center}' +
      '#cfg footer{padding:10px 14px calc(10px + env(safe-area-inset-bottom));gap:6px}' +
      '#cfg footer .sp{display:none}#cfg footer .btn{flex:1 1 auto;padding:10px;font-size:14px}' +
      '#cfg footer .lnk{flex:1 1 130px;min-height:44px}#cfg .x{right:12px;top:10px}' +
    '}' +
    '@media (max-height:480px){#cfg header .tag,#cfg header ol.steps{display:none}#cfg header{padding:10px 16px 16px}#cfg .x{top:4px}#cfg .box{height:100%;max-height:100%}}' +
    '@media (prefers-reduced-motion:reduce){#cfg,#cfg .box{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function mountPoint() { return MOB ? document.getElementById('frame') : document.body; }
  var box = document.createElement('div'); box.id = 'cfg'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'cfg-title');
  mountPoint().appendChild(box);
  var preview = false, data = loadDraft(), step = 0, saved = false, lastFocus = null, wanted = null;

  // ---------- rendu ----------
  function q(item) {
    var type = item[0], path = item[1], label = T(item[2], item[3]), o = item[4] || {}, id = 'cfg-' + path.replace('.', '-'), v = getPath(path);
    if (type === 'chips' || type === 'multi') {
      return '<fieldset class="q"><legend>' + esc(label) + '</legend><div class="chips">' + o.map(function (c) {
        var on = type === 'multi' ? (v || []).indexOf(c[0]) >= 0 : String(v) === String(c[0]);
        return '<button type="button" class="chip" data-' + type + '="' + path + '" data-val="' + c[0] + '" aria-pressed="' + on + '">' + esc(T(c[1], c[2])) + '</button>';
      }).join('') + '</div></fieldset>';
    }
    var inp = type === 'num' ? '<input id="' + id + '" type="number" inputmode="decimal" data-path="' + path + '" min="' + o.min + '" max="' + o.max + '"' + (o.step ? ' step="' + o.step + '"' : '') + (o.ph ? ' placeholder="' + esc(T(o.ph[0], o.ph[1])) + '"' : '') + ' value="' + esc(v) + '">'
      : type === 'date' ? '<input id="' + id + '" type="date" data-path="' + path + '" value="' + esc(v) + '">'
      : '<input id="' + id + '" type="text" data-path="' + path + '"' + (o.auto ? ' autocomplete="' + o.auto + '"' : ' autocomplete="off"') + (type === 'dest' ? ' list="cfg-lieux"' : '') + (o.ph ? ' placeholder="' + esc(T(o.ph[0], o.ph[1])) + '"' : '') + ' value="' + esc(v) + '">';
    return '<div class="q"><label for="' + id + '">' + esc(label) + '</label><div class="field">' + inp + (o.suf ? '<span class="suf">' + esc(T(o.suf[0], o.suf[1])) + '</span>' : '') + '</div></div>';
  }
  function catName(k) { return P.CAT_NAMES[k][en ? 1 : 0]; }
  function contractsRow(k, recap) {
    const g = P.group(k,data,en), id = 'cfg-c-'+k;
    const now = g.current;
    const plan = o => o.name + ' · ' + (en ? o.kindEn : o.kind) + ' · ' + P.rate(o,en);
    let field = '';
    if (!recap && !g.skip) {
      // Le formulaire doit aussi proposer les offres écartées par les préférences.
      const all = window.CLEO_CATALOGUE.cats.find(c=>c.key===k).offers;
      const plans = all.map(o=>g.offers.find(x=>x.id===o.id) || o);
      if (now && now.id.endsWith('-other')) plans.push(now);
      const options = plans.map(o => '<option value="'+o.id+'"'+(now && now.id===o.id ? ' selected' : '')+'>'+esc(plan(o))+'</option>').join('');
      const other = now && now.id.endsWith('-other') ? '' : '<option value="'+k+'-other">'+T('Autre offre hors catalogue','Other plan outside the catalogue')+'</option>';
      field = '<div class="row"><select id="'+id+'" data-plan="'+k+'" aria-label="'+esc(catName(k))+'"><option value="">'+T('Aucun contrat','No current plan')+'</option>'+options+other+'</select></div>';
    }
    const detail = g.skip ? g.text : (now ? plan(now) : T('Aucun contrat','No current plan'))+
      (preview ? '' : ' · '+g.heading(now || g.active)+' '+(now ? g.advice(now) : g.text));
    return '<div class="ct"><img src="'+(window.__cleoBase || '')+'assets/img/'+ICON[k]+'.webp" alt=""><h3>'+esc(catName(k))+'</h3>'+field+
      '<p class="rec" aria-live="polite" data-rec="'+k+'">'+esc(detail)+'</p></div>';
  }
  function contratsStep() {
    return '<p class="lead">'+T('Sélectionne les formules que tu détiens déjà. Tarifs de décembre 2026, hors frais ponctuels. Électricité estimée pour 1 100 kWh/an.', 'Select your current plans. Prices are from December 2026 and exclude one-off fees. Electricity is based on 1,100 kWh per year.')+'</p>'+CATS.map(k => contractsRow(k,false)).join('');
  }
  function label(path, val) {
    var item = null; STEPS.forEach(function (s) { (s.q || []).forEach(function (x) { if (x[1] === path) item = x; }); });
    var o = item && Array.isArray(item[4]) ? item[4].filter(function (c) { return String(c[0]) === String(val); })[0] : null;
    return o ? T(o[1], o[2]) : val;
  }
  function recapStep() {
    var t = data.toi, l = data.logement, dash = '—';
    var cells = [
      [T('PRÉNOM', 'NAME'), t.prenom || dash],
      [T('ÂGE','AGE'), t.age ? t.age+T(' ans',' years old') : dash],
      [T('BOURSE CROUS','CROUS GRANT'),label('toi.boursier',t.boursier)||dash],
      [T('GARANT','GUARANTOR'),label('toi.garant',t.garant)||dash],
      [T('EMMÉNAGEMENT','MOVE-IN'),t.date ? new Date(t.date+'T12:00:00').toLocaleDateString(en?'en-GB':'fr-FR'):dash], [T('SITUATION', 'SITUATION'), t.situation ? label('toi.situation', t.situation) : dash],
      [T('BUDGET', 'BUDGET'), l.budget ? P.euro(+l.budget, en) + T(' / mois', ' / month') : dash], [T('LOYER MAX', 'MAX RENT'), l.loyer ? P.euro(+l.loyer, en) : dash],
      [T('LOGEMENT', 'HOME'), l.type ? label('logement.type', l.type) : dash], [T('MEUBLÉ', 'FURNISHED'),label('logement.meuble',l.meuble)], [T('DESTINATION','DESTINATION'),l.destination || dash], [T('TRAJET', 'COMMUTE'), l.minutes ? l.minutes + ' min' + (l.mode ? ', ' + label('logement.mode', l.mode).toLowerCase() : '') : dash]
    ];
    for (const item of STEPS[2].q) {
      const value = getPath(item[1]);
      const names = (Array.isArray(value)?value:[value]).filter(Boolean).map(v=>label(item[1],v));
      if(names.length) cells.push([T(item[2],item[3]),names.join(', ')]);
    }
    var h = preview ? '<div class="demo-intro"><img class="px" alt="" style="border-radius:50%" src="'+(window.__cleoBase || '')+'assets/img/eb742a3be4e6.webp"><p>'+T('Voici Manon, 19 ans : boursière, elle quitte Épinal pour sa première année de psychologie à Nancy, avec 900 € par mois. Teste le site avec son profil fictif.','Meet Manon, 19: a grant-funded student leaving Épinal for her first year of psychology in Nancy, on €900 a month. Try the site with her sample profile, without entering any personal details.')+'</p></div><p class="lead">'+T('Son profil est temporaire. Tes données personnelles et ton brouillon restent intacts. Recharge la page ou quitte le test pour revenir à ton profil.', 'Her profile is temporary. Your own profile and draft stay untouched. Reload or exit the demo to return to your profile.')+'</p>' : '<p class="lead">'+T('Vérifie tes critères et tes contrats avant d’enregistrer.', 'Review your preferences and current plans before saving.')+'</p>';
    h += '<dl class="sum">' + cells.map(function (c) { return '<div><dt>' + esc(c[0]) + '</dt><dd>' + esc(c[1]) + '</dd></div>'; }).join('') + '</dl>';
    h += '<h3>'+T('Contrats actuels','Current plans')+'</h3>';
    h += CATS.map(k => contractsRow(k,true)).join('');
    return h;
  }
  function doneStep() {
    if (P.volatile()) return '<p>'+T('Stockage indisponible. Ce profil sera perdu si tu actualises la page.', 'Storage is unavailable. Reloading will clear this profile.')+'</p>';
    var p = data.toi.prenom;
    return '<p class="ok-big" aria-hidden="true">✓</p><p class="lead" style="font-size:17px;color:#FCF5ED">' +
      T('C’est enregistré' + (p ? ', ' + esc(p) : '') + ' ! Tout le site est maintenant ouvert : Cléo a adapté les contrats à ton profil, et tu peux revenir sur chaque partie quand tu en as besoin.',
        'Your profile is ready' + (p ? ', ' + esc(p) : '') + '. You can now browse matching homes and compare plans.') + '</p>' +
      '<p class="lead">' + T('Ton profil reste dans ce navigateur, il n’est envoyé nulle part.', 'Your profile stays in this browser and is never sent anywhere.') + '</p>';
  }

  function render(focusSel) {
    en = lang() === 'en';
    var s = STEPS[step], last = STEPS.length - 1;
    var title = preview ? T('Le profil de Manon','Manon’s profile') : saved ? T('Profil enregistré', 'Profile saved') : step === 0 ? T('Configure ton profil', 'Set up your profile') : T(s.fr, s.en);
    var h = '<div class="box"><header><p class="tag">' + T('CONFIGURATEUR CLÉO', 'CLÉO PROFILE') + (saved || preview ? '' : ' · ' + T('ÉTAPE ', 'STEP ') + (step + 1) + '/' + STEPS.length) + '</p>' +
      '<h2 id="cfg-title">' + esc(title) + '</h2><button type="button" class="x" data-act="close" aria-label="' + T('Fermer', 'Close') + '">×</button>';
    if (!saved && !preview) h += '<ol class="steps" aria-label="' + T('Étapes du configurateur', 'Set-up steps') + '">' + STEPS.map(function (x, i) {
      return '<li><button type="button" data-goto="' + i + '"' + (i === step ? ' aria-current="step"' : '') + (i < step ? ' class="ok"' : '') + '>' + (i < step ? '✓ ' : (i + 1) + '. ') + esc(T(x.fr, x.en)) + '</button></li>';
    }).join('') + '</ol>';
    h += '</header><div class="body">';
    if (saved) h += doneStep();
    else if (s.contrats) h += contratsStep();
    else if (s.recap) h += recapStep();
    else {
      if (step === 0) h += '<p class="lead">'+ T('Pour accéder aux logements et aux contrats, précise ton budget et tes critères à l’étape Logement. Les informations personnelles sont facultatives.', 'Set your budget and housing preferences to see listings and compare plans. Personal details are optional.')+'</p>';
      if (step === 1) h += '<p class="lead">'+ T('Renseigne ton budget, ton loyer maximum, le type de logement et le mobilier. Pour filtrer par trajet, choisis aussi un lieu de la liste, un mode et une durée.', 'Enter your budget, rent limit, property type and furnishing preference. To filter by commute, choose a destination from the list, a travel mode and a time limit.')+'</p>';
      if (step === 2) h += '<p class="lead">'+T('Ces réponses permettent à Cléo de comparer les offres selon tes besoins.', 'Your answers help Cléo match plans to your needs.')+'</p>';
      h += s.q.map(q).join('');
    }
    h += '</div><div class="cfg-error" role="alert"></div><footer>';
    if (preview) {
      h += '<button class="btn" type="button" data-act="close">'+T('Retour','Back')+'</button><span class="sp"></span><button class="btn go" type="button" data-act="try">'+T('Tester avec le profil de Manon →','Try Manon’s profile →')+'</button>';
    } else if (saved) {
      h += '<button type="button" class="lnk" data-act="clear">' + (P.testing()?T('Quitter le test','Exit demo'):T('Effacer mon profil', 'Delete my profile')) + '</button><span class="sp"></span>' +
        '<button type="button" class="btn" data-act="goto" data-page="Logement.dc.html">' + T('Mes logements', 'View homes') + '</button>' +
        '<button type="button" class="btn go" data-act="goto" data-page="Contrats.dc.html">' + T('Voir mes contrats →', 'See my contracts →') + '</button>';
    } else {
      if (step === 0) h += P.testing() ? '' : '<button type="button" class="lnk" data-act="exemple">' + T('Voir le profil de Manon', 'View Manon’s profile') + '</button>';
      else h += '<button type="button" class="btn" data-act="prev">← ' + T('Retour', 'Back') + '</button>';
      if (P.done() && step === 0) h += '<button type="button" class="lnk" data-act="clear">' + (P.testing()?T('Quitter le test','Exit demo'):T('Effacer mon profil', 'Delete my profile')) + '</button>';
      h += '<span class="sp"></span>';
      h += step < last ? '<button type="button" class="btn go" data-act="next">' + T('Suivant →', 'Next →') + '</button>'
        : '<button type="button" class="btn go" data-act="save">' + (P.testing()?T('Appliquer au test','Apply to demo'):T('Enregistrer mon profil', 'Save my profile')) + '</button>';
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
    (f || box.querySelector('.body input, .body button, .body select, footer .go') || box.querySelector('.x')).focus({ preventScroll: true });
  }

  // ---------- événements ----------
  box.addEventListener('click', function (e) {
    if (e.target === box) { close(); return; }
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-chips')) { var pth = b.getAttribute('data-chips'), val = b.getAttribute('data-val'); if (pth === 'besoins.assurance' && val === 'souscrire') data.contrats.assurance = {}; if (/minutes$/.test(pth)) val = +val; setPath(pth, String(getPath(pth)) === String(val) ? '' : val); b.parentNode.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === b && getPath(pth) !== '')); }); return; }
    if (b.hasAttribute('data-multi')) { var pm = b.getAttribute('data-multi'), vm = b.getAttribute('data-val'), arr = (getPath(pm) || []).slice(), k = arr.indexOf(vm); if (k >= 0) arr.splice(k, 1); else arr.push(vm); setPath(pm, arr); b.setAttribute('aria-pressed', String(k < 0)); return; }
    if (b.hasAttribute('data-goto')) { var goal = +b.getAttribute('data-goto'); if (!validate(goal)) return; step = goal; render('[aria-current=step]'); return; }
    var act = b.getAttribute('data-act');
    if (act === 'close') close();
    else if (act === 'next') { if (!validate(step+1)) return; step = Math.min(STEPS.length - 1, step + 1); render(); box.querySelector('.body').scrollTop = 0; }
    else if (act === 'prev') { step = Math.max(0, step - 1); render(); }
    else if (act === 'save') save(data);
    else if (act === 'exemple') { preview=true; data=merge(blank(),P.exemple()); step=4; render(); }
    else if (act === 'try') {
      const page=wanted || 'Logement.dc.html';
      close(); P.startTrial(); window.__go(page);
    }
    else if (act === 'clear' && P.testing()) { close(); P.exitTrial(); window.__go('Main.dc.html'); }
    else if (act === 'clear') { P.clear(); try { sessionStorage.removeItem(DRAFT); } catch (x) {} data = blank(); saved = false; step = 0; close(); if (window.__cleoPage !== 'Main.dc.html' && window.__go) window.__go('Main.dc.html'); else refresh(); }
    else if (act === 'goto') { var pg = b.getAttribute('data-page'); wanted = null; close(); if (window.__go) window.__go(pg); }
  });
  box.addEventListener('input', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-path')) { setPath(t.getAttribute('data-path'), t.value); return; }
  });
  box.addEventListener('change', function(e) {
    const k = e.target.dataset.plan;
    if (!k) return;
    const old = P.owned(k,data,en);
    if (!old || old.id !== e.target.value) data.contrats[k] = e.target.value ? { id:e.target.value } : {};
    if (k === 'assurance') data.besoins.assurance = e.target.value ? 'deja' : 'souscrire';
    if (data.picks) delete data.picks[k];
    saveDraft();
    const line = box.querySelector('[data-rec='+k+']');
    if (k==='internet') {
      const top = box.querySelector('.body').scrollTop;
      render('#cfg-c-internet');
      box.querySelector('.body').scrollTop = top;
      return;
    }
    const wrap = document.createElement('div');
    wrap.innerHTML = contractsRow(k,true);
    line.textContent = wrap.querySelector('.rec').textContent;
  });
  function validate(goal) {
    let error = P.issue(data);
    if (goal > 0 && data.toi.age && (!Number.isInteger(+data.toi.age) || +data.toi.age < 1 || +data.toi.age > 120)) {
      step = 0; render('#cfg-toi-age');
      box.querySelector('.cfg-error').textContent = T('Vérifie ton âge ou laisse le champ vide.', 'Check your age or leave it blank.');
      return false;
    }
    if (goal > 1 && error) {
      step = 1;
      render('#cfg-logement-'+error+', [data-chips="logement.'+error+'"]');
      const msg = {
        budget:T('Saisis un budget positif.', 'Enter a positive monthly budget.'),
        loyer:T('Précise un loyer maximum positif.', 'Enter a positive rent limit.'),
        type:T('Choisis un type de logement.', 'Choose a property type.'),
        meuble:T('Précise si tu souhaites un meublé.', 'Choose a furnishing preference.'),
        destination:T('Choisis une destination de la liste.', 'Choose a destination from the list.'),
        mode:T('Choisis un mode de transport.', 'Choose a travel mode.'),
        minutes:T('Précise une durée maximale.', 'Choose a maximum commute time.')
      };
      box.querySelector('.cfg-error').textContent = msg[error];
      document.activeElement.scrollIntoView({block:'center'});
      return false;
    }
    if (goal > 3 && data.besoins.assurance === 'deja' && !P.owned('assurance',data,en)) {
      step = 3; render('#cfg-c-assurance');
      box.querySelector('.cfg-error').textContent = T('Sélectionne ton assurance actuelle ou « Autre offre ».','Select your current insurance plan or choose “Other plan”.');
      return false;
    }
    return true;
  }
  box.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); var n = box.querySelector('footer .go'); if (n) n.click(); return; }
    trap(e, box);
  });
  function trap(e, el) {
    if (e.key !== 'Tab') return;
    var f = Array.prototype.filter.call(el.querySelectorAll('button, input, select'), function (x) { return x.offsetParent !== null; }); if (!f.length) return;
    if (e.shiftKey && (document.activeElement === f[0] || document.activeElement.id === 'cfg-title')) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }

  function save(p) {
    if (!validate(5)) return;
    if (p.logement.minutes) p.logement.destination = P.destination(p.logement.destination).n;
    if (p.exemple && p.toi.prenom !== 'Manon') p.exemple = false;
    p.done = true; p.date = new Date().toISOString().slice(0, 10);
    P.save(p); if(!P.testing()) try { sessionStorage.removeItem(DRAFT); } catch (e) {}
    if(P.testing()) { close(); window.__go(window.__cleoPage); return; }
    saved = true;
    if (wanted) { close(); return; }
    if (window.__cleoPage !== 'Main.dc.html') { close(); refresh(); return; }
    refresh();
    render('footer .go');
  }
  // la page affichée tient compte du nouveau profil
  function refresh() {
    if (window.__cleoPage && window.__go) window.__go(window.__cleoPage);
  }

  function open(at, sample) {
    if (window.__endDemo) window.__endDemo();
    if (!box.hidden) return;
    lastFocus = document.activeElement;
    saved = false; preview = !!sample; data = preview ? merge(blank(),P.exemple()) : loadDraft();
    step = typeof at === 'number' ? at : 0;
    document.documentElement.classList.add('cfg-open');
    box.hidden = false; render();
  }
  function close() {
    document.documentElement.classList.remove('cfg-open');
    preview = false; box.hidden = true; box.innerHTML = '';
    var go = saved && wanted; wanted = null; saved = false;
    if (go && window.__go) { window.__go(go); return; }
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }

  window.CleoConfig = { open, close, preview:()=>open(4,true), require(name) { wanted = name; open(); } };
  if (window.__cleoPending) { var pd = window.__cleoPending; window.__cleoPending = null; pd(); }
})();
