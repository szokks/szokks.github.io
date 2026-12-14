// Les montants et les libellés proviennent du même calcul dans les deux comparateurs.
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.wide = new Set();
    this.state = { lang: window.__cleoLang || 'fr', slides: {}, missing: {}, limit: 9 };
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
    const types = {egal:T('Tous types','All types'), studio:'Studio',t1:T('T1 ou T2','One- or two-room flat'),t3:T('T3 et plus','Three rooms or more'),coloc:T('Colocation','Shared flat'),residence:T('Résidence étudiante','Student residence')};
    const furniture = {oui:T('Meublé','Furnished'),non:T('Non meublé','Unfurnished'),egal:T('Avec ou sans meubles','Furnished or unfurnished')};
    const mode = {pied:T('à pied','on foot'),velo:T('à vélo','by bike'),transports:T('en transports','by public transport'),voiture:T('en voiture','by car')}[l.mode];
    const n = listings.length;
    return {
      title: T(n+' logement'+(n===1?'':'s')+' à Nancy',n+' '+(n===1?'home':'homes')+' in Nancy'),
      filters: [types[l.type],furniture[l.meuble],T('Jusqu’à ','Up to ')+P.euro(Math.min(l.loyer,l.budget),en)].join(' · '),
      route: l.minutes ? l.destination+' · '+l.minutes+' min '+mode+T(' · Estimation à vol d’oiseau, hors trafic.',' · Estimated from straight-line distances, excluding traffic.') : '',
      edit: () => window.CleoConfig.open(1), empty:!n,
      chosen:s.home && (en?s.home.titleEn:s.home.title),
      more:n>this.state.limit,
      loadMore:()=>this.setState({limit:this.state.limit+9}),
      homes:listings.slice(0,this.state.limit).map(h => {
        const picked = h.id === p.home, ratio = Math.round(100*h.rent/l.budget);
        const title = en?h.titleEn:h.title, count=h.photos.length;
        const src = x => x.startsWith('https://') ? x : window.__cleoBase+x;
        const slide = this.state.slides[h.id] || 0;
        const photo = h.photos[slide], failed = photo && this.state.missing[photo];
        const art = !photo || failed;
        const go = d => this.setState({slides:{...this.state.slides,[h.id]:(slide+d+count+1)%(count+1)}});
        const alt = (art?T('Illustration en pixel art','Pixel art illustration'):'Photo '+(slide+1))+' · '+title;
        const error = () => {
          if (photo && !failed) this.setState({missing:{...this.state.missing,[photo]:true}});
        };
        const format = iso => new Date(iso+'T12:00:00').toLocaleDateString(en?'en-GB':'fr-FR',{day:'numeric',month:'short',year:'numeric'});
        const stamp = h.published ? T('Publié le ','Published on ')+format(h.published)
          : T('Relevé Cléo du ','Recorded by Cléo on ')+format(h.catalogued);
        const age = h.sourceAge==='week' ? T('Moins de 7 jours au relevé','Under 7 days old when recorded')
          : h.sourceAge==='recent' ? T('Annoncé comme récent au relevé','Marked as recent when recorded')
          : T('Date de publication non communiquée','Publication date unavailable');
        return { title, stamp, age:h.published?'':age,
          orient:e=>{const img=e.currentTarget; if(!art && img.naturalWidth>img.naturalHeight){this.wide.add(photo);img.classList.add('wide');}},
          where:en?h.whereEn:h.where, url:h.url,source:h.source || 'Place Privée',
          type:(furniture[h.meuble.toLowerCase()] || T('Mobilier non précisé','Furnishing not specified'))+
            (h.student?T(' · Étudiants uniquement',' · Students only'):''),
          image:src(art?h.img:photo), pixel:art?'px':this.wide.has(photo)?'photo wide':'photo', alt,error,
          counter:failed?T('Photo indisponible · Illustration','Photo unavailable · Illustration'):
            art?T('Illustration · Pixel art','Pixel art illustration'):'Photo '+(slide+1)+' / '+count,
          prev:()=>go(-1), next:()=>go(1), zoom:()=>this.zoom(h,title,en),
          trip:h.minutes ? '≈ '+h.minutes+' min '+mode : '',
          rent:P.euro(h.rent,en)+T('/mois','/month'),ratio,pct:ratio+T(' % du budget mensuel','% of your monthly budget'),
          advice:T('Solde estimé après loyer et contrats','Estimated balance after rent and bills')+' · '+money(s.available-h.rent*100),
          pressed:String(picked),btn:picked?T('✓ Retirer de mon budget','✓ Remove from budget'):T('Choisir ce logement','Choose this home'),
          pick:()=>refresh(profile=>{profile.home=picked?null:h.id;})
        };
      })
    };
  }

  zoom(h,title,en) {
    const dialog = document.createElement('dialog');
    dialog.className = 'photo-viewer';
    dialog.setAttribute('aria-label',title);
    dialog.innerHTML = '<div><strong></strong><button type="button">×</button></div>'+
      '<img referrerpolicy="no-referrer" alt=""><div><button type="button">‹</button><span aria-live="polite"></span><button type="button">›</button></div>';
    const [close,prev,next] = dialog.querySelectorAll('button');
    const image = dialog.querySelector('img'), label = dialog.querySelector('span');
    const labels = en ? ['Close','Previous image','Next image'] : ['Fermer','Image précédente','Image suivante'];
    [close,prev,next].forEach((b,i)=>b.setAttribute('aria-label',labels[i]));
    dialog.querySelector('strong').textContent=title;
    const n=h.photos.length, base=window.__cleoBase;
    let pos=this.state.slides[h.id] || 0;
    const display = delta => {
      pos=(pos+delta+n+1)%(n+1);
      const src=h.photos[pos] || h.img;
      image.className=pos===n?'px':'photo';
      image.alt=title;
      label.textContent=pos===n?'Pixel art':'Photo '+(pos+1)+' / '+n;
      image.onerror=()=>{
        image.onerror=null; image.className='px'; image.src=base+h.img;
        label.textContent=en?'Photo unavailable · Illustration':'Photo indisponible · Illustration';
      };
      image.src=src.startsWith('https://') ? src : base+src;
    };
    close.onclick=()=>dialog.close(); prev.onclick=()=>display(-1); next.onclick=()=>display(1);
    dialog.onkeydown=e=>{ if (e.key==='ArrowLeft') display(-1); if (e.key==='ArrowRight') display(1); };
    let touch;
    image.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0].clientX:null;};
    image.ontouchend=e=>{
      if(touch==null) return;
      const delta=e.changedTouches[0].clientX-touch;
      if(Math.abs(delta)>55) display(delta<0?1:-1);
    };
    dialog.onclose=()=>{
      dialog.remove();
      this.setState({slides:{...this.state.slides,[h.id]:pos}});
    };
    document.body.appendChild(dialog);this.viewer=dialog;display(0);dialog.showModal();
  }
  componentWillUnmount() { if (this.viewer) this.viewer.remove(); }
}
