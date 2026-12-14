// Orientation uniquement. Les critères incomplets ne valent jamais accord d’un organisme.
class Component extends DCLogic {
  constructor(props) {
    super(props);
    const p=window.CleoProfil.get() || {}, t=p.toi || {};
    this.state={lang:window.__cleoLang || 'fr', category:'all',scope:'match',editing:false,
      criteria:p.done ? {...p.aides,age:t.age||'',situation:t.situation||'',boursier:t.boursier||''} : {...Component.guest},
      saved:p.done ? p.savedAid || [] : Component.saved};
  }
  static guest={};
  static saved=[];
  static programmes(f,T) {
    const age=Number(f.age)||null, role=f.situation, study=role==='etudiant', work=role==='alternant';
    const salary=f.gross==='' || f.gross==null ? null : Number(f.gross);
    const student=study||work, bursary=f.boursier==='oui', overseas=f.abroad==='yes';
    // Barème France métropolitaine au 01/12/2026, en centimes. Réévaluer à chaque hausse du Smic.
    const maxGross=189735*1.2;
    const range=(min,max)=>!age?null:age>=min&&age<=max;
    const check=(...conditions)=>conditions.some(c=>c===false)?0:conditions.every(c=>c===true)?2:1;
    const yes=k=>f[k]==='yes'?true:f[k]==='no'?false:null;
    const isStudent=role?student:null;
    const items=[];
    function add(id,cat,score,title,value,body,action,url) {
      // Nom officiel en français gardé sous le titre anglais, pour retrouver le dispositif
      const official=Array.isArray(title)?T('',title[0]):'';
      if(Array.isArray(title)) title=T(title[0],title[1]);
      items.push({id,cat,score,title,official,value,body,action,url});
    }
    add('rent','housing',2,T('Aides au logement','Housing benefits'), 'APL · ALS · ALF',
      T('La CAF tient compte de ton logement, du loyer et des ressources du foyer. Prépare ton bail et ton RIB. Fais une simulation avant de signer, puis la demande dès ton entrée dans les lieux.',
        'CAF considers your home, rent and household income. Get your lease and bank details ready. Estimate your benefit before signing and apply when you move in.'),
      T('Simuler avec la CAF','Check with CAF'),'https://www.caf.fr/allocataires/aides-et-demarches/droits-et-prestations/logement/les-aides-personnelles-au-logement');
    add('mobili','housing',check(role?work:null,range(1,29),salary==null?null:Math.round(salary*100)<=maxGross,f.sector?f.sector==='private':null,yes('relocate')),
      ['MOBILI-JEUNE®','Rent aid for apprentices'],T('10 à 100 € / mois','€10–100 / month'),
      T('Alternance dans le privé hors agriculture, moins de 30 ans et salaire brut au plus égal à 120 % du SMIC. Rapprochement et double loyer ou déménagement de plus de 70 km ou 40 min. Demande de 3 mois avant à 5 mois après le début du contrat ou son anniversaire. Dérogation d’âge possible en cas de handicap.',
        'For work-study employees under 30 in the private non-farm sector earning up to 120% of the gross minimum wage. Move closer and pay two rents or move over 70 km or 40 minutes away. Apply from 3 months before to 5 months after starting or on renewal. Disability exceptions may apply.'),
      T('Tester chez Action Logement','Check with Action Logement'),'https://www.actionlogement.fr/l-aide-mobili-jeune');
    add('visale','housing',check(range(18,30)),['Visale','State rent guarantor'],T('Garant gratuit','Free rent guarantee'),
      T('De 18 à 30 ans inclus, demande ton visa en ligne avant de signer le bail. Le bailleur doit ensuite valider la garantie. Au-delà de 30 ans, des cas particuliers existent. Tu dois rembourser les impayés avancés.',
        'Aged 18–30? Request a certificate before signing your lease. Your landlord then activates the guarantee. Exceptions exist over 30. You must repay any arrears covered.'),
      T('Vérifier mon dossier','Check my application'),'https://www.visale.fr/vos-questions/faq-locataires/locataire-de-30-ans-ou-moins-suis-je-eligible/');
    add('deposit','housing',check(range(1,29),bursary||work||role==='recherche'||salary>0?true:null),['Avance LOCA-PASS®','Security deposit loan'],T('Prêt jusqu’à 1 200 €','Loan up to €1,200'),
      T('Avance sans intérêts pour le dépôt de garantie. Sous conditions pour les moins de 30 ans, dont les boursiers de l’État et certains étudiants salariés, ainsi que pour les salariés du privé. Prépare le bail et le justificatif de statut.',
        'Interest-free loan for the security deposit. Under-30s including state grant recipients and some working students may qualify, as may private employees. Prepare your lease and proof of status.'),
      T('Demander l’avance','Apply for the loan'),'https://www.actionlogement.fr/l-avance-loca-pass');
    add('dse','study',check(role?study:null,age&&age>=28&&!bursary?null:true),
      T('Bourse sur critères sociaux','Means-tested student grant'),bursary?T('Renouvellement annuel','Renew each year'):T('Dossier social étudiant','Apply through the DSE'),
      T('En formation initiale, la première demande se fait en général avant 28 ans. Le Crous examine les revenus familiaux de l’année N−2, la fratrie et la distance. Prépare l’avis fiscal familial et dépose ton DSE chaque année.',
        'Usually for full-time students applying before 28. Crous checks family income from two years earlier, siblings and distance from home. Prepare the family tax notice and file a DSE each year.'),
      T('Préparer le DSE','Prepare my DSE'),'https://www.etudiant.gouv.fr/fr/bourse-et-logement-constituez-votre-dossier-social-etudiant-dse-409');
    add('merit','study',check(role?study:null,bursary?true:null,yes('honours')),T('Aide au mérite','Merit grant'),T('Mention très bien','Highest honours'),
      T('Bac français avec mention très bien et bourse sur critères sociaux ou allocation annuelle. Vérifie que ton DSE est complet. Le Crous examine le droit sans dossier de mérite séparé.',
        'For French baccalauréat graduates with highest honours and a means-tested grant or annual allowance. Complete your DSE. Crous reviews merit eligibility automatically.'),
      T('Consulter les conditions','Check requirements'),'https://www.etudiant.gouv.fr/fr/aide-au-merite-1291');
    add('parcoursup','study',check(isStudent,f.level?f.level==='first':null,yes('moving')),T('Mobilité Parcoursup','Parcoursup relocation'),'500 €',
      T('Pour les lycéens boursiers qui acceptent définitivement sur Parcoursup une formation hors de leur académie de résidence. La bourse de lycée est distincte de la bourse Crous. Vérifie le signalement dans ton dossier.',
        'For high school grant holders accepting a final Parcoursup offer outside their home education district. This is separate from a Crous grant. Check your Parcoursup account.'),
      T('Voir la procédure','See how to apply'),'https://www.etudiant.gouv.fr/fr/aide-la-mobilite-parcoursup-1447');
    add('master','study',check(isStudent,f.level?f.level==='master':null,yes('moving'),bursary?true:null),T('Mobilité en master','Master’s relocation'),'1 000 €',
      T('Premier master national l’année suivant la licence, dans une autre région académique. Pour les boursiers ou bénéficiaires de l’allocation annuelle. Prépare les attestations de licence et d’inscription en M1.',
        'For grant or annual allowance recipients entering the first year of a national master’s in another academic region immediately after their licence. Prepare degree and enrolment certificates.'),
      T('Demander l’aide','Apply for the grant'),'https://www.etudiant.gouv.fr/fr/aide-la-mobilite-en-master-1504');
    add('erasmus','abroad',check(isStudent,yes('abroad')),'Erasmus+',T('Études ou stage','Study or internship'),
      T('Demande les destinations partenaires, le forfait de séjour et les compléments de voyage à ton service international. Les montants dépendent de la destination. Anticipe de 6 à 12 mois.',
        'Ask your international office about partner destinations, living allowances and travel supplements. Funding varies by destination. Start 6 to 12 months ahead.'),
      T('Préparer mon départ','Plan my exchange'),'https://www.etudiant.gouv.fr/fr/bourses-erasmus-et-aide-la-mobilite-internationale-ami-67');
    add('ami','abroad',check(isStudent,yes('abroad'),bursary?true:null),T('Mobilité internationale · AMI','International mobility · AMI'),T('400 € / mois accordé','€400 per funded month'),
      T('Bourse sociale ou allocation annuelle, diplôme national et séjour d’études ou stage à l’étranger. L’établissement sélectionne les dossiers et fixe le nombre de mois financés. Présente ton projet avant le départ.',
        'For national degree students with a means-tested grant or annual allowance studying or interning abroad. Your institution selects applicants and funds specific months. Submit your proposal before leaving.'),
      T('Vérifier les critères AMI','Check AMI criteria'),'https://www.etudiant.gouv.fr/fr/bourses-erasmus-et-aide-la-mobilite-internationale-ami-67');
    add('cap','abroad',check(isStudent,yes('abroad'),f.erasmus==='yes'?false:null),['Cap Mobilité Internationale','Regional study abroad grant'],T('Région Grand Est','Grand Est region'),
      T('Vérifie la filière et la durée auprès de la Région. Séjour validé par ton établissement du Grand Est, loyer à l’étranger et absence de bourse Erasmus ou équivalente. Prépare convention et justificatifs de loyer.',
        'Check course and duration requirements. Your Grand Est institution must approve your stay, you must pay rent abroad and you cannot receive an equivalent or Erasmus grant. Gather your agreement and rent receipts.'),
      T('Voir le règlement régional','Read regional rules'),'https://www.grandest.fr/vos-aides-regionales/mobilite-internationale-etudiants/');
    add('stan','travel',2,T('Réseau Stan · Nancy','Nancy · Stan network'),T('Week-ends gratuits','Free weekends'),
      T('Accès libre le samedi, le dimanche et les jours fériés sur le réseau Stan. Pour les trajets en semaine, vérifie les limites des lignes partagées et les formules selon ton âge.',
        'Free travel on Saturdays, Sundays and public holidays across the Stan network. For weekday travel, check shared route boundaries and age-based passes.'),
      T('Consulter la gratuité','Check free travel'),'https://www.reseau-stan.com/loffre-de-transport/gratuite');
    add('stan25','travel',check(range(18,25)),T('Pass Stan 18–25 ans','Stan pass · ages 18–25'),T('22 € / mois','€22 / month'),
      T('Pour des trajets réguliers dans le Grand Nancy. Compare avec le paiement au voyage et vérifie si tu bénéficies d’un tarif solidaire. Prépare ta pièce d’identité.',
        'For regular trips around Greater Nancy. Compare the monthly fare with single trips and check reduced fares. Bring ID.'),
      T('Comparer les titres','Compare passes'),'https://www.reseau-stan.com/titres-tarifs/tous-les-titres');
    add('primo','travel',check(range(1,25)),['TER Fluo · Primo','Regional train fares for under-26s'],T('Moins de 26 ans','Under 26'),
      T('Si tu prends souvent le TER, compare les abonnements Primo sur ton trajet entre domicile et campus. Renseigne tes deux gares pour connaître le prix.',
        'For frequent regional train journeys, compare Primo passes for your trip to campus. Enter both stations for a quote.'),
      T('Tarifer mon trajet','Price my route'),'https://www.ter.sncf.com/grand-est/abonnements/tous-les-abonnements/abonnements-moins-26-ans');
    add('fluo','travel',2,['Carte Fluo · Grand Est','Grand Est rail discount card'],T('−50 % sur les trajets éligibles','50% off eligible routes'),
      T('Carte annuelle pour les trajets occasionnels en trains et cars Fluo éligibles. Vérifie les exceptions, notamment les cars du Bas-Rhin. Garde la carte avec ton billet.',
        'Annual discount card for occasional journeys on eligible Fluo trains and coaches. Check exclusions including Bas-Rhin coaches. Carry it with your ticket.'),
      T('Consulter la carte','Check the card'),'https://www.ter.sncf.com/grand-est/tarifs-cartes/cartes-reduction/carte-fluo');
    add('driver','travel',check(range(15,25),yes('licence')),T('Permis à 1 € par jour','Driving licence loan'),T('Prêt à taux zéro','Interest-free loan'),
      T('Entre 15 et 25 ans inclus. Choisis une auto-école partenaire, demande un devis puis présente-le à une banque partenaire. Le capital reste à rembourser. L’ancienne aide nationale de 500 € aux apprentis a été supprimée.',
        'Ages 15–25. Take a quote from a participating driving school to a partner bank. You must repay the principal. The former €500 national apprenticeship grant has ended.'),
      T('Voir les financements','Explore financing'),'https://www.service-public.gouv.fr/particuliers/vosdroits/F13609');
    add('commute','travel',check(work||role==='actif'||salary>0?true:salary===0?false:null,f.sector==='public'?false:null),T('Trajet domicile-travail','Commuter reimbursement'),T('50 % dans le privé','50% in the private sector'),
      T('En entreprise privée, présente ton abonnement nominatif de transport collectif ou de vélo public aux ressources humaines. Les billets à l’unité sont exclus. Vérifie les règles du temps partiel.',
        'Give your private employer proof of a public transit or bike-share subscription in your name. Single tickets are excluded. Check part-time rules.'),
      T('Vérifier les justificatifs','Check documents'),'https://entreprendre.service-public.gouv.fr/vosdroits/F19846');
    add('caf','daily',check(range(18,120),salary===0?false:salary>0?true:null),T('Prime d’activité','In-work benefit'),T('Simulation CAF','CAF estimate'),
      T('Dès 18 ans avec une activité rémunérée. Pour les étudiants salariés et apprentis, vérifie le seuil mensuel du montant net social sur les trois mois de référence et les exceptions. Le salaire brut saisi ici ne permet pas de calculer le droit.',
        'From 18 with paid work. Working students and apprentices should check the monthly net social income threshold for all three reference months and any exceptions. Gross pay alone cannot establish eligibility.'),
      T('Consulter la CAF','Check with CAF'),'https://caf.fr/allocataires/foire-aux-questions/vie-professionnelle');
    add('food','daily',check(isStudent),T('Repas Crous','Crous dining'),T('1 € le repas','€1 per meal'),
      T('Ouvert à tous les étudiants, boursiers ou non. Active ton compte Izly et vérifie les points de restauration Crous participants près du campus.',
        'Open to all students, including those without a grant. Activate Izly and check participating Crous restaurants near campus.'),
      T('Activer mon accès','Get started'),'https://www.etudiant.gouv.fr/fr/comment-beneficier-du-repas-crous-1-eu-3123');
    add('emergency','daily',check(isStudent,age>=35?null:true),T('Aide ponctuelle du Crous','Crous emergency aid'),T('Difficulté financière','Financial hardship'),
      T('Même sans bourse, demande un rendez-vous avec le service social du Crous. Il évalue ta situation et les dépenses urgentes. En principe avant 35 ans, avec exception liée au handicap.',
        'Even without a grant, contact a Crous social worker. They assess urgent expenses and your circumstances. Normally for under-35s, with disability exceptions.'),
      T('Préparer mon rendez-vous','Prepare for my appointment'),'https://www.etudiant.gouv.fr/fr/aides-specifiques-1306');
    add('pantry','daily',check(isStudent),T('Épiceries solidaires','Student food pantries'),T('Nancy · Lorraine','Nancy · Lorraine'),
      T('Retrouve les épiceries et distributions alimentaires près de ton campus. Vérifie les permanences et les documents demandés par chaque association.',
        'Find low-cost groceries and food distributions near campus. Check opening hours and what proof each organisation requires.'),
      T('Trouver une épicerie','Find a food pantry'),'https://www.univ-lorraine.fr/la-vie-a-luniversite-de-lorraine/aide-alimentaire-pour-les-etudiants-en-lorraine/');
    add('psy','health',check(isStudent),['Santé Psy Étudiant','Student mental health scheme'],T('12 séances gratuites','12 free sessions'),
      T('Par année universitaire, sans avance de frais. Trouve un psychologue partenaire et prépare ton justificatif d’inscription pour le rendez-vous.',
        'Per academic year, with no upfront payment. Choose a participating psychologist and bring proof of enrolment.'),
      T('Trouver un psychologue','Find a psychologist'),'https://santepsy.etudiant.gouv.fr/');
    add('css','health',1,['Complémentaire santé solidaire','Low-income health cover'],T('Selon les ressources','Means-tested'),
      T('Vérifie les ressources et la composition du foyer avec l’Assurance Maladie. Avant 25 ans, le rattachement aux parents peut changer la demande. Prépare les avis fiscaux du foyer.',
        'Health coverage depends on household income and composition. Under 25, whether you are still a dependent can affect the application. Gather household tax notices.'),
      T('Vérifier avec Ameli','Check with Ameli'),'https://www.ameli.fr/assure/droits-demarches/difficultes-acces-droits-soins/complementaire-sante/complementaire-sante-beneficiaires');
    add('culture','daily',check(range(15,29)),['Jeun’Est','Grand Est youth pass'],T('15–29 ans','Ages 15–29'),
      T('Si tu résides dans le Grand Est, crée ton compte pour retrouver les avantages culture, livres, sport et premiers secours associés à ton profil.',
        'If you live in Grand Est, create a free account to check discounts for culture, books, sport and first aid training.'),
      T('Découvrir Jeun’Est','Explore Jeun’Est'),'https://www.grandest.fr/vos-aides-regionales/jeunest-15-29-ans/');
    return items.sort((a,b)=>b.score-a.score);
  }
  renderVals() {
    const P=window.CleoProfil, s=this.state, f=s.criteria, en=s.lang==='en';
    const T=(fr,eng)=>en?eng:fr, on=b=>b?'#fcf5ed':'transparent', fg=b=>b?'#04201f':'#9dbdb8';
    const cats={all:T('Tous les thèmes','All topics'),study:T('Bourses','Grants'),housing:T('Logement','Housing'),
      travel:T('Transports et permis','Travel and driving'),abroad:T('International','Study abroad'),daily:T('Vie quotidienne','Daily life'),health:T('Santé','Health')};
    const yn={yes:T('Oui','Yes'),no:T('Non','No')};
    const roles={etudiant:T('Études','Student'),alternant:T('Alternance','Work-study'),actif:T('En emploi','Employed'),recherche:T('Recherche d’emploi','Job seeker')};
    const options=[
      ['situation',T('Situation','Status'),roles],
      ['boursier',T('Bourse du Crous','Crous grant'),{oui:yn.yes,non:yn.no,nsp:T('En attente','Pending')}],
      ['level',T('Niveau à la rentrée','Next academic year'),{first:T('Entrée dans le supérieur','Starting university'),licence:T('Licence ou équivalent','Undergraduate'),master:T('Entrée en M1','Starting a master’s'),other:T('Autre','Other')}],
      ['sector',T('Employeur','Employer'),{none:T('Sans emploi','None'),private:T('Privé non agricole','Private, non-farm'),agri:T('Agricole','Agriculture'),public:T('Secteur public','Public sector')}],
      ['moving',T('Changement d’académie','Changing academic district'),yn],
      ['relocate',T('Alternance avec double loyer ou déménagement de plus de 70 km ou 40 min','Work-study with two rents or a move of over 70 km or 40 minutes'),yn],
      ['honours',T('Bac avec mention très bien','Highest honours in the French bac'),yn],
      ['licence',T('Projet de permis','Planning to learn to drive'),yn],
      ['abroad',T('Études ou stage à l’étranger','Study or internship abroad'),yn],
      ['erasmus',T('Bourse Erasmus déjà obtenue','Already receiving an Erasmus grant'),yn]
    ].map(([name,title,list])=>({name,title,options:Object.entries({'':T('Non précisé','Not specified'),...list}).map(([id,text])=>({id,text,selected:String(f[name]||'')===id}))}));
    const all=Component.programmes(f,T);
    const quick=all.filter(a=>a.score>0);
    const scope={match:T('Pour moi','For me')+' · '+quick.length,all:T('Catalogue','All aid')+' · '+all.length,saved:T('Mes favoris','Saved')+' · '+s.saved.length};
    const tabs=(o,key)=>Object.entries(o).map(([id,label])=>({label,pressed:String(s[key]===id),select:()=>this.setState({[key]:id})}));
    const list=(s.scope==='match'?quick:s.scope==='saved'?all.filter(a=>s.saved.includes(a.id)):all)
      .filter(a=>s.category==='all'||a.cat===s.category);
    const info=[roles[f.situation],f.age&&f.age+T(' ans',' years old'),f.boursier==='oui'&&T('Bourse Crous','Crous grant'),f.abroad==='yes'&&T('Projet international','Going abroad')].filter(Boolean).join(' · ');
    const icons={study:'M1 6h3V5h3V4h6v1h3v1h3v2h-2v6h-2V9h-2v1H7V9H4V8H1zm4 5h3v1h5v-1h1v4h-2v1H7v-1H5z',
      housing:'M1 9h2V7h2V5h2V3h2V1h2v2h2v2h2v2h2v2h2v2h-3v7h-5v-5H9v5H4v-7H1z',
      travel:'M3 3h2V2h10v1h2v12h-2v3h-3v-2H8v2H5v-3H3zm2 2v5h10V5zm0 7v2h2v-2zm8 0v2h2v-2z',
      abroad:'M2 9h3V8h3L5 2h3l5 6h5v1h2v2h-2v1h-5l-5 6H5l3-6H5v-1H2z',
      daily:'M3 4h2V2h10v2h2v2h2v8h-2v2h-2v2H5v-2H3v-2H1V6h2zm6 1v2H7v4h5v1H7v2h2v1h2v-1h3V9H9V8h5V6h-3V5z',
      health:'M7 2h6v5h5v6h-5v5H7v-5H2V7h5z'};
    return {...this.pmVals(),toTop:this.bindTop,
      pickFr:()=>this.setLang('fr'),pickEn:()=>this.setLang('en'),frPressed:String(!en),enPressed:String(en),
      frBg:on(!en),frFg:fg(!en),enBg:on(en),enFg:fg(en),
      options,info:info||T('Aucun détail requis pour parcourir le catalogue.','No personal details are required to browse.'),
      age:f.age,gross:f.gross,editing:s.editing,expanded:String(s.editing),
      edit:()=>this.setState({editing:!s.editing}),
      editTitle:s.editing?T('Fermer les critères','Close preferences'):T('Ajuster mes critères','Refine my matches'),
      privacy:P.done()&&!P.testing()?T('Les réponses mettent à jour le profil sur cet appareil. Tous les champs sont facultatifs.','Optional answers update your profile on this device.'):T('Les réponses restent temporaires et disparaissent au rechargement.','Answers are temporary and disappear when you reload.'),
      apply:e=>{
        e.preventDefault();
        const criteria=Object.fromEntries(new FormData(e.currentTarget));
        const {age,situation,boursier,...aides}=criteria;
        if(P.done()) P.update(p=>{p.toi={...p.toi,age,situation,boursier};p.aides=aides;});
        else Component.guest=criteria;
        this.setState({criteria,editing:false,category:'all',scope:'match'});
        requestAnimationFrame(()=>document.querySelector('.aid-tabs')?.scrollIntoView({block:'start',behavior:this.motion()}));
      },
      filters:tabs(cats,'category'),scopes:tabs(scope,'scope'),empty:!list.length,
      emptyText:s.scope==='saved'&&!s.saved.length?T('Sélectionne une étoile pour retrouver une aide ici.','Star a programme to save it here.'):T('Aucun résultat. Essaie un autre thème ou consulte le catalogue.','No results. Try another topic or browse all aid.'),
      count:list.length+T(' fiche',' result')+(list.length===1?'':'s'),
      cards:list.map(a=>{
        const saved=s.saved.includes(a.id);
        return {...a,icon:icons[a.cat],category:cats[a.cat],status:[T('Autre situation','Other circumstances'),T('À vérifier','Check criteria'),T('À explorer','Worth exploring')][a.score],
          saved:String(saved),star:saved?'★':'☆',toggleLabel:(saved?T('Retirer des favoris · ','Unsave · '):T('Ajouter aux favoris · ','Save · '))+a.title,
          toggle:()=>{const next=saved?s.saved.filter(id=>id!==a.id):[...s.saved,a.id];
            if(P.done())P.update(p=>{p.savedAid=next;});else Component.saved=next;
            this.setState({saved:next});
          }};
      })};
  }
}
