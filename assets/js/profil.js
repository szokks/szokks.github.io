/* Cléo · profil enregistré (configurateur) et adaptation des pages.
   Le profil est gardé dans le navigateur (localStorage « cleo-profil »), jamais envoyé ailleurs.
   - CleoProfil.get() / save(p) / done() / clear() / exemple()
   - CleoProfil.recognize(cat, texte) : reconnaît un fournisseur (ex. « red by sfr », « nickel bank »)
   - CleoProfil.verdict(cat, p) : compare le contrat actuel aux offres de Cléo
   - CleoProfil.adaptContrats(CATS, AI, sel, lang) : appelé par la page Contrats pour afficher
     « tu as déjà la meilleure offre », le contrat actuel et les offres adaptées aux besoins. */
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
  // Offres comparées par Cléo (mêmes prix que la page Contrats), pour reconnaître un contrat et préremplir son prix.
  var OFFERS = {
    assurance: [['MAE', 5.63], ['MACIF', 5.76], ['L’olivier Assurance', 6.1], ['SMERRA', 7.11], ['Direct Assurance', 7.8]],
    energie: [['TotalEnergies', 32.7], ['Gaz de Bordeaux', 33.45], ['EDF', 34.2], ['ENGIE', 35.11], ['Mint Énergie', 35.7]],
    internet: [['RED by SFR', 22.99], ['B&YOU', 24.99], ['Sosh', 24.99], ['Free', 24.99], ['Orange', 24.99]],
    mobile: [['Lebara', 8.99], ['NRJ Mobile', 9.99], ['Free', 12.99], ['B&YOU', 13.99]],
    banque: [['BoursoBank', 0], ['Fortuneo', 0], ['Hello bank!', 0], ['Revolut', 0], ['Nickel', 2.08]]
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
    var known = (OFFERS[cat] || []).filter(function (o) { return o[0] === best; })[0];
    return { name: best, price: known ? known[1] : null };
  }

  function get() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); sessionStorage.removeItem('cleo-sel'); } catch (e) {} }
  function done() { var p = get(); return !!(p && p.done); }
  function clear() { try { localStorage.removeItem(KEY); sessionStorage.removeItem('cleo-sel'); } catch (e) {} }
  function exemple() {
    return { done: true, exemple: true,
      toi: { prenom: 'Inès', age: 19, situation: 'etudiant', boursier: 'oui', date: '2027-09-01' },
      logement: { budget: 900, loyer: 500, type: 'studio', meuble: 'oui', destination: 'Campus Lettres et Sciences humaines', mode: 'velo', minutes: 20, adresse: 'Épinal' },
      besoins: { data: 'moyen', etranger: 'non', internet: 'box', energie: 'contrat', banque: ['gratuite'], assurance: 'souscrire' },
      contrats: { mobile: { fournisseur: 'NRJ Mobile', prix: 9.99 }, internet: {}, energie: {}, banque: { fournisseur: 'La Banque Postale', prix: 2.5 }, assurance: {} } };
  }

  var euro = function (n, en) { var s = (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, ''); return en ? '€' + s : s.replace('.', ',') + ' €'; };

  // Ce que Cléo conclut pour une catégorie : 'inclus' | 'meilleure' | 'economie' | 'a-souscrire' | 'a-comparer'
  function verdict(cat, p, en) {
    p = p || get() || {}; var b = p.besoins || {}, cur = (p.contrats || {})[cat] || {};
    if ((cat === 'energie' && b.energie === 'inclus') || (cat === 'internet' && (b.internet === 'inclus' || b.internet === 'aucun')) || (cat === 'assurance' && b.assurance === 'incluse'))
      return { v: 'inclus', text: en ? 'Nothing to sign up for.' : 'Rien à souscrire.' };
    var list = ordered(cat, p), best = list[0];
    if (!cur.fournisseur) return { v: 'a-souscrire', best: best, text: en ? 'Cléo recommends ' + best.name + ' (' + euro(best.price, en) + '/month).' : 'Cléo te conseille ' + best.name + ' (' + euro(best.price) + '/mois).' };
    var rec = recognize(cat, cur.fournisseur), name = rec ? rec.name : cur.fournisseur;
    var price = cur.prix !== '' && cur.prix != null && !isNaN(parseFloat(cur.prix)) ? parseFloat(cur.prix) : (rec ? rec.price : null);
    if (price != null ? price <= best.price + 0.001 : (rec && rec.name === best.name))
      return { v: 'meilleure', name: name, price: price, rec: !!rec, best: best, text: en ? 'You already have the best deal: keep ' + name + '.' : 'Tu as déjà la meilleure offre : garde ' + name + '.' };
    if (price == null) return { v: 'a-comparer', name: name, best: best, rec: !!rec, text: en ? 'Enter your monthly price to compare.' : 'Indique ton prix mensuel pour comparer.' };
    var d = price - best.price;
    return { v: 'economie', name: name, price: price, rec: !!rec, best: best, diff: d,
      text: en ? 'Switching to ' + best.name + ' saves ' + euro(d * 12, en) + ' a year.' : 'En passant à ' + best.name + ', tu économises ' + euro(d * 12) + ' par an.' };
  }

  // Offres de la catégorie, dans l'ordre conseillé pour les besoins de la personne.
  function ordered(cat, p, offers) {
    var b = (p && p.besoins) || {};
    var list = (offers || (OFFERS[cat] || []).map(function (o) { return { name: o[0], price: o[1] }; })).filter(function (o) { return o.name !== 'Ne change rien'; });
    list = list.slice().sort(function (x, y) { return x.price - y.price; });
    var front = function (name, why) { var i = -1; list.forEach(function (o, k) { if (o.name === name) i = k; }); if (i > 0) list.unshift(list.splice(i, 1)[0]); if (i >= 0 && why) list[0].__why = why; };
    if (cat === 'banque') {
      var pr = b.banque || [];
      if (pr.indexOf('especes') >= 0) front('Nickel', ['Tu peux déposer des espèces chez un buraliste : c’est la seule offre comparée qui le permet.', 'You can deposit cash at a tobacconist: the only compared offer that allows it.']);
      if (pr.indexOf('voyage') >= 0) front('Fortuneo', ['Paiements et retraits gratuits partout dans le monde : la meilleure pour tes voyages et ton Erasmus.', 'Free payments and withdrawals worldwide: the best for travel and Erasmus.']);
    }
    if (cat === 'mobile' && (b.data === 'gros' || b.etranger === 'oui')) front('Lebara', b.etranger === 'oui'
      ? ['Appels vers l’étranger inclus vers de nombreux pays, et 200 Go : le plus adapté à tes besoins.', 'Calls abroad included to many countries, and 200 GB: the best fit for your needs.']
      : ['200 Go pour le prix le plus bas : de quoi couvrir ta grosse consommation de data.', '200 GB at the lowest price: enough for your heavy data use.']);
    return list;
  }

  // Adapte la page Contrats (tableaux CATS et AI modifiés sur place).
  function adaptContrats(CATS, AI, sel, lang) {
    var p = get(); if (!p || !p.done || p.exemple) return false; // profil d'exemple : la page d'Inès reste telle quelle
    var en = lang === 'en', L = function (fr, e) { return en ? e : fr; };
    CATS.forEach(function (c) {
      var key = c.key, b = p.besoins || {};
      var pairs = c.offers.map(function (o, i) { return { o: o, ai: (AI[key] || [])[i] }; }).filter(function (x) { return x.o.name !== 'Ne change rien'; });
      var v = verdict(key, p, en);
      if (v.v === 'inclus') {
        var why = key === 'energie' ? L('Ton électricité est comprise dans tes charges.', 'Your electricity is included in your charges.')
          : key === 'assurance' ? L('Ta résidence fournit l’assurance habitation.', 'Your residence provides home insurance.')
          : b.internet === 'aucun' ? L('Tu n’as pas besoin de box : le partage de connexion de ton forfait suffit.', 'You don’t need a box: your phone’s hotspot is enough.')
          : L('Internet est compris dans ton logement.', 'Internet is included in your home.');
        pairs = [{ o: { name: L('Rien à souscrire', 'Nothing to sign'), kind: L('Déjà couvert', 'Already covered'), price: 0, com: 0, why: L('Cléo ne te propose rien ici : tu n’en as pas besoin.', 'Cléo suggests nothing here: you don’t need it.'), rankLabel: L('✓ RIEN À FAIRE', '✓ NOTHING TO DO'), rankBg: '#5CC4B5' }, ai: why }];
        c.note = why;
      } else {
        var order = ordered(key, p, pairs.map(function (x) { return { name: x.o.name, price: x.o.price, pair: x }; }));
        pairs = order.map(function (x) { if (x.__why) x.pair.__why = x.__why; return x.pair; });
        var best = pairs[0].o;
        pairs.forEach(function (x, i) {
          var d = x.o.price - best.price;
          x.ai = i === 0 ? (x.__why ? x.__why[en ? 1 : 0] : L('Le meilleur prix pour tes besoins parmi les offres comparées : c’est celle que Cléo te conseille.', 'The best price for your needs among the compared offers: Cléo’s pick.'))
            : d > 0.004 ? L(euro(d) + ' de plus par mois que ' + best.name + ', soit ' + euro(d * 12) + ' par an.', euro(d, true) + ' more a month than ' + best.name + ', ' + euro(d * 12, true) + ' a year.')
            : d < -0.004 ? L('Moins chère, mais moins adaptée à ce que tu nous as dit de tes besoins.', 'Cheaper, but a weaker fit for the needs you told us about.')
            : L('Même prix que ' + best.name + ' : choisis selon ce qui compte pour toi.', 'Same price as ' + best.name + ': pick what matters to you.');
        });
        if (v.v === 'meilleure' || v.v === 'economie' || v.v === 'a-comparer') {
          if (v.v !== 'a-comparer') pairs = pairs.filter(function (x) { return x.o.name !== v.name; });
          var curO = { name: v.name, kind: L('Ton contrat actuel', 'Your current contract'), price: v.price != null ? v.price : 0, com: 0, current: true };
          if (v.v === 'meilleure') {
            curO.why = L('Garde-le : aucune offre comparée ne fait mieux pour tes besoins.', 'Keep it: no compared offer does better for your needs.');
            curO.rankLabel = L('✓ TU AS DÉJÀ LA MEILLEURE OFFRE', '✓ YOU ALREADY HAVE THE BEST DEAL'); curO.rankBg = '#5CC4B5';
            pairs.unshift({ o: curO, ai: L('Cléo a reconnu ton contrat ' + v.name + ' : il est déjà au meilleur prix pour ce que tu utilises. Ne change rien.', 'Cléo recognised your ' + v.name + ' contract: it is already the best price for what you use. Change nothing.') });
            c.note = L('Tu as déjà la meilleure offre : garde ton contrat ' + v.name + '.', 'You already have the best deal: keep your ' + v.name + ' contract.');
          } else if (v.v === 'economie') {
            curO.why = L('Tu paies ' + euro(v.diff) + ' de plus par mois que ' + v.best.name + '.', 'You pay ' + euro(v.diff, true) + ' more a month than ' + v.best.name + '.');
            curO.rankLabel = L('TON CONTRAT ACTUEL', 'YOUR CURRENT CONTRACT');
            pairs.push({ o: curO, ai: L('En passant à ' + v.best.name + ', tu économises ' + euro(v.diff * 12) + ' par an.', 'Switching to ' + v.best.name + ' saves you ' + euro(v.diff * 12, true) + ' a year.') });
            c.note = L('Ton contrat ' + v.name + ' : ' + euro(v.diff * 12) + ' d’économie par an avec l’offre conseillée.', 'Your ' + v.name + ' contract: save ' + euro(v.diff * 12, true) + ' a year with Cléo’s pick.');
          } else {
            c.note = L('Ton contrat ' + v.name + ' : indique son prix dans le configurateur pour que Cléo le compare.', 'Your ' + v.name + ' contract: add its price in the set-up so Cléo can compare it.');
          }
        }
      }
      c.offers = pairs.map(function (x) { return x.o; });
      AI[key] = pairs.map(function (x) { return x.ai; });
      if (sel && (sel[key] == null || sel[key] >= c.offers.length)) sel[key] = 0;
    });
    return true;
  }

  // Accès aux pages : l'accueil est toujours ouvert ; les autres pages attendent un profil enregistré.
  // L'écran Profil (téléphone) est remplacé par le configurateur. Appelé par le moteur avant chaque changement de page.
  function later(f) { if (window.CleoConfig) setTimeout(f, 0); else window.__cleoPending = f; }
  window.__cleoGate = function (name) {
    if (name === 'Main.dc.html') return true;
    if (name === 'Profil.dc.html') { later(function () { window.CleoConfig.open(); }); return false; }
    if (done()) return true;
    later(function () { window.CleoConfig.lock(name); });
    return false;
  };

  window.CleoProfil = { get: get, save: save, done: done, clear: clear, exemple: exemple, recognize: recognize, verdict: verdict,
    adaptContrats: adaptContrats, PROV: PROV, CAT_NAMES: CAT_NAMES, OFFERS: OFFERS, euro: euro, ordered: ordered };
})();
