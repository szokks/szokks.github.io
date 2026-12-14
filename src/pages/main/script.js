
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { open: null, basis: 'budget', mode: 'velo', minutes: 20, step: 0, statsOn: false, personasOn: false, pOn: [false, false, false, false], budgetOn: false, stepOn: false };
    // langue : choisie à l'ouverture (français / anglais), gardée pendant la session
    let lg = null; try { lg = window.sessionStorage.getItem('cleo-lang'); } catch (e) {}
    if (!lg && window.__cleoLang) lg = window.__cleoLang;
    this.state.lang = lg === 'en' ? 'en' : 'fr';
    this.state.askLang = (this.props.demanderLangue ?? true) && !lg;
    this.EN = Object.assign({}, window.CLEO_DATA.en);
    this.SKIP = {"counter": 1, "photoAlt": 1, "photos": 1, "drag": 1, "pSub": 1, "withText": 1, "adrSugg": 1, "destSugg": 1, "noneText": 1, "adrStatus": 1, "destStatus": 1, "destName": 1, "foundText": 1, "mapLabel": 1, "radius": 1, "url": 1, "heroRows": 1, "bgField": 1, "skyRows": 1, "sky1": 1, "sky2": 1, "sky3": 1, "tr0": 1, "tr1": 1, "tr2": 1, "tr3": 1, "dots": 1, "runs": 1, "num": 1, "dg": 1, "cells": 1, "k0": 1};
    this.cardRefs = [0, 1, 2, 3].map((i) => (el) => { this.els.cards = this.els.cards || []; this.els.cards[i] = el; });
    this.els = {};
    this.check = this.check.bind(this);
  }
  componentDidMount() {
    this.__onLang = (e) => { if (e && e.key && e.key !== 'cleo-lang') return; let l = null; try { l = window.sessionStorage.getItem('cleo-lang'); } catch (x) {} if (l && l !== this.state.lang) this.setState({ lang: l, askLang: false }); };
    window.addEventListener('storage', this.__onLang);
    // lien « profil » des autres pages : ouvre directement la fenêtre de profil
    const h = (window.__dcHash || '') + ' ' + (window.location.hash || '');
    if (h.indexOf('profil') >= 0 && window.CleoConfig) window.CleoConfig.open();
    this.onScroll = () => { if (this.raf) return; this.raf = requestAnimationFrame(() => { this.raf = null; this.check(); }); };
    window.addEventListener('scroll', this.onScroll, true);
    window.addEventListener('resize', this.check);
    this.t1 = setTimeout(this.check, 250);
    this.t2 = setTimeout(this.check, 1200);
  }
  componentWillUnmount() {
    if (this.stopScene) this.stopScene();
    window.removeEventListener('storage', this.__onLang);
    window.removeEventListener('scroll', this.onScroll, true);
    if (this.raf) cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.check);
    clearTimeout(this.t1); clearTimeout(this.t2);
  }
  check() {
    const vh = window.innerHeight || 900;
    const seen = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.top < vh * 0.85 && r.bottom > 0; };
    const next = {};
    // repli : si les repères ne sont pas disponibles, tout s'affiche directement
    if (!this.els.steps && !this.els.stats && !this.els.personas) { if (!this.state.statsOn) this.setState({ statsOn: true, personasOn: true, pOn: [true, true, true, true], budgetOn: true, stepOn: true }); return; }
    if (!this.state.statsOn && this.els.stats && this.els.stats.getBoundingClientRect().top < vh * 0.7) next.statsOn = true;
    if (!this.state.personasOn && seen(this.els.personas)) next.personasOn = true;
    // profils : déclenchés un par un, quand le haut de la carte dépasse 70 % de la hauteur de l'écran
    const cards = this.els.cards || [];
    if (this.state.pOn.some((v) => !v)) {
      const pOn = this.state.pOn.map((v, i) => { if (v) return true; const el = cards[i]; if (!el) return this.state.personasOn || next.personasOn || false; const r = el.getBoundingClientRect(); return r.top < vh * 0.7 && r.bottom > 0; });
      if (pOn.some((v, i) => v !== this.state.pOn[i])) next.pOn = pOn;
    }
    if (!this.state.budgetOn && this.els.budget && this.els.budget.getBoundingClientRect().top < vh * 0.55) next.budgetOn = true;
    if (!this.state.stepOn && seen(this.els.steps)) next.stepOn = true;
    if (Object.keys(next).length) this.setState(next);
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
    const st = this.state;
    const roll = (str, on, base) => String(this.fmt(str)).split('').map((ch, i) => {
      const d = /[0-9]/.test(ch);
      return { d, nd: !d, ch, y: on && d ? -parseInt(ch, 10) : 0, delay: ((base || 0) + i * 0.07).toFixed(2) };
    });
    // étapes
    const S = [
      { tag: 'Profil', title: 'Ton budget et tes trajets', text: 'Indique ton budget mensuel, ton lieu d’études ou de travail et la durée maximale de ton trajet.', tip: 'Tu peux choisir de marcher, de pédaler ou de prendre les transports ou la voiture.' },
      { tag: 'Logement', title: 'Trouve un logement qui te correspond', text: 'Cléo filtre les annonces selon le loyer, le mobilier, le type de logement et la durée du trajet.', tip: 'Sélectionne une annonce pour intégrer son loyer à ton budget.' },
      { tag: 'Contrats', title: 'Choisis tes contrats, classés pour toi', text: 'Compare les offres d’énergie, d’internet, d’assurance, de téléphonie et de banque avec tes contrats actuels.', tip: 'Ton forfait actuel est déjà bon ? Cléo te dit de le garder.' },
      { tag: 'Démarches', title: 'Prépare ton emménagement', text: 'Du bail au changement d’adresse, coche chaque étape à ton rythme.', tip: 'Ton avancement est enregistré sur cet appareil.' }
    ];
    const steps = S.map((s, i) => ({
      tag: s.tag, num: '0' + (i + 1), selected: String(i === st.step),
      go: () => this.setState({ step: i, stepOn: true })
    }));
    const on = (i) => st.stepOn && st.step === i;
    // chiffres du départ (sources du dossier)
    const stats = [
      { v: '963 €', color: '#FF8243', label: 'à avancer avant le premier loyer : dépôt de garantie et frais d’agence', src: 'FAGE' },
      { v: '52 %', color: '#FFC858', label: 'des étudiants ont moins de 200 € une fois le loyer payé', src: 'FAGE' },
      { v: '3,01 M', color: '#5CC4B5', label: 'd’étudiants en France en 2024-2025, un public qui se renouvelle', src: 'SIES' },
      { v: '51 %', color: '#FCF5ED', label: 'seulement savent qu’un comparateur peut être lié aux fournisseurs', src: 'Médiateur national de l’énergie' }
    ].map((s, i) => Object.assign({}, s, { num: roll(s.v, st.statsOn, i * 0.15), barW: st.statsOn ? '100%' : '0%', barDelay: (i * 0.25).toFixed(2) }));
    // personas fictifs
    const P = [
      { code: 'PREMIER DÉPART', name: 'Manon, 19 ans', who: 'Boursière en L1 de psychologie, arrive d’Épinal', img: 'assets/img/eb742a3be4e6.webp', alt: 'Portrait pixel art de Manon', need: 'se loger seule pour la première fois avec 900 € par mois, bourse comprise, et savoir quelles aides demander.', does: 'un studio meublé à 490 € rue d’Arlon, ses aides au logement repérées et ses quatre contrats comparés.', kpis: [['490 €', 'Loyer / mois', '#FCF5ED'], ['8/8', 'démarches faites', '#FFC858']] },
      { code: 'ÉTUDIANTE INTERNATIONALE', name: 'Amara, 22 ans', who: 'Master en échange, arrive de Dakar', img: 'assets/img/ceb8e308c8a8.webp', alt: 'Portrait pixel art d’Amara', need: 'un garant et un compte bancaire alors qu’elle n’a aucun historique en France.', does: 'la garantie Visale à la place d’un garant, et un compte en ligne ouvert à distance.', kpis: [['0 €', 'de garant à trouver', '#5CC4B5'], ['48 h', 'pour ouvrir le compte', '#FFC858']] },
      { code: 'JEUNE ACTIF', name: 'Théo, 24 ans', who: 'Premier CDI dans l’agglomération nancéienne', img: 'assets/img/157fe61ca5f4.webp', alt: 'Portrait pixel art de Théo', need: 'habiter à moins de 15 minutes en voiture de son travail, avec la fibre pour télétravailler.', does: 'un secteur calculé autour de son bureau et un budget fixé à partir de son salaire.', kpis: [['15 min', 'jusqu’au travail', '#FF8243'], ['1 750 €', 'salaire saisi', '#FCF5ED']] },
      { code: 'COLOCATION', name: 'Chloé, 20 ans', who: 'Colocation à trois, quartier gare', img: 'assets/img/19f96235d534.webp', alt: 'Portrait pixel art de Chloé', need: 'partager les contrats et les factures sans que tout repose sur elle.', does: 'des contrats au nom des trois colocataires et les factures réparties automatiquement.', kpis: [['3', 'colocataires', '#5CC4B5'], ['37 €', 'de contrats chacun', '#FFC858']] }
    ];
    // chaque profil se révèle quand SA carte arrive dans l'écran (pas toute la section d'un coup)
    const personas = P.map((p, i) => { const on = st.pOn[i]; const d = (i % 2) * 0.15; return Object.assign({}, p, {
      setEl: this.cardRefs[i],
      op: on ? 1 : 0, tf: on ? 'none' : ('translate(' + (i % 2 ? 80 : -80) + 'px, 50px) scale(0.92)'), blur: on ? 0 : 10, delay: d.toFixed(2),
      clip: on ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)', imgDelay: (d + 0.3).toFixed(2), scanTop: on ? '100%' : '0%', scanOp: on ? 0 : 1, scanFade: (d + 1.4).toFixed(2),
      kpis: p.kpis.map(([v, label, color], j) => ({ label, color, num: roll(v, on, d + 0.9 + j * 0.12) }))
    }); });
    return {
      steps, stats, personas, activeStep: S[st.step],
      summary:(st.lang==='en' ?
        ['Manon, 19 · €900 a month · 20 min by bike','Manon · Furnished studio · €490 a month','Manon · Four paid plans · €71.31 a month','Manon · 5 of 8 tasks done'] :
        ['Manon, 19 ans · 900 €/mois · 20 min à vélo','Manon · Studio meublé · 490 €/mois','Manon · 4 contrats payants · 71,31 €/mois','Manon · 5 démarches sur 8 terminées'])[st.step],
      show0: st.step === 0, show1: st.step === 1, show2: st.step === 2, show3: st.step === 3,
      n0: roll('900 €', on(0), 0.2), n1: roll('490 €', on(1), 0.2), n2: roll('71,31 €', on(2), 0.2), n3: roll('5/8', on(3), 0.2),
      nb: roll('561,31 €', st.budgetOn, 0.1),
      ...(() => { const on = st.budgetOn, V = [[490, '0px'], [32.70, '22px'], [22.99, '18px'], [5.63, '14px'], [9.99, '14px']]; const out = {}; let t = 0.2;
        V.forEach(([g, mw], i) => { out['b' + i] = { g: on ? g : 0, mw: on ? mw : '0px', o: on ? 1 : 0, d: t.toFixed(2) }; t += i === 0 ? 0.6 : 0.2; }); return out; })(),
      sample: () => window.CleoConfig.preview(),
      scene: el => {
        if (el === this.canvas) return;
        if (this.stopScene) this.stopScene();
        this.canvas = el;
        this.stopScene = window.drawNancy(el);
      },
      setSteps: (el) => { this.els.steps = el; }, setStats: (el) => { this.els.stats = el; },
      setPersonas: (el) => { this.els.personas = el; }, setBudget: (el) => { this.els.budget = el; },
      openModal: () => window.CleoConfig && window.CleoConfig.open()
    };
  }
}
