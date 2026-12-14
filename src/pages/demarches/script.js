
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { on:false, done: window.CleoProfil.get().tasks || {} };
    // langue : choisie à l'ouverture (français / anglais), gardée pendant la session
    let lg = null; try { lg = window.sessionStorage.getItem('cleo-lang'); } catch (e) {}
    if (!lg && window.__cleoLang) lg = window.__cleoLang;
    this.state.lang = lg === 'en' ? 'en' : 'fr';
    this.state.askLang = false;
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
  renderVals() {
    const base = this.__vals();
    const en = this.state.lang === 'en';
    const out = base;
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
    const profile = window.CleoProfil.get();
    const en = this.state.lang === 'en', T = (fr,eng) => en ? eng : fr;
    const summary = window.CleoProfil.summary(profile,en);
    const byKey = k => summary.groups.find(g => g.key === k);
    const task = (id,title,detail) => ({ id,title,detail });
    const plan = (id,key,title) => {
      const g = byKey(key);
      return task(id,title,g.skip ? g.text : g.status+' · '+g.active.name+' · '+window.CleoProfil.rate(g.active,en));
    };
    const P = [
      {title:T('Avant les clés','Before moving in'), when:T('Préparation','Preparation'),tasks:[
        task('visale',T('Vérifier mon garant','Check my guarantor options'),T('Confirme la garantie avec l’agence.','Confirm the arrangements with the letting agent.')),
        task('bail',T('Signer le bail','Sign the lease'),summary.home ? (en?summary.home.titleEn:summary.home.title) : T('Choisis d’abord ton logement.','Choose a home first.')),
        plan('assurance','assurance',T('Vérifier mon assurance habitation','Check home insurance')) ]},
      {title:T('Le jour J','Moving day'),when:(profile.toi || {}).date || T('Emménagement','Move-in'),tasks:[
        plan('elec','energie',T('Vérifier l’électricité','Check the electricity supply')),
        task('edl',T('Faire l’état des lieux','Check the inventory'),T('Note les défauts à ton arrivée.','Record any existing damage.')) ]},
      {title:T('Le premier mois','First month'),when:T('Installation','Settling in'),tasks:[
        task('apl',T('Vérifier mes droits aux aides au logement','Check housing benefit eligibility'),T('Consulte le simulateur de la CAF.','Use the CAF benefits calculator.')),
        plan('box','internet',T('Vérifier ma connexion internet','Check my internet connection')),
        task('adresse',T('Déclarer ma nouvelle adresse','Update my address'),'service-public.fr') ]}
    ];
    const done = this.state.done, on = this.state.on;
    const AI = {
      visale:T('Prépare les justificatifs du garant avant les visites.','Gather your guarantor’s documents before viewings.'),
      bail:T('Relis le montant du loyer et le détail des charges.','Review the rent and service charges.'),
      assurance:byKey('assurance').text, elec:byKey('energie').text, box:byKey('internet').text,
      edl:T('Photographie chaque pièce.','Take photos of each room.'),
      apl:T('Prépare ton bail avant de commencer.','Have your lease ready before you start.'),
      adresse:T('Pense aussi à prévenir ta banque.','Remember to notify your bank too.')
    };
    const all = P.flatMap(p => p.tasks);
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
        tag: ok ? T('Terminé','Done') : T('À faire','To do'), ai: now ? AI[t.id] : '',
        mark: ok ? '✓' : String(n),
        aria: ok ? T('Marquer comme à faire','Mark as incomplete') : T('Marquer comme faite','Mark as done'),
        border: now ? '2px solid #FF8243' : '1px solid #1C4A46',
        bg: ok ? '#072826' : (now ? '#0F3936' : '#0A2E2C'),
        dotBorder: ok ? '2px solid #FFC858' : (now ? '2px solid #FF8243' : '2px solid #2A9D8F'),
        dotBg: ok ? '#FFC858' : (now ? '#FF8243' : 'transparent'),
        dotFg: ok || now ? '#04201F' : '#FCF5ED',
        strike: ok ? 'line-through' : 'none',
        tagBg: ok ? '#3A3416' : (now ? '#4A2614' : '#0F3936'),
        tagFg: ok ? '#FFC858' : (now ? '#FF9C6B' : '#B9D3CF'),
        toggle: () => { const tasks = {...done,[t.id]:!ok}; window.CleoProfil.update(p=>{p.tasks=tasks;}); this.setState({done:tasks}); }
      });
    }) }); });
    const teeth = all.map((t, i) => {
      const ok = i < count, now = i === count;
      return { x: 76 + i * 28, fill: ok ? '#FFC858' : (now ? '#FF8243' : '#123F3B'), hi: ok ? '#FFE3A1' : (now ? '#FFB089' : '#1E6F66'), stroke: ok || now ? '#FCF5ED' : '#2A9D8F', pulse: now ? ', nowpulse 1.1s 2.2s steps(2) infinite' : '' };
    });
    const k = {}; teeth.forEach((t, i) => { k['k' + i] = t; });
    const rows = summary.groups.map(g => ({
      cat:g.label, color:g.color, name:g.skip ? g.text : g.active.name, amount:g.commission,
      src:g.commission ? T('Fournisseur','Provider') : g.skip ? '—' : g.keeping ? T('Contrat actuel','Current plan') : !g.picked ? T('Suggestion','Suggestion') : T('En direct','Direct')
    }));
    if (summary.home) rows.unshift({cat:T('Logement','Housing'), color:'#5CC4B5', name:en?summary.home.titleEn:summary.home.title, amount:summary.home.com, src:T('Agence','Agency')});
    const comRows = rows.map((r,i) => ({...r, fill:r.color, amt:window.CleoProfil.euro(r.amount,en), w: this.state.comAnim ? Math.round(r.amount/30*100)+'%' : '0%', d:(i*.1)+'s'}));
    const comSum = window.CleoProfil.euro(rows.reduce((n,r)=>n+r.amount,0),en);
    const setRecap = (el) => {
      if (!el || el.__io || typeof IntersectionObserver === 'undefined') { if (el && !this.state.comOn && typeof IntersectionObserver === 'undefined') this.setState({ comOn: true }); return; }
      el.__io = true;
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); this.setState({ comOn: true }); } }, { threshold: 0.35 });
      this.recapObserver = io;
      io.observe(el);
    };
    return Object.assign(k, { comRows, comOpen: !!this.state.comOpen, comClosed: !this.state.comOpen, toggleCom: this.__toggleCom || (this.__toggleCom = () => { const op = !this.state.comOpen; this.setState({ comOpen: op, comAnim: false }); if (op) setTimeout(() => this.setState({ comAnim: true, comOn: true }), 90); }), comSum, setRecap, phases, done:count,
      keyText: en ? count+' of 8 tasks complete' : count+' démarches sur 8 terminées' });
  }
}
