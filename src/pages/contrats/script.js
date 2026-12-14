// Les montants et les libellés proviennent du même calcul dans les deux comparateurs.
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { lang: window.__cleoLang || 'fr', slides: {} };
  }
  renderVals() {
    const base = this.comparator();
    const {P,s,en,T,refresh} = base;
    return {
      ...base,
      edit:()=>window.CleoConfig.open(3),
      note:[s.home?'':T('Aucun loyer déduit.','Rent has not been deducted.'),s.partial?T('Tarifs inconnus exclus.','Unknown prices excluded.'):'',
        T('Les suggestions sont comptées jusqu’à ce que tu choisisses une offre.','Suggested plans are included until you make a selection.')].join(' '),
      groups:s.groups.map(g=>{
        const k = g.key, line = o => o.name+' · '+P.rate(o,en);
        return {
          key:k, label:g.label, icon:window.__cleoBase+g.icon, show:!g.skip,
          current:g.current ? line(g.current) : T('Aucun','None'),
          status:g.status || T('Non facturé','No extra charge'),plan:g.skip?g.text:line(g.active),text:g.text,
          canChange:!!g.picked && !g.keeping,via:String(!!g.via),
          channel:g.via ? T('Via Cléo · commission simulée de ','Through Cléo · simulated commission of ')+P.euro(g.commission,en)+T(' · Passer en direct',' · Switch to direct')
            : T('En direct · Simuler via Cléo','Direct · Simulate with Cléo'),
          toggle:()=>refresh(profile=>{ profile.withC[k]=!g.via; }),
          offers:g.offers.map(o=>{
            const held = o === g.current, active = o === g.active && (held || !!g.picked);
            const badge = held ? T('Contrat actuel','Current plan') : active ? T('Mon choix','Selected') :
              o===g.best && !g.picked && (!g.current || g.current.price > o.price) ? T('Suggestion','Suggested plan') : T('Alternative','Alternative');
            const btn = active ? (held ? T('✓ Dans mon budget','✓ In my budget') : T('✓ Annuler ce choix','✓ Undo selection')) :
              held ? T('Garder mon contrat','Keep this plan') : T('Choisir cette offre','Choose this plan');
            return {badge,btn,name:o.name,kind:en?o.kindEn:o.kind,why:en?o.whyEn:o.why,
              rate:P.rate(o,en),advice:g.advice(o),pressed:String(active),
              choose:()=>refresh(profile=>{
                if (active && !held) delete profile.picks[k]; else profile.picks[k]=o.id;
                delete profile.withC[k];
              })
            };
          })
        };
      })
    };
  }
}
