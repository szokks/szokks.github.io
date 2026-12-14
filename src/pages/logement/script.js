// Les montants et les libellés proviennent du même calcul dans les deux comparateurs.
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { lang: window.__cleoLang || 'fr', slides: {} };
  }
  renderVals() {
    const base = this.comparator();
    return {
      ...base,
      ...this.housing(base)
    };
  }
  housing({P,p,s,en,T,money,refresh}) {
    const l = p.logement, listings = P.listings(p);
    const types = {egal:T('Tous types','All types'), studio:'Studio',t1:T('T1 ou T2','One- or two-room flat'),coloc:T('Colocation','Shared flat'),residence:T('Résidence étudiante','Student residence')};
    const furniture = {oui:T('Meublé','Furnished'),non:T('Non meublé','Unfurnished'),egal:T('Avec ou sans meubles','Furnished or unfurnished')};
    const mode = {pied:T('à pied','on foot'),velo:T('à vélo','by bike'),transports:T('en transports','by public transport'),voiture:T('en voiture','by car')}[l.mode];
    const n = listings.length;
    return {
      title: T(n+' logement'+(n===1?'':'s')+' à Nancy',n+' '+(n===1?'home':'homes')+' in Nancy'),
      filters: [types[l.type],furniture[l.meuble],T('Jusqu’à ','Up to ')+P.euro(Math.min(l.loyer,l.budget),en)].join(' · '),
      route: l.minutes ? l.destination+' · '+l.minutes+' min '+mode+T(' · Estimation à vol d’oiseau, hors trafic.',' · Estimated from straight-line distances, excluding traffic.') : '',
      edit: () => window.CleoConfig.open(1), empty:!n,
      chosen:s.home && (en?s.home.titleEn:s.home.title),
      homes:listings.map(h => {
        const picked = h.id === p.home, ratio = Math.round(100*h.rent/l.budget);
        const title = en?h.titleEn:h.title;
        const slide = this.state.slides[h.id] || 0, count = h.photos.length+1;
        const go = d => this.setState({slides:{...this.state.slides,[h.id]:(slide+d+count)%count}});
        return { title, where:en?h.whereEn:h.where, url:h.url,
          type:furniture[h.meuble.toLowerCase()] || T('Mobilier non précisé','Furnishing not specified'),
          image:window.__cleoBase+(slide?h.photos[slide-1]:h.img), pixel:slide?'photo':'px',
          alt:(slide?'Photo '+slide:'Illustration')+' · '+title,
          counter:(slide?'Photo':'Pixel art')+' · '+(slide+1)+'/'+count,prev:()=>go(-1), next:()=>go(1),
          trip:h.minutes ? '≈ '+h.minutes+' min '+mode : '',
          rent:P.euro(h.rent,en)+T('/mois','/month'),ratio,pct:ratio+T(' % du budget mensuel','% of your monthly budget'),
          advice:T('Solde estimé après loyer et contrats','Estimated balance after rent and bills')+' · '+money(s.available-h.rent*100),
          pressed:String(picked),btn:picked?T('✓ Retirer de mon budget','✓ Remove from budget'):T('Choisir ce logement','Choose this home'),
          pick:()=>refresh(profile=>{profile.home=picked?null:h.id;})
        };
      })
    };
  }
}
