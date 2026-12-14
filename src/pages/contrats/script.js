// Les montants et les libellés proviennent du même calcul dans les deux comparateurs.
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { open:{}, lang: window.__cleoLang || 'fr' };
  }
  dragOffers(el) {
    if(el.__drag) return;
    el.__drag=true;
    let start;
    el.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='mouse' || e.button!==0 || e.target.closest('.action,.opinion')) return;
      start={x:e.clientX,left:el.scrollLeft,id:e.pointerId};
    });
    el.addEventListener('pointermove',e=>{
      if(!start || e.pointerId!==start.id || !(e.buttons&1)) return;
      const dx=e.clientX-start.x;
      if(!start.dragging && Math.abs(dx)<6) return;
      if(!start.dragging) {
        start.dragging=true;
        el.setPointerCapture(start.id);
        el.classList.add('is-dragging');
      }
      el.scrollLeft=start.left-dx;
    });
    const stop=()=>{start=null;el.classList.remove('is-dragging');};
    for(const event of ['pointerup','pointercancel','lostpointercapture']) el.addEventListener(event,stop);
  }
  // Une consultation seule ne modifie pas le budget.
  inspect(key,id) {
    const open=this.state.open;
    this.reveal=open[key]===id ? null : id;
    this.setState({open:{...open,[key]:open[key]===id ? null : id}});
  }
  componentWillUnmount() {
    cancelAnimationFrame(this.frame);
  }
  present(el,id,advice) {
    const typing=this.pending===id;
    if(!typing && this.reveal!==id) return;
    this.reveal=this.pending=null;
    const panel=el.closest('.opinion');
    const rail=el.closest('.offers');
    const card=el.closest('article');
    const rect=card.getBoundingClientRect(), view=rail.getBoundingClientRect();
    if(rect.left<view.left-1 || rect.right>view.right+1)
      rail.scrollBy({left:rect.left-view.left,behavior:this.motion()});
    const maxY=innerHeight-(document.querySelector('#proto-nav')?.offsetHeight||0)-14;
    const diff=panel.getBoundingClientRect().bottom-maxY;
    if(diff>0) window.scrollBy({top:diff,behavior:this.motion()});
    if(!typing || this.motion()==='instant') return;
    // Le lecteur d'écran dispose du texte complet dès la sélection.
    cancelAnimationFrame(this.frame);
    const start=performance.now(), duration=Math.min(3600,advice.length*15);
    const draw=now=>{
      if(!el.isConnected || panel.dataset.for!==id || panel.hidden ||
          panel.querySelector('.speech').textContent!==advice) return;
      const n=Math.floor(advice.length*Math.min(1,Math.max(0,(now-start-180)/duration)));
      el.textContent=advice.slice(0,n);
      el.classList.toggle('typing',n<advice.length);
      if(n<advice.length) this.frame=requestAnimationFrame(draw);
    };
    draw(start);
  }
  renderVals() {
    const base = this.comparator();
    const {P,s,en,T,refresh} = base;
    const setAll = via => refresh(profile=>{
      for(const g of s.groups) if(!g.skip) profile.withC[g.key]=via;
    });
    const parts = [{cost:s.home?s.home.rent*100:0,color:'#5CC4B5'},...s.groups,{cost:Math.max(0,s.rest),color:'#FFC858'}];
    const amount = parts.reduce((sum,x)=>sum+(x.cost || 0),0);
    return {
      ...base, allOn:()=>setAll(true),allOff:()=>setAll(false),
      segments:parts.map(x=>({color:x.color,w:100*(x.cost||0)/(amount||1)+'%'})),
      edit:()=>window.CleoConfig.open(3),
      note:[s.home?'':T('Aucun loyer déduit.','Rent has not been deducted.'),s.partial?T('Tarifs inconnus exclus.','Unknown prices excluded.'):'',
        T('Les suggestions sont comptées jusqu’à ce que tu choisisses une offre.','Suggested plans are included until you make a selection.')].join(' '),
      groups:s.groups.map(g=>{
        const k = g.key, line = o => o.name+' · '+P.rate(o,en);
        let rail;
        const move = d => {
          if(!rail || !rail.firstElementChild) return;
          const step = rail.firstElementChild.offsetWidth + parseFloat(getComputedStyle(rail).columnGap);
          const end = rail.scrollWidth - rail.clientWidth;
          const left = d>0 && rail.scrollLeft>=end-1 ? 0 : d<0 && rail.scrollLeft<=1 ? end : rail.scrollLeft+d*step;
          rail.scrollTo({left,behavior:this.motion()});
        };
        return {
          bind:el=>{rail=el; this.dragOffers(el);}, prev:()=>move(-1),next:()=>move(1),
          key:k, label:g.label, icon:window.__cleoBase+g.icon, show:!g.skip,
          current:g.current ? line(g.current) : T('Aucun','None'),
          status:g.status || T('Non facturé','No extra charge'),plan:g.skip?g.text:line(g.active),text:g.text,
          skip:!!g.skip,via:String(!!g.via),mark:g.skip?'–':g.via?'✓':'',
          channel:g.skip ? g.text : g.via ? T('Via Cléo','Through Cléo') : T('En direct','Direct'),
          toggle:()=>refresh(profile=>{ profile.withC[k]=!g.via; }),
          offers:g.offers.map((o,i)=>{
            const held = o === g.current, active = o === g.active && (held || !!g.picked);
            const badge = held ? T('Contrat actuel','Current plan') : active ? T('Mon choix','Selected') :
              o===g.best && !g.picked && (!g.current || g.current.price > o.price) ? T('Suggestion','Suggested plan') : T('Alternative','Alternative');
            const btn = active ? (held ? T('✓ Dans mon budget','✓ In my budget') : T('✓ Annuler ce choix','✓ Undo selection')) :
              held ? T('Garder mon contrat','Keep this plan') : T('Choisir cette offre','Choose this plan');
            const opened=this.state.open[k]===o.id;
            const advice=opened ? g.advice(o) : '';
            return {id:o.id,expanded:String(opened),closed:!opened,
              prompt:T('L’avis de Cléo IA sur ','Cléo’s AI take on ')+o.name,
              inspect:()=>this.inspect(k,o.id), present:el=>this.present(el,o.id,advice),
              rank:String(i+1).padStart(2,"0"),badge,btn,name:o.name,kind:en?o.kindEn:o.kind,why:en?o.whyEn:o.why,
              rate:P.rate(o,en),advice,pressed:String(active),
              choose:()=>{
                const undo=active && !held;
                this.reveal=null;
                this.pending=undo?null:o.id;
                this.setState({open:{...this.state.open,[k]:undo?null:o.id}});
                refresh(profile=>{
                  if(undo) delete profile.picks[k]; else profile.picks[k]=o.id;
                });
              }
            };
          })
        };
      })
    };
  }
}
