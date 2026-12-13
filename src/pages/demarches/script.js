
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { on: false, done: { visale: true, bail: true, assurance: true, elec: true, edl: true, apl: false, box: false, adresse: false } };
    // langue : choisie à l'ouverture (français / anglais), gardée pendant la session
    let lg = null; try { lg = window.sessionStorage.getItem('cleo-lang'); } catch (e) {}
    if (!lg && window.__cleoLang) lg = window.__cleoLang;
    this.state.lang = lg === 'en' ? 'en' : 'fr';
    this.state.askLang = false;
    this.EN = Object.assign({}, window.CLEO_DATA.en);
    this.SKIP = {"counter": 1, "photoAlt": 1, "photos": 1, "drag": 1, "pSub": 1, "withText": 1, "adrSugg": 1, "destSugg": 1, "noneText": 1, "adrStatus": 1, "destStatus": 1, "destName": 1, "foundText": 1, "mapLabel": 1, "radius": 1, "url": 1, "heroRows": 1, "bgField": 1, "skyRows": 1, "sky1": 1, "sky2": 1, "sky3": 1, "tr0": 1, "tr1": 1, "tr2": 1, "tr3": 1, "dots": 1, "runs": 1, "num": 1, "dg": 1, "cells": 1, "k0": 1};
    // fond animé (champ de glyphes) et ciel étoilé, comme sur l'accueil
    const hash = (r, c) => (((r * 73856093) ^ (c * 19349663)) >>> 0) % 1000 / 1000;
    const G = '.·:+*×'; const half = [];
    for (let r = 0; r < 66; r++) {
      let t = '';
      for (let c = 0; c < 190; c++) { const h = hash(r * 7 + 37, c * 13 + 1); t += h < 0.045 ? G[Math.floor(hash(c, r + 37) * G.length)] : ' '; }
      const h2 = hash(r + 37, 99);
      half.push({ t, c: h2 < 0.15 ? '#FF8243' : (h2 < 0.45 ? '#2A9D8F' : '#1E7F74'), a: 'drift ' + (6 + h2 * 8).toFixed(1) + 's ease-in-out ' + (-h2 * 9).toFixed(1) + 's infinite alternate' });
    }
    this.bgField = half.concat(half);
    this.skyRows = [];
    for (let r = 0; r < 12; r++) {
      let t = '';
      for (let c = 0; c < 190; c++) { const h = hash(r * 11 + 89, c * 17 + 2); t += h < 0.05 ? G[Math.floor(hash(c, r + 89) * G.length)] : ' '; }
      const h2 = hash(r + 70 + 89, 7);
      this.skyRows.push({ t, c: h2 < 0.15 ? '#FF8243' : (h2 < 0.5 ? '#2A9D8F' : '#1E7F74'), a: 'flick ' + (2.2 + h2 * 3).toFixed(1) + 's steps(2) ' + (-h2 * 4).toFixed(1) + 's infinite, drift ' + (7 + h2 * 6).toFixed(1) + 's ease-in-out ' + (-h2 * 5).toFixed(1) + 's infinite alternate' });
    }
  }
  componentDidMount() {
    this.__onLang = (e) => { if (e && e.key && e.key !== 'cleo-lang') return; let l = null; try { l = window.sessionStorage.getItem('cleo-lang'); } catch (x) {} if (l && l !== this.state.lang) this.setState({ lang: l, askLang: false }); };
    window.addEventListener('storage', this.__onLang);
    this.t0 = setTimeout(() => this.setState({ on: true }), 150);
  }
  componentWillUnmount() {
    window.removeEventListener('storage', this.__onLang);
    clearTimeout(this.t0);
    if (this.recapObserver) this.recapObserver.disconnect();
  }
  setLang(l) { try { window.sessionStorage.setItem('cleo-lang', l); } catch (e) {} window.__cleoLang = l; this.setState({ lang: l, askLang: false }); }
  fmt(s) {
    s = String(s);
    if (this.state.lang !== 'en') return s;
    return s.replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2').replace(/(\d) (\d{3})/g, '$1,$2').replace(/ %/g, '%').replace(/(\d) M$/, '$1M').replace(/^(.+?) €$/, '€$1');
  }
  trS(s) {
    const EN = this.EN;
    if (Object.prototype.hasOwnProperty.call(EN, s)) return EN[s];
    if (!/[A-Za-zÀ-ÿ€%]/.test(s) || /[#(]|\.dc\.html|^data:|^\/_blob/.test(s)) return s;
    let m;
    const num = (x) => x.replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2').replace(/(\d+(?:\.\d+)?) €/g, '€$1').replace(/(\d) %/g, '$1%');
    const MODES = { 'à pied': 'on foot', 'à vélo': 'by bike', 'en transports': 'by public transport', 'en voiture': 'by car' };
    if ((m = /^Cléo reçoit (\d+) € si tu choisis cette offre\.?$/.exec(s))) return 'Cléo gets €' + m[1] + ' if you choose this offer.';
    if ((m = /^Cléo reçoit (\d+) € si tu la choisis\.?$/.exec(s))) return 'Cléo gets €' + m[1] + ' if you pick it.';
    if ((m = /^[Cc]alcul · (\d+) postes · (\d+) offres comparées · loyer inclus$/.exec(s))) return 'Calculation · ' + m[1] + ' items · ' + m[2] + ' offers compared · rent included';
    if ((m = /^Ta clé se forme : (\d+) sur 8, encore (\d+)$/.exec(s))) return 'Your key is taking shape: ' + m[1] + ' of 8, ' + m[2] + ' to go';
    if ((m = /^(.+?) · (\d+) min (à pied|à vélo|en transports|en voiture)$/.exec(s))) return num(m[1]) + ' · ' + m[2] + ' min ' + MODES[m[3]];
    if ((m = /^Secteur de recherche : (.+), (\d+) logements partenaires$/.exec(s))) return 'Search area: ' + this.trS(m[1]) + ', ' + m[2] + ' partner homes';
    if ((m = /^(Studio meublé, \d+ m²|T1 meublé, \d+ m²), (.+)$/.exec(s))) return this.trS(m[1]) + ', ' + m[2];
    if (/, reste à vivre /.test(s)) return num(s.split(', ').map((p) => { const q = /^(.+?) ([\d.,]+ €|€[\d.,]+)$/.exec(p); return q ? (this.trS(q[1]) + ' ' + q[2]) : p; }).join(', ').replace('reste à vivre', 'left to live on'));
    if (s.indexOf(', ') > 0) { const parts = s.split(', '); if (parts.some((q) => Object.prototype.hasOwnProperty.call(EN, q))) return parts.map((q) => this.trS(q)).join(', '); }
    if (/€|\d %/.test(s)) return num(s);
    return s;
  }
  tr(v, key) {
    if (typeof v === 'string') return this.trS(v);
    if (Array.isArray(v)) return (key && this.SKIP[key]) ? v : v.map((x) => this.tr(x));
    if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) { const o = {}; for (const k in v) o[k] = this.SKIP[k] ? v[k] : this.tr(v[k], k); return o; }
    return v;
  }
  renderVals() {
    const base = this.__vals();
    const en = this.state.lang === 'en';
    const out = en ? this.tr(base) : base;
    const on = (b) => (b ? '#FCF5ED' : 'transparent');
    return Object.assign(out, this.pmVals(), {
      isFr: !en, isEn: en, askLang: !!this.state.askLang,
      toTop: this.bindTop,
      pickFr: () => this.setLang('fr'), pickEn: () => this.setLang('en'),
      frPressed: en ? 'false' : 'true', enPressed: en ? 'true' : 'false',
      frBg: on(!en), frFg: en ? '#9DBDB8' : '#04201F', enBg: on(en), enFg: en ? '#04201F' : '#9DBDB8'
    });
  }
  __vals() {
    let WC = {}; try { WC = JSON.parse(window.sessionStorage.getItem('cleo-with') || '{}') || {}; } catch (e) {}
    const ALONE = { assurance: WC.assurance === false, elec: WC.energie === false, box: WC.internet === false };
    const P = [
      { title: 'Avant les clés', when: 'Août', tasks: [
        { id: 'visale', title: 'Obtenir la garantie Visale', detail: 'Gratuite, elle remplace un garant pour ton bail.', tag: 'Faite le 2 août' },
        { id: 'bail', title: 'Signer le bail', detail: 'Signé en ligne avec l’agence, depuis Cléo.', tag: 'Faite via Cléo' },
        { id: 'assurance', title: 'Souscrire l’assurance habitation', detail: 'Attestation envoyée à l’agence pour la remise des clés.', tag: 'Faite via Cléo' } ] },
      { title: 'Le jour J', when: '1er septembre', tasks: [
        { id: 'elec', title: 'Ouvrir l’électricité', detail: 'Active le jour de ton arrivée. Note le relevé du compteur.', tag: 'Faite via Cléo' },
        { id: 'edl', title: 'Faire l’état des lieux d’entrée', detail: 'Photos de chaque pièce enregistrées dans ton dossier.', tag: 'Faite le 1er sept.' } ] },
      { title: 'Le premier mois', when: 'Septembre', tasks: [
        { id: 'apl', title: 'Demander l’aide au logement', detail: 'Sur caf.fr, dès ton arrivée. Cléo te liste les pièces à préparer.', tag: 'À faire cette semaine' },
        { id: 'box', title: 'Installer ta box internet', detail: ALONE.box ? 'Le technicien de ton fournisseur passe chez toi.' : 'Le technicien de RED by SFR passe chez toi.', tag: 'Technicien le 4 sept.' },
        { id: 'adresse', title: 'Déclarer ta nouvelle adresse', detail: 'En ligne sur service-public.fr, en 10 minutes.', tag: 'Avant le 30 sept.' } ] }
    ];
    const done = this.state.done, on = this.state.on;
    const TAGS = { visale: ['Faite le 2 août', 'À faire avant le bail'], bail: ['Faite via Cléo', 'À faire avant les clés'], assurance: ['Faite via Cléo', 'À faire avant les clés'],
      elec: ['Faite via Cléo', 'À faire le jour J'], edl: ['Faite le 1er sept.', 'À faire le jour J'], apl: ['Faite ✓', 'À faire cette semaine'], box: ['Installée ✓', 'Technicien le 4 sept.'], adresse: ['Faite ✓', 'Avant le 30 sept.'] };
    const AI = {
      visale: 'Demande-la avant tes visites : l’agence répond plus vite quand ton garant est déjà prêt.',
      bail: 'Vérifie la date d’entrée et le montant du dépôt de garantie avant de signer.',
      assurance: 'L’agence ne te donnera pas les clés sans l’attestation : souscris-la avant le jour J.',
      elec: 'Note le relevé du compteur le jour J : c’est lui qui fixe ta première facture.',
      edl: 'Prends chaque pièce en photo : en cas de désaccord à ton départ, c’est ta preuve.',
      apl: 'Fais-la cette semaine : les aides au logement ne sont pas rétroactives, chaque mois d’attente est un mois d’aide perdu.',
      box: 'Sois chez toi le 4 septembre : le technicien doit accéder à la prise fibre.',
      adresse: 'Un seul formulaire suffit : service-public.fr prévient en une fois plusieurs organismes, comme la CAF et les impôts.'
    };
    const all = [].concat(...P.map((p) => p.tasks));
    const next = all.find((t) => !done[t.id]);
    const count = all.filter((t) => done[t.id]).length;
    let n = 0;
    const phases = P.map((p, pi) => { const pd = 0.2 + pi * 0.12; const nd = p.tasks.filter((t) => done[t.id]).length; return Object.assign({}, p, {
      op: on ? 1 : 0, tf: on ? 'none' : 'translateX(90px) scale(0.95)', blur: on ? 0 : 10, delay: pd.toFixed(2), doneText: nd + '/' + p.tasks.length,
      tasks: p.tasks.map((t, ti) => {
      n += 1;
      const ok = !!done[t.id], now = next && next.id === t.id;
      return Object.assign({}, t, {
        op: on ? 1 : 0, tf: on ? 'none' : 'translateY(16px)', delay: (pd + 0.25 + ti * 0.08).toFixed(2),
        tag: (ok && ALONE[t.id]) ? 'Faite par toi' : TAGS[t.id][ok ? 0 : 1], ai: now ? AI[t.id] : '',
        mark: ok ? '✓' : String(n),
        aria: ok ? 'Marquer comme à faire' : 'Marquer comme faite',
        border: now ? '2px solid #FF8243' : '1px solid #1C4A46',
        bg: ok ? '#072826' : (now ? '#0F3936' : '#0A2E2C'),
        dotBorder: ok ? '2px solid #FFC858' : (now ? '2px solid #FF8243' : '2px solid #2A9D8F'),
        dotBg: ok ? '#FFC858' : (now ? '#FF8243' : 'transparent'),
        dotFg: ok || now ? '#04201F' : '#FCF5ED',
        strike: ok ? 'line-through' : 'none',
        tagBg: ok ? '#3A3416' : (now ? '#4A2614' : '#0F3936'),
        tagFg: ok ? '#FFC858' : (now ? '#FF9C6B' : '#B9D3CF'),
        toggle: () => this.setState({ done: Object.assign({}, done, { [t.id]: !ok }) })
      });
    }) }); });
    const teeth = all.map((t, i) => {
      const ok = i < count, now = i === count;
      return { x: 76 + i * 28, fill: ok ? '#FFC858' : (now ? '#FF8243' : '#123F3B'), hi: ok ? '#FFE3A1' : (now ? '#FFB089' : '#1E6F66'), stroke: ok || now ? '#FCF5ED' : '#2A9D8F', pulse: now ? ', nowpulse 1.1s 2.2s steps(2) infinite' : '' };
    });
    const left = 8 - count;
    const k = {}; teeth.forEach((t, i) => { k['k' + i] = t; });
    let picks = {}, wcR = {};
    try { wcR = JSON.parse(window.sessionStorage.getItem('cleo-with') || '{}') || {}; } catch (e) {}
    try { picks = JSON.parse(window.sessionStorage.getItem('cleo-sel') || '{}') || {}; } catch (e) {}
    const AG = 'payé par l’agence', FO = 'payé par le fournisseur';
    const CO = [
      { k: 'logement', cat: 'Logement', color: '#5CC4B5', o: [['Studio meublé, 24 m²', 30, AG]] },
      { k: 'assurance', cat: 'Assurance habitation', color: '#A9C5C3', o: [['MAE', 8, FO], ['MACIF', 10, FO], ['L’olivier Assurance', 10, FO], ['SMERRA', 10, FO], ['Direct Assurance', 12, FO]] },
      { k: 'energie', cat: 'Électricité', color: '#FF8243', o: [['TotalEnergies', 12, FO], ['Gaz de Bordeaux', 12, FO], ['EDF', 10, FO], ['ENGIE', 10, FO], ['Mint Énergie', 14, FO]] },
      { k: 'internet', cat: 'Box internet', color: '#FFC858', o: [['RED by SFR', 15, FO], ['B&YOU', 18, FO], ['Sosh', 15, FO], ['Free', 18, FO], ['Orange', 15, FO]] },
      { k: 'mobile', cat: 'Forfait mobile', color: '#FCF5ED', o: [['Ne change rien', 0, 'tu gardes ton forfait : Cléo ne touche rien'], ['Lebara', 6, FO], ['NRJ Mobile', 6, FO], ['Free', 9, FO], ['B&YOU', 9, FO]] },
      { k: 'banque', cat: 'Compte bancaire', color: '#2A9D8F', o: [['BoursoBank', 20, FO], ['Fortuneo', 20, FO], ['Hello bank!', 15, FO], ['Revolut', 15, FO], ['Nickel', 8, FO]] }
    ];
    let comN = 0;
    const comOn = !!this.state.comOn;
    const comRows = CO.map((c, ci) => {
      const i = Math.min(Math.max(parseInt(picks[c.k], 10) || 0, 0), c.o.length - 1), o = c.o[i];
      const solo = c.k !== 'logement' && wcR[c.k] === false, n = solo ? 0 : o[1];
      comN += n;
      return { cat: c.cat, color: c.color, name: o[0], src: solo ? 'souscrit seul : Cléo ne touche rien' : o[2], amt: n + ' €', w: (comOn && this.state.comAnim) ? Math.round(n / 30 * 100) + '%' : '0%', d: (0.2 + ci * 0.22).toFixed(2), fill: n ? c.color : 'transparent' };
    });
    const comSum = comN + ' €';
    const setRecap = (el) => {
      if (!el || el.__io || typeof IntersectionObserver === 'undefined') { if (el && !this.state.comOn && typeof IntersectionObserver === 'undefined') this.setState({ comOn: true }); return; }
      el.__io = true;
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); this.setState({ comOn: true }); } }, { threshold: 0.35 });
      this.recapObserver = io;
      io.observe(el);
    };
    return Object.assign(k, { comRows, comOpen: !!this.state.comOpen, comClosed: !this.state.comOpen, toggleCom: this.__toggleCom || (this.__toggleCom = () => { const op = !this.state.comOpen; this.setState({ comOpen: op, comAnim: false }); if (op) setTimeout(() => this.setState({ comAnim: true, comOn: true }), 90); }), comSum, setRecap, bgField: this.bgField, skyRows: this.skyRows, phases, done: count, asciiBar: (() => {
      const fill = count * 3;
      return '[' + '█'.repeat(fill) + '░'.repeat(24 - fill) + '] ' + Math.round(count / 8 * 100) + ' %';
    })(), keyText: left ? 'Ta clé se forme : ' + count + ' sur 8, encore ' + left : 'Ta clé est prête : bienvenue chez toi, Inès' });
  }
}
