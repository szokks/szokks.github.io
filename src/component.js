/* Comportements partagés par les cinq pages. */
class DCLogic {
  constructor(props) {
    this.props = props || {};
    this.state = {};
    this.bindTop = el => {
      if (el === this.topButton) return;
      this.topButton = el;
      el.onclick = () => window.scrollTo({ top: 0, behavior: this.motion() });
      this.updateTop();
    };
    this.updateTop = () => {
      const button = this.topButton;
      if (!button) return;
      const visible = window.scrollY > 480;
      if (button.__visible === visible) return;
      button.__visible = visible;
      button.style.opacity = visible ? '1' : '0';
      button.style.transform = visible ? 'none' : 'translateY(16px)';
      button.style.pointerEvents = visible ? 'auto' : 'none';
      button.tabIndex = visible ? 0 : -1;
    };
    this.syncTheme = e => {
      if (e.key === 'cleo-theme') {
        window.__cleoTheme = e.newValue || 'dark';
        this.applyTheme(document, window.__cleoTheme);
        this.setState({ pmTheme: window.__cleoTheme });
      }
    };
    window.addEventListener('scroll', this.updateTop, { passive: true });
    window.addEventListener('storage', this.syncTheme);
  }
  dispose() {
    window.removeEventListener('scroll', this.updateTop);
    window.removeEventListener('storage', this.syncTheme);
    if (this.componentWillUnmount) this.componentWillUnmount();
  }
  setState(change) {
    const update = typeof change === 'function' ? change(this.state, this.props) : change;
    this.state = Object.assign({}, this.state, update);
    if (this.__schedule) this.__schedule();
  }
  setLang(lang) {
    window.__cleoLang = lang;
    try { sessionStorage.setItem('cleo-lang',lang); } catch (_) {}
    this.setState({lang});
  }
  comparator() {
    const P = window.CleoProfil, p = P.get(), en = this.state.lang === 'en';
    const T = (fr,eng) => en ? eng : fr;
    const money = n => P.euro(n/100,en);
    const refresh = fn => { P.update(fn); this.setState({}); };
    const s = P.summary(p,en);
    return {
      P,p,s,en,T,money,refresh,
      volatile:P.volatile(),storageAlert:T('Stockage indisponible. Une actualisation effacera tes choix.','Storage unavailable. Reloading will clear your selections.'),
      ...this.pmVals(), toTop:this.bindTop,
      pickEn:()=>this.setLang('en'), pickFr:()=>this.setLang('fr'),
      enPressed:String(en), frPressed:String(!en),
      frBg:en?'transparent':'#FCF5ED', enBg:en?'#FCF5ED':'transparent',
      frFg:en?'#9DBDB8':'#04201F', enFg:en?'#04201F':'#9DBDB8',
      budget:P.euro(p.logement.budget,en), rent:s.home ? P.euro(s.home.rent,en) : T('Non choisi','Not selected'),
      total:money(s.total), rest:money(s.rest), partial:s.partial,
    };
  }
  motion() {
    return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  }
  // La capture du pointeur évite les écouteurs globaux. Le tactile reste natif.
  dragify(el) {
    if (!el || el.__drag) return;
    el.__drag = true;
    let start;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('a, button, input, label, select')) return;
      start = { x: e.clientX, left: el.scrollLeft, id: e.pointerId };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', e => {
      if (!start || start.id !== e.pointerId) return;
      const dx = e.clientX - start.x;
      if (!start.moved && Math.abs(dx) < 5) return;
      start.moved = true;
      el.classList.add('is-dragging');
      el.scrollLeft = start.left - dx;
    });
    el.addEventListener('lostpointercapture', () => {
      start = null;
      el.classList.remove('is-dragging');
    });
    el.addEventListener('dragstart', e => e.preventDefault());
  }
  cleoTheme() { let t = null; try { t = window.localStorage.getItem('cleo-theme'); } catch (e) {} return t || window.__cleoTheme || 'dark'; }
  applyTheme(doc, t) {
    try {
      if (!doc.getElementById('cleo-theme-css')) { const s = doc.createElement('style'); s.id = 'cleo-theme-css'; s.textContent = 'html[data-cleo-theme=light]{filter:invert(1) hue-rotate(180deg);background:#04201F}html[data-cleo-theme=light] img,html[data-cleo-theme=light] video,html[data-cleo-theme=light] canvas,html[data-cleo-theme=light] iframe,html[data-cleo-theme=light] svg[shape-rendering=crispEdges],html[data-cleo-theme=light] svg[viewBox="0 0 3 2"],html[data-cleo-theme=light] svg[viewBox="0 0 60 40"],html[data-cleo-theme=light] .cleo-keep{filter:invert(1) hue-rotate(180deg)}html[data-cleo-theme=contrast]{filter:contrast(1.45) saturate(1.2)}html[data-cleo-theme=contrast] a,html[data-cleo-theme=contrast] button{text-underline-offset:3px}html[data-cleo-theme=contrast] :focus-visible{outline:3px solid #FFE600!important;outline-offset:2px}@keyframes pmIn{from{opacity:0;transform:translateY(-8px) scale(.98)}to{opacity:1;transform:none}}'; (doc.head || doc.documentElement).appendChild(s); }
      doc.documentElement.setAttribute('data-cleo-theme', t);
    } catch (e) {}
  }
  themeDoc(doc) {
    if (!doc) return;
    const L = window.__cleoThemeDocs = window.__cleoThemeDocs || [];
    if (L.indexOf(doc) < 0) L.push(doc);
    this.applyTheme(doc, this.cleoTheme());
  }
  setTheme(t) {
    try { window.localStorage.setItem('cleo-theme', t); } catch (e) {}
    window.__cleoTheme = t;
    (window.__cleoThemeDocs || []).forEach((d) => this.applyTheme(d, t));
    this.setState({ pmTheme: t });
  }
  pmVals() {
    const st = this.state, en = st.lang === 'en', T = (f, e) => (en ? e : f);
    const th = this.cleoTheme();
    const profile = st.pmOpen && window.CleoProfil && window.CleoProfil.get();
    if (!this.__pm) this.__pm = {
      pmToggle: () => this.setState({ pmOpen: !this.state.pmOpen, pmView: 'menu', pmNote: '' }),
      pmClose: () => this.setState({ pmOpen: false, pmNote: '' }),
      pmBack: () => this.setState({ pmView: 'menu', pmNote: '' }),
      pmEdit: () => {
        this.setState({ pmOpen: false });
        requestAnimationFrame(() => window.CleoConfig.open());
      },
      pmLogin: () => this.setState({ pmNote: 'login' }),
      pmDash: () => this.setState({ pmNote: 'dash' }),
      pmHelp: () => this.setState({ pmView: 'help', pmNote: '' }),
      pmReview: () => this.setState({ pmView: 'review', pmNote: '' }),
      pmPartner: () => this.setState({ pmView: 'partner', pmNote: '' }),
      thD: () => this.setTheme('dark'), thL: () => this.setTheme('light'), thC: () => this.setTheme('contrast'),
      themeRef: (el) => { if (el) this.themeDoc(el.ownerDocument); }
    };
    const v = st.pmView || 'menu', note = st.pmNote || '', rating = st.pmStars || 0;
    const pmStarList = [1, 2, 3, 4, 5].map((n) => ({
      pick: this.__pm['s' + n] || (this.__pm['s' + n] = () => this.setState({ pmStars: n })),
      fill: n <= rating ? '#FFC858' : 'none', lab: T(n + ' sur 5', n + ' out of 5'), pressed: n === rating ? 'true' : 'false'
    }));
    const mail = 'marco.vergon-kowalska8@etu.univ-lorraine.fr';
    const subjR = T('Avis sur Cléo', 'Feedback on Cléo') + (rating ? ' (' + rating + '/5)' : '');
    const bodyR = T('Ma note : ' + (rating || '?') + '/5\n\nCe que j’aime :\n\nCe qui manque :\n', 'My rating: ' + (rating || '?') + '/5\n\nWhat I like:\n\nWhat is missing:\n');
    const subjP = T('Demande de partenariat Cléo', 'Cléo partnership request');
    const bodyP = T('Entreprise :\nSecteur (logement, énergie, assurance, banque…) :\nContact :\nVotre proposition :\n', 'Company:\nSector (housing, energy, insurance, bank…):\nContact:\nYour proposal:\n');
    const chip = (on) => ({ bg: on ? '#FFC858' : 'transparent', fg: on ? '#04201F' : '#FCF5ED', bd: on ? '#FFC858' : '#1C4A46', pr: on ? 'true' : 'false' });
    return Object.assign({}, this.__pm, {
      pmName: profile ? profile.toi?.prenom || T('Ton profil', 'Your profile') : 'Cléo',
      pmLabel: !profile ? T('Ton guide pour emménager', 'Your moving guide') : profile.exemple ? T('Profil de démonstration', 'Demo profile') : T('Profil local', 'Local profile'),
      pmEditLabel: profile ? T('Modifier mon profil', 'Edit my profile') : T('Configurer mon profil', 'Set up my profile'),
      pmOpen: !!st.pmOpen, pmExp: st.pmOpen ? 'true' : 'false', pmAvatar: window.__cleoMascot,
      pmRing: st.pmOpen ? '0 0 0 3px rgba(255,200,88,0.55)' : 'none',
      pmMenu: v === 'menu', pmHelpV: v === 'help', pmReviewV: v === 'review', pmPartnerV: v === 'partner',
      pmNoteOn: !!note,
      pmNoteText: note === 'dash' ? T('Le tableau de bord sera disponible dans la version finale de Cléo !', 'The dashboard will be available in the final version of Cléo!')
        : T('Il sera possible de se connecter dans la version finale de Cléo !', 'Logging in will be possible in the final version of Cléo!'),
      pmStarList,
      contactHref: 'mailto:' + mail,
      storageLink: T('Stockage local', 'Browser storage'),
      storageNote: T('Le profil et le thème sont enregistrés dans ton navigateur. Le profil test disparaît quand tu quittes le test ou recharges la page.',
        'Your profile and theme are saved in your browser. The demo profile disappears when you exit the demo or reload.'),
      pmReviewHref: 'mailto:' + mail + '?subject=' + encodeURIComponent(subjR) + '&body=' + encodeURIComponent(bodyR),
      pmPartnerHref: 'mailto:' + mail + '?subject=' + encodeURIComponent(subjP) + '&body=' + encodeURIComponent(bodyP),
      pmThD: chip(th === 'dark'), pmThL: chip(th === 'light'), pmThC: chip(th === 'contrast')
    });
  }
}
