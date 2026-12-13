
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { on: false, shown: 0, done: { visale: true, bail: true, assurance: true, elec: true, edl: true, apl: false, box: false, adresse: false } };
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
    if (!this.__thL) {
      this.__thL = (e) => { if (e && e.key === 'cleo-theme') { const t = e.newValue || 'dark'; window.__cleoTheme = t; (window.__cleoThemeDocs || []).forEach((d) => this.applyTheme(d, t)); this.setState({ pmTheme: t }); } };
      window.addEventListener('storage', this.__thL);
      try { if (doc.defaultView && doc.defaultView !== window) doc.defaultView.addEventListener('storage', this.__thL); } catch (e) {}
    }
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
    if (!this.__pm) this.__pm = {
      pmToggle: () => this.setState({ pmOpen: !this.state.pmOpen, pmView: 'menu', pmNote: '' }),
      pmClose: () => this.setState({ pmOpen: false, pmNote: '' }),
      pmBack: () => this.setState({ pmView: 'menu', pmNote: '' }),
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
      pmOpen: !!st.pmOpen, pmExp: st.pmOpen ? 'true' : 'false', pmAvatar: 'assets/img/eb742a3be4e6.webp',
      pmRing: st.pmOpen ? '0 0 0 3px rgba(255,200,88,0.55)' : 'none',
      pmMenu: v === 'menu', pmHelpV: v === 'help', pmReviewV: v === 'review', pmPartnerV: v === 'partner',
      pmNoteOn: !!note,
      pmNoteText: note === 'dash' ? T('Le tableau de bord sera disponible dans la version finale de Cléo !', 'The dashboard will be available in the final version of Cléo!')
        : T('Il sera possible de se connecter dans la version finale de Cléo !', 'Logging in will be possible in the final version of Cléo!'),
      pmStarList,
      pmReviewHref: 'mailto:' + mail + '?subject=' + encodeURIComponent(subjR) + '&body=' + encodeURIComponent(bodyR),
      pmPartnerHref: 'mailto:' + mail + '?subject=' + encodeURIComponent(subjP) + '&body=' + encodeURIComponent(bodyP),
      pmThD: chip(th === 'dark'), pmThL: chip(th === 'light'), pmThC: chip(th === 'contrast')
    });
  }
  componentDidMount() {
    this.__onLang = (e) => { if (e && e.key && e.key !== 'cleo-lang') return; let l = null; try { l = window.sessionStorage.getItem('cleo-lang'); } catch (x) {} if (l && l !== this.state.lang) this.setState({ lang: l, askLang: false }); };
    window.addEventListener('storage', this.__onLang);
    this.t0 = setTimeout(() => this.setState({ on: true }), 150);
    // la barre ASCII se remplit à l'arrivée sur la page
    this.timer = setTimeout(() => {
      this.tick = setInterval(() => {
        if (this.state.shown < 24) { this.setState({ shown: this.state.shown + 1 }); return; }
        // une fois remplie, un reflet parcourt la barre et le curseur clignote
        this.setState({ phase: (this.state.phase || 0) + 1 });
      }, 55);
    }, 1100);
  }
  componentWillUnmount() { window.removeEventListener('storage', this.__onLang); clearTimeout(this.t0); clearTimeout(this.timer); clearInterval(this.tick); }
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
      cleoAscii: this.__ca || (this.__ca = (el) => { if (!el) return; (window.__cleoAscii = window.__cleoAscii || (function () {
  // Logo Cléo en ASCII haute résolution : une scène (ciel, étoiles, silhouette de Nancy, maison et clé dorée)
  // dessinée en vectoriel puis convertie en caractères colorés, avec un flou de profondeur en haut de l'image.
  var C = {
    bg0: [2, 22, 21], bg1: [10, 46, 44], glow: [42, 157, 143], star: [252, 245, 237], sky2: [24, 84, 78],
    wall: [42, 157, 143], wallL: [92, 196, 181], wallD: [30, 111, 102], roof: [255, 130, 67], roofL: [255, 165, 110],
    roofD: [181, 80, 31], gold: [255, 200, 88], goldL: [255, 227, 161], goldD: [201, 143, 46], door: [11, 43, 41],
    smoke: [169, 197, 195], ground: [15, 57, 54], orange: [255, 130, 67], dark: [18, 63, 59], darkL: [30, 111, 102]
  };
  var rgb = function (c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a == null ? 1 : a) + ')'; };
  var RAMP = ' .:-=+*#%@';
  var GLYPH = '01/\\|-=+*#%@';
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function scene(g, w, h, t, kind, state) {
    var grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, rgb(C.bg0)); grd.addColorStop(0.7, rgb(C.bg1)); grd.addColorStop(1, rgb(C.bg0));
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    var hx = h * 0.44, hy = h * 0.5;
    var rg = g.createRadialGradient(hx, hy, 0, hx, hy, h * 0.9);
    rg.addColorStop(0, rgb(C.glow, 0.32)); rg.addColorStop(1, rgb(C.glow, 0));
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
    // étoiles
    var n = Math.round(w / h * 14);
    for (var i = 0; i < n; i++) {
      var sx = rnd(i) * w, sy = rnd(i + 50) * h * 0.55, tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + rnd(i + 9)) + i));
      g.fillStyle = rgb(i % 5 === 0 ? C.gold : C.star, tw * 0.9);
      g.beginPath(); g.arc(sx, sy, h * 0.012 * (0.6 + rnd(i + 3)), 0, 7); g.fill();
    }
    // silhouette lointaine : flèches de Saint-Epvre et toits de la Ville Vieille
    g.fillStyle = rgb(C.sky2);
    var base = h * 0.86;
    g.beginPath(); g.moveTo(0, base);
    var x = h * 0.9;
    while (x < w + h) {
      var r = rnd(Math.floor(x));
      if (r > 0.82) { g.lineTo(x, base - h * 0.2); g.lineTo(x + h * 0.04, base - h * 0.42); g.lineTo(x + h * 0.08, base - h * 0.2); x += h * 0.08; }
      else { var hh = h * (0.1 + r * 0.14); g.lineTo(x, base - hh); g.lineTo(x + h * 0.1, base - hh - h * 0.05); g.lineTo(x + h * 0.2, base - hh); x += h * 0.2; }
    }
    g.lineTo(w, base); g.closePath(); g.fill();
    g.fillStyle = rgb(C.ground); g.fillRect(0, base, w, h - base);
    // fumée
    for (var k = 0; k < 5; k++) {
      var p = ((t * 0.28 + k / 5) % 1);
      g.fillStyle = rgb(C.smoke, 0.55 * (1 - p));
      g.beginPath(); g.arc(h * 0.6 + p * h * 0.16 + Math.sin(p * 6 + k) * h * 0.03, h * 0.16 - p * h * 0.3, h * (0.03 + p * 0.06), 0, 7); g.fill();
    }
    // cheminée
    g.fillStyle = rgb(C.wallD); g.fillRect(h * 0.55, h * 0.13, h * 0.09, h * 0.26);
    g.fillStyle = rgb(C.wallL); g.fillRect(h * 0.535, h * 0.11, h * 0.12, h * 0.035);
    // murs
    var wg = g.createLinearGradient(h * 0.14, 0, h * 0.74, 0);
    wg.addColorStop(0, rgb(C.wallL)); wg.addColorStop(0.25, rgb(C.wall)); wg.addColorStop(1, rgb(C.wallD));
    g.fillStyle = wg; g.fillRect(h * 0.14, h * 0.45, h * 0.6, h * 0.41);
    // toit
    var tg = g.createLinearGradient(h * 0.06, 0, h * 0.82, 0);
    tg.addColorStop(0, rgb(C.roofL)); tg.addColorStop(0.45, rgb(C.roof)); tg.addColorStop(1, rgb(C.roofD));
    g.fillStyle = tg; g.beginPath(); g.moveTo(h * 0.04, h * 0.48); g.lineTo(h * 0.44, h * 0.1); g.lineTo(h * 0.84, h * 0.48); g.closePath(); g.fill();
    g.strokeStyle = rgb(C.roofD, 0.8); g.lineWidth = h * 0.012;
    for (var ry = 0.2; ry < 0.48; ry += 0.07) { var half = (ry - 0.1) / 0.38 * 0.4; g.beginPath(); g.moveTo(h * (0.44 - half), h * ry); g.lineTo(h * (0.44 + half), h * ry); g.stroke(); }
    g.fillStyle = rgb(C.roofD); g.fillRect(h * 0.04, h * 0.47, h * 0.8, h * 0.03);
    // fenêtre allumée
    var pulse = 0.75 + 0.25 * Math.sin(t * 1.9);
    var wgl = g.createRadialGradient(h * 0.31, h * 0.63, 0, h * 0.31, h * 0.63, h * 0.26);
    wgl.addColorStop(0, rgb(C.gold, 0.45 * pulse)); wgl.addColorStop(1, rgb(C.gold, 0));
    g.fillStyle = wgl; g.fillRect(0, h * 0.35, h * 0.7, h * 0.55);
    var pg = g.createLinearGradient(h * 0.22, h * 0.55, h * 0.4, h * 0.71); pg.addColorStop(0, rgb(C.goldL)); pg.addColorStop(0.5, rgb(C.gold)); pg.addColorStop(1, rgb(C.orange, 0.9));
    g.globalAlpha = 0.8 + 0.2 * pulse; g.fillStyle = pg; g.fillRect(h * 0.22, h * 0.55, h * 0.18, h * 0.16); g.globalAlpha = 1;
    g.fillStyle = rgb(C.wallD); g.fillRect(h * 0.302, h * 0.55, h * 0.016, h * 0.16); g.fillRect(h * 0.22, h * 0.622, h * 0.18, h * 0.016);
    // porte
    g.fillStyle = rgb(C.door); g.beginPath(); g.moveTo(h * 0.5, h * 0.86); g.lineTo(h * 0.5, h * 0.66);
    g.arc(h * 0.57, h * 0.66, h * 0.07, Math.PI, 0); g.lineTo(h * 0.64, h * 0.86); g.closePath(); g.fill();
    g.fillStyle = rgb(C.gold); g.beginPath(); g.arc(h * 0.615, h * 0.77, h * 0.014, 0, 7); g.fill();
    // clé dorée : anneau, tige, dents
    var ky = h * 0.66, kr = h * 0.115, kx = h * 0.88, end = kind === 'key' ? w - h * 0.08 : w - h * 0.12;
    var path = new Path2D();
    path.arc(kx, ky, kr, 0, Math.PI * 2); path.arc(kx, ky, kr * 0.42, 0, Math.PI * 2, true);
    path.rect(kx + kr * 0.85, ky - h * 0.045, end - kx - kr * 0.85, h * 0.09);
    path.moveTo(end, ky - h * 0.045); path.lineTo(end + h * 0.045, ky); path.lineTo(end, ky + h * 0.045);
    var teeth = [];
    if (kind === 'key') {
      var t0 = kx + kr + h * 0.35, step = (end - h * 0.25 - t0) / 7;
      for (var j = 0; j < 8; j++) teeth.push([t0 + j * step, h * (0.13 + (j % 3) * 0.035)]);
    } else {
      teeth = [[end - h * 0.62, h * 0.12], [end - h * 0.44, h * 0.17], [end - h * 0.26, h * 0.1]];
    }
    var tw = h * 0.075;
    var kg = g.createLinearGradient(0, ky - h * 0.12, 0, ky + h * 0.2);
    kg.addColorStop(0, rgb(C.goldL)); kg.addColorStop(0.45, rgb(C.gold)); kg.addColorStop(1, rgb(C.goldD));
    g.fillStyle = kg; g.fill(path, 'evenodd');
    for (var q = 0; q < teeth.length; q++) {
      var tx = teeth[q][0], th = teeth[q][1], col = null;
      if (kind === 'key') {
        var done = state.done;
        if (q < done) col = kg;
        else if (q === done) col = rgb(C.orange, 0.55 + 0.45 * Math.abs(Math.sin(t * 3)));
        else col = null;
      } else col = kg;
      if (col) { g.fillStyle = col; g.fillRect(tx, ky + h * 0.04, tw, th); }
      else { g.strokeStyle = rgb(C.darkL); g.lineWidth = h * 0.018; g.strokeRect(tx + h * 0.01, ky + h * 0.05, tw - h * 0.02, th - h * 0.01); }
    }
    // reflet qui parcourt la clé
    g.save(); g.clip(path, 'evenodd');
    var gx = kx - kr + ((t * 0.22) % 1.4) * (end - kx + kr * 2);
    var sg = g.createLinearGradient(gx - h * 0.12, 0, gx + h * 0.12, 0);
    sg.addColorStop(0, rgb(C.star, 0)); sg.addColorStop(0.5, rgb(C.star, 0.75)); sg.addColorStop(1, rgb(C.star, 0));
    g.fillStyle = sg; g.fillRect(gx - h * 0.12, 0, h * 0.24, h);
    g.restore();
  }

  function setup(el) {
    if (!el || el.__ascii) return; el.__ascii = true;
    var win = (el.ownerDocument && el.ownerDocument.defaultView) || window, doc = el.ownerDocument || document;
    var raf = function (f) { return win.requestAnimationFrame(f); };
    var kind = el.getAttribute('data-kind') || 'logo';
    var cellH = parseFloat(el.getAttribute('data-cell') || '4');
    var dpr = parseFloat(el.getAttribute('data-dpr') || '3');
    var reduce = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var src = doc.createElement('canvas'), sg = src.getContext('2d', { willReadFrequently: true });
    var lay = doc.createElement('canvas'), lg = lay.getContext('2d');
    var blur = doc.createElement('canvas'), bg = blur.getContext('2d');
    var ctx = el.getContext('2d');
    var W = 0, H = 0, cols = 0, rows = 0, cw = 0, S = 3, t0 = win.performance.now(), last = 0, lastOn = win.performance.now(), seen = true;
    function size() {
      // la taille du bitmap est fixée dans le modèle (attributs width/height) : on ne la modifie jamais
      var w = Math.round(el.width / dpr), h = Math.round(el.height / dpr);
      if (w === W && h === H) return; W = w; H = h;
      lay.width = blur.width = el.width; lay.height = blur.height = el.height;
      cw = cellH * 0.62; cols = Math.ceil(w / cw); rows = Math.ceil(h / cellH);
      src.width = cols * S; src.height = rows * S;
    }
    function frame(now) {
      if (!el.isConnected) { if (now - lastOn < 8000) raf(frame); return; }
      lastOn = now; raf(frame);
      if (!seen || now - last < 42) return; last = now;
      size();
      var t = (now - t0) / 1000, intro = Math.min(1, t / 1.4);
      var state = { done: 0 };
      if (kind === 'key') { var m = /(\d+)/.exec(el.getAttribute('aria-label') || ''); state.done = m ? +m[1] : 0; }
      sg.setTransform(1, 0, 0, 1, 0, 0);
      sg.setTransform(src.width / W, 0, 0, src.height / H, 0, 0);
      scene(sg, W, H, t, kind, state);
      var d = sg.getImageData(0, 0, src.width, src.height).data;
      var L = new Float32Array(cols * rows), R = new Uint8Array(cols * rows * 3);
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
        var r = 0, g = 0, b = 0;
        for (var yy = 0; yy < S; yy++) for (var xx = 0; xx < S; xx++) { var o = ((y * S + yy) * src.width + x * S + xx) * 4; r += d[o]; g += d[o + 1]; b += d[o + 2]; }
        var c = S * S, idx = y * cols + x; r /= c; g /= c; b /= c;
        R[idx * 3] = r; R[idx * 3 + 1] = g; R[idx * 3 + 2] = b; L[idx] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      }
      lg.setTransform(dpr, 0, 0, dpr, 0, 0);
      lg.fillStyle = '#021615'; lg.fillRect(0, 0, W, H);
      lg.save(); lg.globalAlpha = 0.5 * Math.min(1, intro * 1.5); lg.filter = 'blur(' + (cellH * dpr * 0.18).toFixed(1) + 'px)';
      lg.drawImage(src, 0, 0, W, H); lg.restore();
      lg.font = '700 ' + (cellH * 1.02).toFixed(2) + 'px "JetBrains Mono", ui-monospace, monospace'; lg.textBaseline = 'top';
      for (var y2 = 0; y2 < rows; y2++) for (var x2 = 0; x2 < cols; x2++) {
        var i2 = y2 * cols + x2, l = L[i2];
        var gx = 0, gy = 0;
        if (x2 > 0 && x2 < cols - 1 && y2 > 0 && y2 < rows - 1) {
          gx = (L[i2 - cols + 1] + 2 * L[i2 + 1] + L[i2 + cols + 1]) - (L[i2 - cols - 1] + 2 * L[i2 - 1] + L[i2 + cols - 1]);
          gy = (L[i2 + cols - 1] + 2 * L[i2 + cols] + L[i2 + cols + 1]) - (L[i2 - cols - 1] + 2 * L[i2 - cols] + L[i2 - cols + 1]);
        }
        var mag = Math.sqrt(gx * gx + gy * gy), ch;
        var reveal = intro >= 1 || reduce ? 1 : (intro * 1.6 - (x2 / cols) * 0.6 - (y2 / rows) * 0.3);
        if (reveal <= 0) continue;
        if (reveal < 0.35) ch = GLYPH[(Math.floor(t * 30) + i2) % GLYPH.length];
        else if (mag > 0.5 && l > 0.22) {
          var a = Math.atan2(gy, gx) * 180 / Math.PI; a = (a + 180) % 180;
          ch = a < 22.5 || a >= 157.5 ? '|' : a < 67.5 ? '\\' : a < 112.5 ? '=' : '/';
        } else {
          var k = Math.min(RAMP.length - 1, Math.floor(Math.pow(l, 0.8) * RAMP.length * 1.15));
          ch = RAMP[Math.max(1, k)];
          if (!reduce && rnd(i2 + Math.floor(t * 2.5)) > 0.985) ch = GLYPH[(i2 + Math.floor(t * 9)) % GLYPH.length];
        }
        var boost = l < 0.2 ? 1.7 : 1.3;
        lg.fillStyle = 'rgb(' + Math.min(255, R[i2 * 3] * boost) + ',' + Math.min(255, R[i2 * 3 + 1] * boost) + ',' + Math.min(255, R[i2 * 3 + 2] * boost) + ')';
        lg.fillText(ch, x2 * cw, y2 * cellH);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.drawImage(lay, 0, 0);
      // flou de profondeur sur le haut de l'image (ciel), comme une mise au point sur la maison et la clé
      bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, blur.width, blur.height);
      bg.filter = 'blur(' + (cellH * dpr * 0.45).toFixed(1) + 'px)'; bg.drawImage(lay, 0, 0); bg.filter = 'none';
      bg.globalCompositeOperation = 'destination-in';
      var mg = bg.createLinearGradient(0, 0, 0, blur.height);
      mg.addColorStop(0, 'rgba(0,0,0,0.95)'); mg.addColorStop(0.3, 'rgba(0,0,0,0.5)'); mg.addColorStop(0.5, 'rgba(0,0,0,0)'); mg.addColorStop(1, 'rgba(0,0,0,0)');
      bg.fillStyle = mg; bg.fillRect(0, 0, blur.width, blur.height); bg.globalCompositeOperation = 'source-over';
      ctx.drawImage(blur, 0, 0);
      if (reduce && intro >= 1) seen = false;
    }
    if (win.IntersectionObserver) new win.IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting || reduce; }).observe(el);
    raf(frame);
  }
  return setup;
})())(el); }),
      toTop: this.__tt || (this.__tt = (el) => { if (!el || el.__w) return; el.__w = 1; const root = el.parentNode; const box = () => root.querySelector('.scroll'); const y = () => { const b = box(); return b ? b.scrollTop : (window.scrollY || document.documentElement.scrollTop || 0); }; const upd = () => { const on = y() > (box() ? 260 : 480); el.style.opacity = on ? '1' : '0'; el.style.transform = on ? 'none' : 'translateY(16px)'; el.style.pointerEvents = on ? 'auto' : 'none'; }; window.addEventListener('scroll', upd, { passive: true }); root.addEventListener('scroll', upd, true); el.addEventListener('click', () => { const b = box(); (b || window).scrollTo({ top: 0, behavior: 'smooth' }); }); upd(); }),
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
      if (!el || el.__io || typeof IntersectionObserver === 'undefined') { if (el && !el.__io && typeof IntersectionObserver === 'undefined') this.setState({ comOn: true }); return; }
      el.__io = true;
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); this.setState({ comOn: true }); } }, { threshold: 0.35 });
      io.observe(el);
    };
    return Object.assign(k, { comRows, comOpen: !!this.state.comOpen, comClosed: !this.state.comOpen, toggleCom: this.__toggleCom || (this.__toggleCom = () => { const op = !this.state.comOpen; this.setState({ comOpen: op, comAnim: false }); if (op) setTimeout(() => this.setState({ comAnim: true, comOn: true }), 90); }), comSum, setRecap, bgField: this.bgField, skyRows: this.skyRows, phases, done: count, asciiBar: (() => {
      const fill = Math.min(this.state.shown, count * 3);
      const filling = this.state.shown < count * 3;
      const cells = [];
      for (let i = 0; i < 24; i++) cells.push(i < fill ? '█' : '░');
      if (filling && fill < 24) cells[fill] = '▓';
      if (!filling) {
        const pos = Math.floor((this.state.phase || 0) / 2) % (fill + 10);
        if (pos < fill) cells[pos] = '▓';
        if (pos - 1 >= 0 && pos - 1 < fill) cells[pos - 1] = '▒';
        if (fill < 24 && Math.floor((this.state.phase || 0) / 9) % 2 === 0) cells[fill] = '▒';
      }
      const cursor = Math.floor((this.state.phase || 0) / 9) % 2 ? ' ' : '▌';
      return '[' + cells.join('') + '] ' + Math.round(fill / 24 * 100) + ' % ' + cursor;
    })(), keyText: left ? 'Ta clé se forme : ' + count + ' sur 8, encore ' + left : 'Ta clé est prête : bienvenue chez toi, Inès' });
  }
}
