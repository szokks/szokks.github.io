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
      toi: { prenom: 'Manon', age: 19, situation: 'etudiant', boursier: 'oui', garant:'parents', date: '2027-09-01' },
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
  // Particularités du relevé simulé. Les conditions sont distinguées des mensualités.
  function insight(o,p,en,bundled) {
    const T=(fr,eng)=>en?eng:fr, b=p.besoins||{};
    const calls=b.etranger==='oui', trip=(b.banque||[]).includes('voyage')||p.aides?.abroad==='yes';
    switch(o.id) {
      case 'assurance-mae': return T('Pratique pour la remise des clés, tu peux obtenir ton attestation tout de suite. La remise de première adhésion peut disparaître au renouvellement.',
        'You can get proof of cover in time to pick up your keys. The introductory discount may end when you renew.');
      case 'assurance-macif': return T('Si tu préfères déclarer un sinistre en agence, cette formule peut valoir le supplément. Compare la franchise sur un dégât des eaux.',
        'If you prefer to file claims in person, a local branch may be worth the extra cost. Check the excess for water damage.');
      case 'assurance-lolivierassurance': return T('Le relogement d’urgence est inclus. Avec une franchise de 300 €, tu pourrais devoir payer toi-même les petits sinistres.',
        'Emergency accommodation is covered. With a €300 excess, you may have to pay for minor damage yourself.');
      case 'assurance-smerra': return T('Pour couvrir le vol, compte 16,50 € de plus par an. Avec les frais de dossier, cela fait 106,82 € la première année.',
        'Theft cover adds €16.50 a year. With the setup fee, that brings the first year to €106.82.');
      case 'assurance-directassurance': return T('Une franchise de 75 € limite ton avance en cas de sinistre. Demande le tarif correspondant avant de comparer avec la franchise de 250 €.',
        'A €75 excess reduces what you pay on a claim. Get a quote for that option before comparing it with the €250 excess.');
      case 'energie-totalenergies': return T('Le kWh est le moins cher ici. Si tu chauffes ton studio à l’électricité, refais la simulation avec ta consommation réelle plutôt que 1 100 kWh/an.',
        'This has the lowest unit rate here. If you use electric heating, check the estimate against your actual use instead of 1,100 kWh a year.');
      case 'energie-gazdebordeaux': return T('NovaFixe associe électricité verte et prix fixe sur 3 ans. Ta mensualité peut tout de même varier avec ta consommation et les taxes.',
        'NovaFixe offers green electricity at a fixed rate for three years. Usage and tax changes can still affect your bill.');
      case 'energie-edf': return T('Le tarif réglementé peut évoluer en cours d’année. Garde une marge si tu veux un budget stable pendant tes études.',
        'The regulated rate can change during the year. Leave some room in your student budget for increases.');
      case 'energie-engie': return T('« 1 an » désigne la durée du contrat. Le prix du kWh et l’abonnement suivent le tarif réglementé, sans garantie de prix bloqué sur 12 mois.',
        'One year is the contract term. The unit rate and standing charge track the regulated tariff and can change during those 12 months.');
      case 'energie-mintnergie': return T('25 % d’électricité verte française dans cette offre. Le prix suit le tarif réglementé. Compare avec NovaFixe si tu veux aussi un prix fixe.',
        'This plan includes 25% French green electricity. It tracks the regulated tariff. Compare it with NovaFixe if you also want a fixed rate.');
      case 'internet-redbysfr': return (calls?T('Tu appelles souvent à l’étranger. ','You often call abroad. '):'')+T('Depuis le téléphone de la box, les appels vers les fixes de plus de 100 destinations sont inclus. Vérifie le pays et le type de numéro.',
        'The home phone includes calls to landlines in over 100 destinations. Check the country and number type first.');
      case 'internet-byou': return T('Si tu prends aussi le forfait B&YOU 100 Go, le duo revient à 35,98 €/mois. Compare le total avec deux offres séparées.',
        'With the B&YOU 100 GB plan, the bundle costs €35.98 a month. Compare the combined price with two separate plans.');
      case 'internet-sosh': return T('Tu profites du réseau Orange sans engagement. Avant un déménagement, vérifie le délai de raccordement à ta nouvelle adresse.',
        'You get the Orange network without a minimum term. Check how long installation will take at your new address.');
      case 'internet-free': return T('Le Wi-Fi 7 est intéressant si vous partagez la connexion. Les 5 Gb/s sont un maximum partagé et la télévision n’est pas incluse.',
        'Wi-Fi 7 is useful in a shared flat. The 5 Gbps maximum is shared between devices and TV is not included.');
      case 'internet-orange': return T('Le tarif jeune est réservé aux 18–26 ans. Vérifie ce que tu paieras après tes 26 ans et si ton équipement accepte le Wi-Fi 6E.',
        'The youth price is for ages 18–26. Check the rate after age 26 and whether your devices support Wi-Fi 6E.');
      case 'mobile-lebara': return (b.data==='gros'?T('Tes besoins dépassent 100 Go. ','You use over 100 GB. '):'')+
        T('Sur les 200 Go, 15 Go sont utilisables en Europe et dans les DOM. Les appels depuis la France vers l’étranger ont leurs propres tarifs.',
          'Of the 200 GB, 15 GB can be used in Europe and French overseas departments. Calls from France to other countries are priced separately.');
      case 'mobile-nrjmobile': return T('Si tu bénéficies encore des deux mois offerts, attends la fin de la promo avant de changer. Le budget retient le tarif habituel de 9,99 €.',
        'If you still have free months left, consider waiting until the promotion ends. Your budget uses the standard €9.99 monthly price.');
      case 'mobile-free': return T('Le tarif de 12,99 € dure 12 mois, puis passe à 19,99 €. Prévois 7 € de plus par mois dès le 13ᵉ mois.',
        'The €12.99 rate lasts 12 months, then rises to €19.99. Budget an extra €7 a month from month 13.');
      case 'mobile-byou': return bundled?T('Ta box B&YOU réduit le forfait de 3 €/mois. Si tu changes de box, prévois de revenir à 13,99 €.',
        'Your B&YOU broadband saves you €3 a month. If you switch broadband, allow for a return to €13.99.'):
        T('La remise de 3 €/mois dépend de la box B&YOU. Compare aussi le prix de la fibre avant de changer les deux contrats.',
        'The €3 monthly discount requires B&YOU broadband. Compare the broadband cost too before switching both plans.');
      case 'banque-boursobank': return T('Aucun paiement mensuel n’est exigé pour la gratuité de Welcome. Utile si tu utilises surtout une autre carte.',
        'Welcome has no minimum monthly usage requirement. It works well as a spare card.');
      case 'banque-fortuneo': return (trip?T('Pour tes séjours à l’étranger, ','For trips abroad, '):T('En voyage, ','When travelling, '))+
        T('les paiements et retraits sont sans frais bancaires. Fais un paiement par carte chaque mois, sinon la carte coûte 3 €.',
        'the bank charges no fee for purchases or withdrawals. Make a card payment each month to avoid a €3 fee.');
      case 'banque-hellobank': return T('Paye ou retire de l’argent une fois par mois pour éviter 6 € de frais. Si tu utilises peu ta carte, compare avec Welcome.',
        'Make a payment or withdrawal every month to avoid a €6 fee. Compare with Welcome if you rarely use your card.');
      case 'banque-revolut': return T('L’ouverture se fait sur ton téléphone. Si tu pars en échange, vérifie les plafonds de change et de retrait avant de choisir.',
        'You can open the account on your phone. Check exchange and withdrawal limits before going abroad.');
      case 'banque-nickel': return T('Tu peux déposer des espèces en point Nickel. Les 25 € annuels ne couvrent pas tous les frais de dépôt. Aucun découvert autorisé.',
        'You can deposit cash at Nickel outlets. The €25 annual fee does not cover all deposit charges. There is no overdraft.');
      default: return '';
    }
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
      group('internet',p,en).active.id === 'internet-byou';
    const plans = cat.offers.map(o => {
      if (!bundled || o.id !== 'mobile-byou') return o;
      const discount = {...o,price:10.99};
      if (o === current) current = discount;
      return discount;
    });
    const age = +(p.toi || {}).age;
    const suitable = o => (!highData || !['mobile-nrjmobile','mobile-byou'].includes(o.id))
      && (!free || o.id !== 'banque-nickel')
      && (o.id !== 'internet-orange' || !age || (age >= 18 && age <= 26));
    // Si le client a le forfait B&YOU, le coût du changement de box inclut la remise mobile.
    const mobileId = k === 'internet' && ((p.picks || {}).mobile || owned('mobile',p,en)?.id);
    const discount = o => mobileId === 'mobile-byou' && o.id === 'internet-byou' ? 300 : 0;
    const costForComparison = o => cents(o.price) - discount(o);
    const offers = plans.filter(o => suitable(o) || o === current)
      .sort((a,b) => Number(b.name === priority) - Number(a.name === priority) || costForComparison(a) - costForComparison(b));
    const best = offers.find(suitable);
    const known = current && plans.includes(current);
    const bestHeld = known && suitable(current) && (current === best ||
      (!priority && costForComparison(current) <= costForComparison(best)));
    const recommended = bestHeld ? current : best;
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
      const d = costForComparison(o) - costForComparison(ref);
      if (discount(o) !== discount(ref)) {
        const diff = d === 0 ? T('le même total','the same total') : money(d) +
          (d > 0 ? T(' de plus par mois',' more per month') : T(' de moins par mois',' less per month'));
        return T('Avec ton forfait B&YOU, tu paies ', 'With your B&YOU mobile plan, you pay ') + diff +
          T(' pour la box et le mobile qu’avec ', ' for broadband and mobile than with ') + ref.name + '.';
      }
      if (!d) return T('Même prix que ', 'Same price as ') + ref.name + '.';
      return money(d) + (d > 0 ? T(' de plus par mois que ',' more per month than ') : T(' de moins par mois que ',' less per month than ')) + ref.name + '.';
    }
    function heading(o) {
      if (o === current) return T('Mon avis sur ton contrat :','My take on your current plan:');
      if (o === recommended) return T('Pourquoi je te le recommande :','Why I recommend it:');
      return T('Mon avis sur ton choix :','My take on your choice:');
    }
    function advice(o) {
      const lines = [];
      if (o === current && bestHeld) {
        lines.push(T("C'est déjà la meilleure offre pour ton profil parmi celles que j’ai comparées.",
          'You already have the best match for your profile among the plans I compared.'));
      } else if (o === current && !known) {
        lines.push(o.price == null ? T('Je ne connais pas le prix de ton contrat. Je ne peux pas calculer tes économies.',
          'I don’t know your current price, so I can’t calculate your savings.') :
          T('Je peux comparer les prix, mais je ne connais pas les conditions de ton contrat. ', 'I can compare prices, but I don’t know the terms of your plan. ') + compare(o,best));
      } else if (o === current) {
        if (!suitable(o)) {
          if (highData) lines.push(T('Tes 100 Go ne suffisent pas pour ton usage.', 'Your 100 GB plan falls short of your data needs.'));
          else if (free) lines.push(T('Tu cherches un compte gratuit et le tien est payant.', 'You asked for a free account and your current one has a fee.'));
          else lines.push(T('Cette offre est réservée aux 18–26 ans. Vérifie ton tarif actuel.', 'This plan is for 18–26 year olds. Check your current rate.'));
        }
        lines.push(T('Je te recommande ', 'I recommend ') + best.name + ' (' + rate(best,en) + '). ' + compare(best,o));
      } else {
        if (current) lines.push(compare(o,current));
        if (o !== recommended) {
          lines.push(recommended === current ?
            T('Je te conseille de garder ton contrat chez ', 'I suggest keeping your plan with ') + current.name + '.' :
            T('Je te conseille plutôt ', 'I would choose ') + recommended.name + '. ' + compare(recommended,o));
        } else if (!current && !priority) {
          lines.push(T('C’est le tarif le plus bas parmi les offres qui correspondent à tes critères.', 'This is the lowest rate among the plans that match your preferences.'));
        }
      }
      if (o === current && known && !bestHeld && o.id === 'mobile-nrjmobile')
        lines.push(T('Si tu profites des deux mois offerts, attends la fin de la promotion avant de changer.', 'If you still have free months left, wait until the promotion ends before switching.'));
      if (needsCash && free) lines.push(T('Aucun compte gratuit du catalogue ne garantit le dépôt d’espèces.', 'None of these free accounts guarantees cash deposits.'));
      const focus = o === current && known ? recommended : o;
      lines.push(insight(focus,p,en,bundled));
      if (k==='mobile' && b.etranger==='oui' && focus.id!=='mobile-lebara')
        lines.push(T('Pour tes appels internationaux, vérifie les destinations incluses depuis la France.','Check which international calls are included from France.'));
      return lines.filter(Boolean).join(' ');
    }
    const status = keeping && !picked ? T('Contrat actuel','Current plan') : keeping ? T('Contrat conservé','Keeping your plan') : picked ? T('Choisi dans Cléo','Selected in Cléo') : T('Suggestion','Suggested plan');
    return { ...cat,label,current,active,status,keeping,via,eligible,offers,picked,best,recommended,heading,advice,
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
