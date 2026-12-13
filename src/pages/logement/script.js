
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { slides: {}, picked: 'b', requested: false, confirm: false, on: false, filled: false };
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
    for (let r = 0; r < 70; r++) {
      let t = '';
      for (let c = 0; c < 190; c++) { const h = hash(r * 7 + 11, c * 13 + 1); t += h < 0.045 ? G[Math.floor(hash(c, r + 11) * G.length)] : ' '; }
      const h2 = hash(r + 11, 99);
      half.push({ t, c: h2 < 0.15 ? '#FF8243' : (h2 < 0.45 ? '#2A9D8F' : '#1E7F74'), a: 'drift ' + (6 + h2 * 8).toFixed(1) + 's ease-in-out ' + (-h2 * 9).toFixed(1) + 's infinite alternate' });
    }
    this.bgField = half.concat(half);
    this.skyRows = [];
    for (let r = 0; r < 12; r++) {
      let t = '';
      for (let c = 0; c < 190; c++) { const h = hash(r * 11 + 41, c * 17 + 2); t += h < 0.05 ? G[Math.floor(hash(c, r + 41) * G.length)] : ' '; }
      const h2 = hash(r + 70 + 41, 7);
      this.skyRows.push({ t, c: h2 < 0.15 ? '#FF8243' : (h2 < 0.5 ? '#2A9D8F' : '#1E7F74'), a: 'flick ' + (2.2 + h2 * 3).toFixed(1) + 's steps(2) ' + (-h2 * 4).toFixed(1) + 's infinite, drift ' + (7 + h2 * 6).toFixed(1) + 's ease-in-out ' + (-h2 * 5).toFixed(1) + 's infinite alternate' });
    }
  }
  moveHome(direction) {
    const list = this.scroller;
    if (!list) return;
    const cards = list.querySelectorAll('article');
    if (cards.length < 2) return;
    const stride = cards[1].offsetLeft - cards[0].offsetLeft;
    list.scrollBy({ left: direction * stride, behavior: this.motion() });
  }
  componentDidMount() {
    this.__onLang = (e) => { if (e && e.key && e.key !== 'cleo-lang') return; let l = null; try { l = window.sessionStorage.getItem('cleo-lang'); } catch (x) {} if (l && l !== this.state.lang) this.setState({ lang: l, askLang: false }); };
    window.addEventListener('storage', this.__onLang);
    this.t1 = setTimeout(() => this.setState({ on: true }), 150);
    this.t2 = setTimeout(() => this.setState({ filled: true }), 2000);
  }
  componentWillUnmount() { window.removeEventListener('storage', this.__onLang); clearTimeout(this.t1); clearTimeout(this.t2); }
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
    const data = [
      { id: 'a', anchor: 'c-a', tag: 'LE MOINS CHER', title: 'Studio, 16 m²', where: 'Nancy, rue Gilbert · 1,1 km du campus', rent: 430, trip: '6 min à vélo', dispo: 'Tout de suite', meuble: 'Non', com: 25, url: 'https://www.placeprivee-immobilier.com/fiches/3-32-34_61764937/studio.html', img: 'assets/img/7593e57154f7.webp', alt: 'Immeuble ancien près de la rue Saint-Jean et de la gare en pixel art : studio éclairé sous les toits, horloge de la gare et bus qui passe' },
      { id: 'b', anchor: 'c-b', tag: 'MEILLEUR ÉQUILIBRE', title: 'Studio meublé, 24 m²', where: 'Vandœuvre-lès-Nancy, rue d’Arlon · 3,5 km du campus', rent: 490, trip: '18 min à vélo', dispo: 'Tout de suite', meuble: 'Oui', com: 30, url: 'https://www.placeprivee-immobilier.com/fiches/3-32-34_60026701/studio-meuble-avec-parking.html', img: 'assets/img/2e383256fd18.webp', alt: 'Résidence des années 1980 à Vandœuvre en pixel art, fenêtres qui s\'allument et étudiante qui rentre' },
      { id: 'c', anchor: 'c-c', tag: 'LE PLUS CENTRAL', title: 'F1 de caractère, 42 m²', where: 'Nancy, Grande Rue, Ville Vieille · 0,9 km du campus', rent: 550, trip: '5 min à vélo', dispo: 'Tout de suite', meuble: 'Non précisé', com: 30, url: 'https://www.placeprivee-immobilier.com/fiches/3-32-35_33872486/appartement-de-caractere.html', img: 'assets/img/5ef4145861d3.webp', alt: 'La Ville Vieille, à deux pas de l\'Arc Héré, en pixel art : grilles dorées de Jean Lamour, fontaine et promeneurs' },
      { id: 'd', anchor: 'c-d', tag: 'AVEC MEZZANINE', title: 'F1 bis meublé, 38 m²', where: 'Nancy, rue Charles III · 1,8 km du campus', rent: 580, trip: '9 min à vélo', dispo: 'Tout de suite', meuble: 'Oui', com: 30, url: 'https://www.placeprivee-immobilier.com/fiches/3-32-34_33872200/appartement-meuble.html', img: 'assets/img/957153ce7ad1.webp', alt: 'Immeuble des années 1930 rue Charles III en pixel art : mezzanine éclairée sous les toits, Marché central et passante avec son panier' },
      { id: 'e', anchor: 'c-e', tag: 'AVEC UNE CHAMBRE', title: 'F2 meublé, 35 m²', where: 'Nancy, près de la place des Vosges · 1,9 km du campus', rent: 585, trip: '10 min à vélo', dispo: 'Tout de suite', meuble: 'Oui', com: 30, url: 'https://www.placeprivee-immobilier.com/fiches/3-32-35_35158551/appartement-meuble.html', img: 'assets/img/49588de5db86.webp', alt: 'Immeuble des années 1930 près de la place des Vosges en pixel art : fenêtres de toit éclairées, platanes, abribus et bus qui arrive' }
    ];
    const picked = this.state.picked, on = this.state.on, filled = this.state.filled;
    const roll = (str, on, base) => String(this.fmt(str)).split('').map((ch, i) => {
      const d = /[0-9]/.test(ch);
      return { d, nd: !d, ch, y: on && d ? -parseInt(ch, 10) : 0, delay: ((base || 0) + i * 0.07).toFixed(2) };
    });
    const bar = (v) => '█'.repeat(Math.round(v / 900 * 20));
    const PH = {"a": ["assets/img/dce7a92e43fd.webp", "assets/img/6a8e27f3a68f.webp", "assets/img/ffb105a9f7bc.webp", "assets/img/c25cb94a2128.webp", "assets/img/325b2e19a358.webp", "assets/img/ebccb2dddddf.webp"], "b": ["assets/img/e4fe11832a9a.webp", "assets/img/8dcb79bf8fac.webp", "assets/img/15ec43d278d2.webp", "assets/img/54f2d01eac8b.webp"], "c": ["assets/img/f2a7de27400c.webp", "assets/img/a28f686e50f1.webp", "assets/img/eb1ae478965d.webp", "assets/img/ab666faa0103.webp", "assets/img/a244870ac989.webp", "assets/img/10722fd6e008.webp", "assets/img/9f1979dfa4d9.webp", "assets/img/e2d39ad24ed1.webp"], "d": ["assets/img/f9be33924bfd.webp", "assets/img/9e0713982730.webp", "assets/img/c65e4ece6fb0.webp", "assets/img/9e1824bc0807.webp", "assets/img/58d96d599da0.webp", "assets/img/4f0185c7c02d.webp"], "e": ["assets/img/e45cbd67c259.webp", "assets/img/cdbc69346893.webp", "assets/img/a6a3f624674e.webp", "assets/img/60e4dc2ee0ca.webp", "assets/img/bf728ab0b201.webp", "assets/img/02e791cd0718.webp"]};
    data.forEach((h) => { h.photos = PH[h.id] || []; });
    const homes = data.map((h, i) => {
      const d = 0.15 + i * 0.12;
      const reveal = {
        op: on ? 1 : 0, tf: on ? 'none' : 'translateX(90px) scale(0.94)', blur: on ? 0 : 10, delay: d.toFixed(2),
        clip: on ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)', imgDelay: (d + 0.25).toFixed(2), scanTop: on ? '100%' : '0%', scanOp: on ? 0 : 1, scanFade: (d + 1.25).toFixed(2),
        price: roll(h.rent, on, d + 0.35), shareClip: on ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)', shareDelay: (d + 0.6).toFixed(2)
      };
      const on2 = h.id === picked;
      return Object.assign({}, h, reveal, {
        ...(() => {
          const sl = (this.state.slides || {})[h.id] || 0, nPh = h.photos.length, nAll = nPh + 1, enP = this.state.lang === 'en';
          const go = (k) => this.setState({ slides: Object.assign({}, this.state.slides, { [h.id]: (k + nAll) % nAll }) });
          return {
            isPhoto: sl > 0, isIllu: sl === 0, photo: sl > 0 ? h.photos[sl - 1] : '',
            counter: sl === 0 ? (enP ? 'Illustration · ' : 'Illustration · ') + '1/' + nAll : 'Photo ' + sl + '/' + nPh,
            photoAlt: sl === 0 ? '' : (enP ? 'Listing photo ' + sl + ' of ' + nPh : 'Photo ' + sl + ' sur ' + nPh + ' de l’annonce'),
            prev: () => go(sl - 1), next: () => go(sl + 1), showPhotos: () => go(1)
          };
        })(),
        ai: ({ a: 'Le moins cher : il te reste 398 € par mois, chauffage et eau compris. Mais 16 m² vides sous les toits, au 4e sans ascenseur : il faudra acheter tes meubles.', b: 'Le meilleur compromis pour toi : meublé, chauffage et eau compris, avec ascenseur et parking. Il te reste 338 € par mois, mais compte 18 min à vélo jusqu’au campus.', c: 'Le plus proche du campus et le plus grand, en pleine Ville Vieille. Mais il ne te reste que 278 € par mois, et l’annonce ne dit pas s’il est meublé.', d: 'Meublé, avec une mezzanine qui fait office de chambre. Mais il ne te reste que 248 € par mois, et son DPE classé E annonce un chauffage électrique coûteux.', e: 'Une vraie chambre de 15 m² et un lave-vaisselle. Mais c’est le plus cher : il ne te reste que 243 € par mois, au 5e sans ascenseur.' })[h.id],
        border: on2 ? '2px solid #FFC858' : '1px solid #1C4A46',
        glow: on2 ? '0 0 36px rgba(255,200,88,0.22)' : 'none',
        tagBg: on2 ? '#FFC858' : '#04201F', tagFg: on2 ? '#04201F' : '#FCF5ED',
        priceColor: on2 ? '#FFC858' : '#FCF5ED',
        share: bar(h.rent), pct: Math.round(h.rent / 900 * 100) + ' %',
        btnBg: on2 ? '#FF8243' : 'transparent', btnFg: on2 ? '#04201F' : '#FCF5ED',
        btnBorder: on2 ? '0' : '1px solid #2A9D8F',
        btnLabel: on2 ? (this.state.requested ? 'Visite demandée ✓' : 'Demander une visite') : 'Choisir ce logement',
        pick: () => this.setState(on2 ? { requested: true, confirm: true } : { picked: h.id, requested: false })
      });
    });
    const cur = data.find((h) => h.id === picked);
    const total = cur.rent + 72;
    const pct = (n) => Math.round(n / 900 * 100) + ' %';
    return {
      homes, rent: cur.rent, total, rest: 900 - total, requested: this.state.requested, chosen: cur.title + ', ' + cur.where.split(' · ')[0].replace(/^Nancy, /, ''),
      totalRoll: roll(total, on, 0.3), rentPct: pct(cur.rent), restPct: pct(900 - total),
      rentG: on ? cur.rent : 0, contrG: on ? 72 : 0, restG: on ? 900 - total : 900, d0: filled ? '0' : '0.3', d1: filled ? '0' : '0.8',
      lastOp: on ? 1 : 0, lastTf: on ? 'none' : 'translateX(90px)',
      bgField: this.bgField, skyRows: this.skyRows, confirm: this.state.confirm,
      closeConfirm: () => this.setState({ confirm: false }),
      setScroller: (el) => { this.scroller = el; this.dragify(el); },
      prev: () => this.moveHome(-1),
      next: () => this.moveHome(1)
    };
  }
}
