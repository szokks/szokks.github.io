// Profil et choix locaux. Les montants sont additionnés en centimes.
(function () {
  'use strict';
  var KEY = 'cleo-profil';
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ''); };

  // Fournisseurs connus par catégorie : [nom affiché, alias...]
  var PROV = {
    mobile: [['RED by SFR', 'redbysfr', 'red', 'redmobile'], ['SFR', 'sfr'], ['Free', 'free', 'freemobile'], ['Sosh', 'sosh'], ['Orange', 'orange'],
      ['B&YOU', 'bandyou', 'byou', 'bouyguesbandyou'], ['Bouygues Telecom', 'bouygues', 'bouyguestelecom'], ['Lebara', 'lebara'], ['NRJ Mobile', 'nrj', 'nrjmobile'],
      ['Prixtel', 'prixtel'], ['Youprice', 'youprice'], ['Auchan Télécom', 'auchan', 'auchantelecom'], ['La Poste Mobile', 'laposte', 'lapostemobile'],
      ['Lycamobile', 'lyca', 'lycamobile'], ['Syma Mobile', 'syma'], ['Coriolis', 'coriolis'], ['Cdiscount Mobile', 'cdiscount']],
    internet: [['RED by SFR', 'redbysfr', 'red', 'redbox'], ['SFR', 'sfr', 'sfrbox'], ['Free', 'free', 'freebox'], ['Sosh', 'sosh'], ['Orange', 'orange', 'livebox'],
      ['B&YOU', 'bandyou', 'byou', 'purefibre'], ['Bouygues Telecom', 'bouygues', 'bbox']],
    energie: [['EDF', 'edf', 'tarifbleu'], ['TotalEnergies', 'totalenergies', 'total', 'totalenergie'], ['ENGIE', 'engie'], ['Mint Énergie', 'mint', 'mintenergie'],
      ['Gaz de Bordeaux', 'gazdebordeaux'], ['Ekwateur', 'ekwateur'], ['Octopus Energy', 'octopus'], ['Vattenfall', 'vattenfall'], ['OHM Énergie', 'ohm', 'ohmenergie'], ['Plüm énergie', 'plum']],
    banque: [['BoursoBank', 'boursobank', 'boursorama', 'bourso'], ['Fortuneo', 'fortuneo'], ['Hello bank!', 'hellobank', 'hello'], ['Revolut', 'revolut'],
      ['Nickel', 'nickel', 'nickelbank', 'comptenickel'], ['N26', 'n26'], ['Monabanq', 'monabanq'], ['Crédit Agricole', 'creditagricole', 'ca'], ['Société Générale', 'societegenerale', 'sg'],
      ['BNP Paribas', 'bnp', 'bnpparibas'], ['LCL', 'lcl'], ['Caisse d’Épargne', 'caissedepargne', 'cedepargne'], ['Banque Populaire', 'banquepopulaire', 'bp'],
      ['Crédit Mutuel', 'creditmutuel'], ['CIC', 'cic'], ['La Banque Postale', 'labanquepostale', 'banquepostale'], ['Sumeria', 'sumeria', 'lydia']],
    assurance: [['MAE', 'mae'], ['MACIF', 'macif'], ['MAIF', 'maif'], ['L’olivier Assurance', 'lolivier', 'olivier'], ['SMERRA', 'smerra'], ['Direct Assurance', 'directassurance'],
      ['AXA', 'axa'], ['Allianz', 'allianz'], ['Matmut', 'matmut'], ['GMF', 'gmf'], ['MMA', 'mma'], ['Groupama', 'groupama'], ['Leocare', 'leocare'], ['Luko', 'luko'], ['Lovys', 'lovys']]
  };
  var CAT_NAMES = {
    mobile: ['Forfait mobile', 'Mobile plan'], internet: ['Box internet', 'Home internet'], energie: ['Électricité', 'Electricity'],
    banque: ['Compte bancaire', 'Bank account'], assurance: ['Assurance habitation', 'Home insurance']
  };
  function recognize(cat, text) {
    var n = norm(text); if (!n) return null;
    var best = null, bl = 0;
    (PROV[cat] || []).forEach(function (p) {
      for (var i = 1; i < p.length; i++) {
        var a = p[i], hit = n === a || (a.length >= 3 && (n.indexOf(a) === 0 || (a.length >= 4 && n.indexOf(a) >= 0)));
        if (hit && a.length > bl) { best = p[0]; bl = a.length; }
      }
    });
    if (!best) return null;
    return { name: best };
  }

  const { cats, homes } = window.CLEO_CATALOGUE;
  const cents = n => Math.round(Number(n) * 100);
  function euro(n, en) {
    const amount = (cents(n) / 100).toFixed(2);
    return en ? '€' + amount : amount.replace('.', ',') + ' €';
  }
  function rate(o, en) {
    if (!o || o.price == null) return en ? 'Outside catalogue' : 'Hors catalogue';
    if (o.id === 'banque-nickel') return en ? '€25.00/year' : '25,00 €/an';
    return (o.id.startsWith('energie-') ? '≈ ' : '') + euro(o.price, en) + (en ? '/month' : '/mois');
  }
  function destination(value) {
    const n = norm(value);
    if (!n) return null;
    const places = window.CLEO_DATA.lieux;
    const exact = places.find(l => norm(l.n) === n || norm(l.a) === n);
    if (exact) return exact;
    const matches = places.filter(l => norm(l.n).includes(n) || norm(l.x).includes(n));
    return matches.length === 1 ? matches[0] : null;
  }
  const speeds = { pied: 4.5, velo: 12, transports: 16, voiture: 25 };
  function issue(p) {
    const l = p.logement || {};
    const money = v => /^\d+(?:[.]\d{1,2})?$/.test(v) && +v > 0 && Number.isSafeInteger(cents(v));
    if (!money(l.budget)) return 'budget';
    if (!money(l.loyer)) return 'loyer';
    if (!['egal','studio','t1','t3','coloc','residence'].includes(l.type)) return 'type';
    if (!['oui','non','egal'].includes(l.meuble)) return 'meuble';
    if (l.minutes || l.mode || String(l.destination || '').trim()) {
      if (!destination(l.destination)) return 'destination';
      if (!Object.hasOwnProperty.call(speeds, l.mode)) return 'mode';
      if (![10,15,20,30,45,60].includes(+l.minutes)) return 'minutes';
    }
    return '';
  }
  function listings(p) {
    if (!p || issue(p)) return [];
    const l = p.logement, end = destination(l.destination);
    return homes.filter(h => h.rent <= Math.min(+l.loyer, +l.budget)
      && (!h.student || !['actif','recherche'].includes((p.toi || {}).situation))
      && (l.type === 'egal' || h.type === l.type)
      && (l.meuble === 'egal' || h.meuble.toLowerCase() === l.meuble))
      .map(h => {
        if (!end) return h;
        const a = h.lat != null ? h : window.CLEO_DATA.logements.find(x => x.id === h.coordId);
        // Distance à vol d’oiseau autour de Nancy, sans itinéraire en temps réel.
        const km = Math.hypot((end.lat - a.lat)*111.2, (end.lon - a.lon)*73.4);
        const minutes = Math.ceil(km * 60 / speeds[l.mode]) + (l.mode === 'transports' ? 5 : 0);
        return { ...h, minutes, km };
      }).filter(h => !end || h.minutes <= +l.minutes)
      .sort((a,b) => a.rent-b.rent || (a.minutes || 0)-(b.minutes || 0));
  }
  let fallback, volatile = false;
  // Mode d’essai isolé de la sauvegarde et du brouillon personnels.
  let trial = null;
  const testing = () => !!trial;
  function startTrial() { trial = exemple(); }
  function exitTrial() { trial = null; }
  function get() {
    if (trial) return JSON.parse(JSON.stringify(trial));
    if (!volatile) try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) {}
    return fallback || null;
  }
  function save(p) {
    if (!p || issue(p)) return false;
    const prev = get() || {};
    p = { ...p, done: true, picks: { ...p.picks }, withC: { ...p.withC } };
    for (const c of cats) {
      const k = c.key;
      if (included(k,p) || JSON.stringify((prev.contrats || {})[k]) !== JSON.stringify((p.contrats || {})[k])) {
        delete p.picks[k]; delete p.withC[k];
      }
    }
    for (const c of cats) {
      const k = c.key;
      if (p.picks[k] && !group(k,p,false).picked) { delete p.picks[k]; delete p.withC[k]; }
    }
    if (!listings(p).some(h => h.id === p.home)) delete p.home;
    if (trial) {
      trial = JSON.parse(JSON.stringify({...p, exemple:true}));
      return true;
    }
    fallback = p;
    try { localStorage.setItem(KEY, JSON.stringify(p)); volatile = false; } catch (_) { volatile = true; }
    return true;
  }
  function done() { const p = get(); return !!(p && p.done && !issue(p)); }
  function clear() {
    if (trial) { exitTrial(); return; }
    fallback = null;
    try { localStorage.removeItem(KEY); } catch (_) { volatile = true; }
    try { ['cleo-profil-brouillon','cleo-sel','cleo-with'].forEach(k => sessionStorage.removeItem(k)); } catch (_) {}
  }
  function exemple() {
    return { done: true, exemple: true,
      toi: { prenom: 'Inès', age: 19, situation: 'etudiant', boursier: 'oui', garant:'parents', date: '2027-09-01' },
      aides: {level:'licence',abroad:'yes',licence:'yes',gross:'0',moving:'no',sector:'none'},
      logement: { budget: 900, loyer: 500, type: 'studio', meuble: 'oui', destination: 'Campus Lettres et Sciences humaines', mode: 'velo', minutes: 20, adresse: 'Épinal' },
      besoins: { data: 'moyen', etranger: 'non', internet: 'box', energie: 'contrat', banque: ['gratuite'], assurance: 'souscrire' },
      contrats: { mobile: { id: 'mobile-nrjmobile' }, internet: {}, energie: {}, banque: { id: 'banque-boursobank' }, assurance: {} } };
  }

  function included(k,p) {
    const b = p.besoins || {};
    return k === 'assurance' && b.assurance === 'incluse' || k === 'energie' && b.energie === 'inclus'
      || k === 'internet' && ['inclus','aucun'].includes(b.internet);
  }
  function owned(k,p,en) {
    const c = (p.contrats || {})[k] || {};
    const offers = cats.find(a => a.key === k).offers;
    if (!c.id && !c.fournisseur) return null;
    const name = (recognize(k,c.fournisseur) || {}).name || c.fournisseur;
    const legacyPrice = c.prix != null && c.prix !== '' && Number.isFinite(+c.prix) && +c.prix >= 0 ? +c.prix : null;
    // Une ancienne saisie au tarif différent ne suffit pas à identifier une offre.
    const match = offers.find(o => c.id ? c.id === o.id : name === o.name && legacyPrice != null && cents(o.price) === cents(legacyPrice));
    return match || { id:k+'-other', name:name || (en ? 'Other plan' : 'Autre offre'), price:legacyPrice,
      kind:'Hors catalogue', kindEn:'Outside catalogue', why:'', whyEn:'' };
  }
  function group(k,p,en) {
    const T = (fr,eng) => en ? eng : fr;
    const cat = cats.find(c => c.key === k), b = p.besoins || {};
    const label = CAT_NAMES[k][en ? 1 : 0];
    if (included(k,p)) {
      const text = k === 'internet' && b.internet === 'aucun' ? T('Pas de box souhaitée','No broadband needed') : T('Inclus dans le logement','Included in rent');
      return { ...cat,label,skip:true,text,current:owned(k,p,en),offers:[],cost:0,eligible:false };
    }
    let current = owned(k,p,en);
    const needsCash = k === 'banque' && (b.banque || []).includes('especes');
    const free = k === 'banque' && (b.banque || []).includes('gratuite');
    const travel = k === 'banque' && (b.banque || []).includes('voyage');
    const priority = needsCash && !free ? 'Nickel' : travel ? 'Fortuneo' : '';
    const highData = k === 'mobile' && b.data === 'gros';
    const bundled = k === 'mobile' && !included('internet',p) &&
      ((p.picks || {}).internet || (owned('internet',p,en) || {}).id) === 'internet-byou';
    const plans = cat.offers.map(o => {
      if (!bundled || o.id !== 'mobile-byou') return o;
      const discount = {...o,price:10.99};
      if (o === current) current = discount;
      return discount;
    });
    const age = +(p.toi || {}).age;
    const suitable = o => (!highData || !['mobile-nrjmobile','mobile-byou'].includes(o.id))
      && (!free || o.id !== 'banque-nickel');
    const offers = plans.filter(o => suitable(o) || o === current).filter(o => o.name !== 'Orange' || !age || (age >= 18 && age <= 26) || o === current)
      .sort((a,b) => Number(b.name === priority) - Number(a.name === priority) || a.price - b.price);
    const best = offers.find(suitable);
    if (current && !offers.includes(current)) offers.unshift(current);
    const picked = offers.find(o => o.id === (p.picks || {})[k]);
    const active = picked || current || best;
    const keeping = active === current;
    const via = (p.withC || {})[k] !== false;
    const eligible = !!picked && !keeping && via && k !== 'banque';
    const money = n => euro(Math.abs(n)/100,en);
    function compare(o,ref) {
      if (ref.price == null && o.price != null) return T('Comparaison impossible avec ton contrat hors catalogue.', 'Your current price is unknown, so savings cannot be calculated.');
      if (ref.price == null || o.price == null) return T('Tarif hors catalogue, exclu du calcul.','The price is unavailable and excluded from the total.');
      const d = cents(o.price) - cents(ref.price);
      if (!d) return T('Même prix que ', 'Same price as ') + ref.name + '.';
      return money(d) + (d > 0 ? T(' de plus par mois que ',' more per month than ') : T(' de moins par mois que ',' less per month than ')) + ref.name + '.';
    }
    function advice(o) {
      if (o === current) {
        if (o.price == null) return compare(o,best);
        if (!suitable(o)) return highData ? T('Ton forfait de 100 Go ne couvre pas ton besoin. Compare avec Lebara 200 Go.', 'Your 100 GB plan falls short of your data needs. Compare it with Lebara’s 200 GB plan.') : T('Ce compte est payant. Tu as demandé un compte gratuit.', 'This account has a fee. You asked for a free account.');
        if (o === best && priority) return T('Ton compte correspond à ta priorité bancaire.','Your current account matches your banking preference.');
        if (o === best || (!priority && o.price <= best.price)) return T('Garde ton contrat. Aucune offre comparée n’est moins chère.', 'Keep your plan. None of the alternatives costs less.');
        return compare(o,best) + (priority ? T(' Ta préférence bancaire est prise en compte.',' This reflects your banking preferences.') : '');
      }
      if (current) return compare(o,current);
      if (needsCash && free) return T('Aucun compte gratuit du catalogue ne garantit le dépôt d’espèces.', 'None of these free accounts guarantees cash deposits.');
      if (o !== best) return compare(o,best);
      if (priority) return priority === 'Nickel' ? T('Tu peux déposer des espèces chez un buraliste.', 'You can deposit cash at a tobacconist’s.') : T('Pour tes voyages, les retraits à l’étranger sont gratuits.', 'A good fit for travel, with free withdrawals abroad.');
      if (k === 'mobile' && b.etranger === 'oui') return T('Vérifie si les pays que tu appelles sont inclus.', 'Check whether calls to your preferred countries are included.');
      return T('Le tarif le plus bas de la sélection.', 'Lowest price among these plans.');
    }
    const status = keeping && !picked ? T('Contrat actuel','Current plan') : keeping ? T('Contrat conservé','Keeping your plan') : picked ? T('Choisi dans Cléo','Selected in Cléo') : T('Suggestion','Suggested plan');
    return { ...cat,label,current,active,status,keeping,via,eligible,offers,picked,best,advice,
      cost:active.price == null ? null : cents(active.price), text:status + ' · ' + active.name + ' · ' + rate(active,en) + '. ' + advice(active) };
  }
  function summary(p,en) {
    const groups = cats.map(c => group(c.key,p,en));
    const home = listings(p).find(h => h.id === p.home);
    const total = groups.reduce((n,g) => n + (g.cost || 0),0);
    const available = cents(p.logement.budget) - total;
    return {groups,home,total,available,partial:groups.some(g => g.cost == null),rest:available - (home ? cents(home.rent) : 0)};
  }
  function update(change) {
    const p = get();
    if (!p) return;
    p.picks = p.picks || {}; p.withC = p.withC || {};
    change(p);
    save(p);
  }
  window.__cleoGate = function(name) {
    if (name === 'Main.dc.html' || name === 'Aides.dc.html' || (name !== 'Profil.dc.html' && done())) return true;
    const start = () => window.CleoConfig.require(name === 'Profil.dc.html' ? null : name);
    if (window.CleoConfig) start(); else window.__cleoPending = start;
    return false;
  };
  window.CleoProfil = { startTrial, exitTrial, testing, get, save, update, clear, done, exemple, issue, listings, destination, owned, included, group, summary,
    euro, rate, CAT_NAMES, volatile: () => volatile };
})();
