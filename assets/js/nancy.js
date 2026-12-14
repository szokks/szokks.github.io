// Place Stanislas au crépuscule, aux couleurs du site. Un décor fixe, un ciel recalculé à la taille de l'écran
// et des sprites à 12 images/s. Le haut du ciel devient transparent (tramage) pour laisser voir l'arrière-plan animé.
window.drawNancy = function(canvas) {
  const W=600, H=162, pen=canvas.getContext('2d');
  if (!pen) return () => {};
  let ctx, seed=78, cw=W, ch=H, ox=0, oy=0, skyL=null;
  const rand=n=>{ seed=seed*16807%2147483647; return Math.floor(seed/2147483647*n); };
  const layer=(w,h)=>{
    const c=document.createElement('canvas');
    c.width=w||W; c.height=h||H; ctx=c.getContext('2d'); return c;
  };
  function box(x,y,w,h,c) { ctx.fillStyle=c; ctx.fillRect(Math.round(x),Math.round(y),w,h); }
  function oval(x,y,w,h,c) {
    for(let i=-h;i<=h;i++){
      const d=Math.round(w*Math.sqrt(1-i*i/h/h));
      box(x-d,y+i,2*d+1,1,c);
    }
  }
  function slope(x,y,w,h,c) {
    for(let i=0;i<h;i++) {
      const d=Math.round(w*(i+1)/h); box(x-d,y+i,2*d+1,1,c);
    }
  }
  const ink='#021615', navy='#0A2E2C', slate='#1C4A46', gold='#FFC858', sun='#FFE3A1';
  // Étoiles : mêmes tirages qu'avant (le décor de la ville reste identique), placées dans le ciel agrandi.
  const stars=[];
  for(let i=0;i<94;i++) stars.push([rand(W),rand(52),i%3]);
  const city=layer();
  for(let x=0;x<W;x++){
    const h=Math.floor(8*Math.sin(x/64)+5*Math.cos(x/25))+rand(3);
    box(x,90+h,1,50,'#1E6F66');
    if(x%6===0) box(x,94+h-rand(10),6,34,'#185C55');
  }
  // Clocher de Saint-Epvre.
  function spire(x,y){
    box(x-8,y+32,17,70,navy); box(x-5,y+34,6,46,slate);
    slope(x,y,6,38,navy); box(x,y-3,1,8,ink); box(x-1,y,3,1,gold);
    for(const d of [-7,7]) {slope(x+d,y+19,2,14,ink);box(x+d-1,y+32,3,40,'#0F3936');}
    for(let i=-4;i<5;i+=4) {slope(x+i,y+36,1,4,ink);box(x+i-1,y+40,3,8,ink);box(x+i,y+41,1,6,gold);}
    box(x-9,y+50,19,2,ink);oval(x,y+56,3,3,gold);box(x,y+54,1,3,ink);
  }
  spire(188,24);
  for(let x=0;x<W;){
    const y=84+rand(16), w=11+rand(16);
    box(x,y,w,40,'#174F4A');box(x+3,y-6,3,8,navy);
    box(x,y-3,w,5,navy);box(x,y-4,w,1,slate);
    for(let j=x+3;j<x+w-2;j+=5) for(let k=0;k<4;k++) box(j,y+5+6*k,2,3,rand(3)?ink:gold);
    x+=w;
  }
  function facade(x,y,bays) {
    const w=bays*10+4;
    box(x+2,y-8,w-4,10,navy);box(x+4,y-10,w-8,3,slate);
    box(x,y,w,128-y,'#9FC2BC'); box(x+2,y+2,w-4,125-y,'#EFE6DA');
    for(let i=0;i<bays;i++) {
      const u=x+5+i*10;
      box(u,y-7,4,5,ink); box(u+1,y-6,2,3,gold);
      slope(u+1,y-10,3,3,'#B9D3CF');
      for(const v of [y+5,y+17,115]) {
        box(u-1,v-1,6,10,'#5E8F89');box(u,v,4,9,ink);
        box(u,v+1,3,6,rand(4)?gold:slate);box(u+1,v,1,9,navy);
        box(u,v+3,4,1,ink);box(u-1,v+8,6,1,sun);
      }
      box(u-3,y+3,2,121-y,'#FCF5ED');box(u-3,y+3,1,121-y,'#FFFFFF');
    }
    for(const v of [y,y+14,112,125]){
      box(x-1,v,w+2,2,'#8DB5AF');box(x-1,v,w+2,1,sun);
    }
    for(let i=x+1;i<x+w;i+=4) box(i,y-3,2,3,'#FFC858');
    box(x,y-4,w,1,sun);
  }
  // Hôtel de ville, balustrade et fronton à horloge.
  facade(193,89,21);
  for(const x of [193,373]) facade(x,84,3);
  facade(272,79,5);
  slope(299,63,29,16,'#FFE3A1'); slope(299,66,25,13,'#C98F2E');
  slope(299,69,19,10,'#FFC858');
  for(let i=-2;i<=2;i++){box(278+10*(i+2),82,3,30,'#FCF5ED');box(277+10*(i+2),81,5,2,'#FFE3A1');}
  oval(299,73,7,7,'#FFE3A1');oval(299,73,5,5,navy);
  box(299,69,1,5,sun);box(299,73,3,1,sun);box(299,48,1,16,ink);box(299,47,1,2,gold);
  for(const x of [57,420]) facade(x,83,12);
  for(const x of [0,536]) facade(x,74,6);
  // Pavés en perspective et reflets.
  box(0,127,W,35,'#0F3936');
  for(let i=0;i<1800;i++){
    const y=rand(35);
    box(rand(W),127+y,2+rand(4+(y>>1)),1,['#0A2E2C','#2A9D8F','#1E6F66','#1C4A46'][i%4]);
    if(i%10===0) box(342+rand(46)-rand(y+1),127+y,rand(15),1,'#FFA56E');
  }
  for(let y of [129,133,139,148,160]) box(0,y,W,1,'#0A2E2C');
  // Stanislas sur son piédestal.
  box(290,111,19,21,'#0A2E2C');box(291,112,14,17,'#1E6F66');box(304,112,4,18,'#FFC858');
  for(const y of [110,128,131]) {box(287,y,25,3,ink);box(287,y,25,1,gold);}
  box(294,116,8,6,navy);box(295,118,6,1,gold);box(296,120,4,1,gold);
  box(295,93,9,16,ink);oval(299,90,3,4,ink);box(298,86,4,1,gold);
  slope(298,94,7,14,ink); box(301,94,8,3,ink);box(308,93,6,2,ink);
  box(302,94,6,1,gold);box(303,99,1,6,slate);box(291,108,16,2,ink);
  function tree(x,y) {
    box(x-2,y,5,136-y,ink);
    for(let i=0;i<95;i++){
      const a=rand(39)-19,b=rand(40)-20;
      if(a*a+b*b>385) continue;
      oval(x+a,y+b,4+rand(7),4+rand(8),b< -10?'#2A9D8F':b<1?'#1E6F66':'#0F3936');
    }
    for(let i=0;i<135;i++) box(x+rand(42)-21,y+rand(30)-23,rand(4),1,i%4?'#5CC4B5':'#FF8243');
  }
  [14,52,100,498,549,583].forEach(x=>tree(x,67+rand(26)));
  function lamp(x,y){
    box(x-1,y,3,138-y,ink);box(x-3,130,7,10,ink);
    for(let d of [-8,0,8]){
      const b=y+(d?7:0);
      box(x+d,b,1,9,ink);box(Math.min(x,x+d),b+8,9,2,ink);
      oval(x+d,b-4,10,11,'#FFC85826');oval(x+d,b-4,6,7,'#FF824333');
      box(x+d-3,b-9,7,10,ink);box(x+d-2,b-8,5,7,gold);box(x+d-1,b-7,3,5,sun);
      slope(x+d,b-14,4,6,ink);box(x+d,b-15,1,2,gold);
    }
    for(const t of [y+16,y+20,128,132]) box(x-2,t,5,1,gold);
  }
  // Grilles de Jean Lamour et leurs volutes dorées.
  for(let side of [1,-1]){
    ctx.save();
    if(side<0){ctx.translate(W,0);ctx.scale(-1,1);}
    for(let x=110;x<183;x+=4){
      const y=Math.floor(84-12*Math.cos((x-110)/12));
      box(x,y,2,132-y,ink);box(x,y,1,9,gold);slope(x,y-4,2,5,gold);
      box(x,y+4,4,2,gold);box(x,115,4,2,ink);
      if(x%8===6) {oval(x,y-6,4,5,gold);oval(x,y-6,3,4,ink);box(x,y-6,2,3,sun);}
    }
    for(const x of [108,182]){box(x-3,68,7,64,ink);box(x,68,1,62,gold);oval(x,67,4,5,gold);slope(x,55,3,10,gold);}
    lamp(89,53);lamp(222,88);ctx.restore();
  }
  const hex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16),255];
  const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
  // Bandes du ciel, en lignes au-dessus de l'horizon : du bleu-vert clair près des toits au fond du site, puis transparent.
  const STOPS=[[0,'#A8E6DC'],[14,'#5CC4B5'],[30,'#2A9D8F'],[50,'#1E7F74'],[72,'#1E6F66'],[96,'#185C55'],[122,'#0F3936'],[150,'#0A2E2C']].map(([d,c])=>[d,hex(c)]);
  const CLEAR=[4,32,31,0];
  function buildSky(){
    const c=layer(cw,ch), img=ctx.createImageData(cw,ch), px=img.data;
    const hy=oy+112, sx=ox+367, sy=oy+66;
    // au-dessus des toits, le ciel s'efface (tramage) : le texte repose sur l'arrière-plan animé du site
    const fadeA=128, fadeB=Math.max(fadeA+48, Math.min(hy-8, 210));
    const warmA=hex('#FFC858'), warmB=hex('#FF8243'), warmC=hex('#FFE3A1');
    for(let y=0;y<Math.min(ch,hy+60);y++){
      const d=hy-y;
      // bande courante et bande suivante, tramées sur le tiers central de l'intervalle
      let lo=STOPS[0][1], hi=lo, f=0;
      if(d>STOPS[STOPS.length-1][0]){ lo=hi=STOPS[STOPS.length-1][1]; }
      else for(let i=0;i<STOPS.length-1;i++){
        if(d>=STOPS[i][0]&&d<=STOPS[i+1][0]){ lo=STOPS[i][1]; hi=STOPS[i+1][1]; f=(d-STOPS[i][0])/(STOPS[i+1][0]-STOPS[i][0]); break; }
      }
      f=Math.min(1,Math.max(0,(f-.5)*3+.5));
      const alpha=d<=fadeA?1:d>=fadeB?0:1-(d-fadeA)/(fadeB-fadeA);
      for(let x=0;x<cw;x++){
        const b=BAYER[(y&3)*4+(x&3)];
        let col=b<f?hi:lo;
        // halo chaud autour du soleil, en anneaux tramés
        const r=Math.hypot(x-sx,(y-sy)*1.25);
        if(d<84&&r<120){ const k=(1-r/120)*Math.min(1,(84-d)/40); if(b<k*k*.75) col=r<66?warmA:(r<92?warmB:col); if(d<10&&b<k*.9) col=warmC; }
        if(b>=alpha) col=CLEAR;
        const o=(y*cw+x)*4; px[o]=col[0];px[o+1]=col[1];px[o+2]=col[2];px[o+3]=col[3];
      }
    }
    ctx.putImageData(img,0,0);
    for(let i=6;i>0;i--) oval(sx,sy,17+5*i,17+5*i,'#FFC85818');
    oval(sx,sy,17,17,'#FFE3A1');
    for(let i=6;i<=17;i+=4) box(sx-17,sy+i,35,2,'#FFC858');
    return c;
  }
  let hide=[];
  function fit(){
    const host=canvas.parentElement, Wc=host.clientWidth, Hc=host.clientHeight;
    if(!Wc||!Hc) return false;
    const hmin=parseFloat(getComputedStyle(host).minHeight)||Hc;
    // échelle : toute la largeur du décor sur grand écran, recadré au centre sur téléphone pour garder des pixels lisibles
    const s=Math.max(Wc/W, Math.min(.42*hmin/H, Wc/190));
    const place=Math.round(.7*H*s)+'px';
    if(host.style.getPropertyValue('--place')!==place) host.style.setProperty('--place',place);
    const nw=Math.ceil(Wc/s), nh=Math.ceil(Hc/s);
    if(nw===cw&&nh===ch&&skyL) return false;
    cw=canvas.width=nw; ch=canvas.height=nh; ox=Math.floor((cw-W)/2); oy=ch-H;
    skyL=buildSky();
    // zones du texte d'accueil, en pixels du dessin : on n'y place pas d'étoiles
    const hr=host.getBoundingClientRect(), k=cw/Wc;
    hide=[].map.call(host.querySelectorAll('.hero-titre > *'),el=>{const r=el.getBoundingClientRect();return [(r.left-hr.left-16)*k,(r.top-hr.top-12)*k,(r.right-hr.left+16)*k,(r.bottom-hr.top+12)*k];});
    return true;
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let timer,visible=false,frame=0;
  function paint(){
    if(!skyL) fit();
    if(!skyL) return;
    pen.setTransform(1,0,0,1,0,0); pen.clearRect(0,0,cw,ch); pen.drawImage(skyL,0,0);
    ctx=pen; const t=frame++;
    // étoiles du ciel agrandi, au-dessus des toits : certaines scintillent
    const top=oy+40;
    for(let i=0;i<stars.length;i++){
      const [a,b,k]=stars[i], x=Math.floor(a*cw/W), y=Math.floor(6+b*(top-6)/52);
      if(hide.some(h=>x>h[0]&&x<h[2]&&y>h[1]&&y<h[3])) continue;
      if(((t+i*7)%(30+i%17))>(k?3:6)) box(x,y,1,1,k?'#B9D3CF':'#FFC858');
    }
    pen.setTransform(1,0,0,1,ox,oy);
    for(let i=0;i<14;i++){
      const x=(i*153+Math.floor(t/(5+i%4)))%740-80, y=35+i*41%48;
      for(let j=0;j<5;j++) oval(x+j*9,y,12,1+(i+j*3)%5,'#1E6F6690');
      box(x-15,y+3,65,1,'#FFC85866');box(x+7,y+6,23,1,'#FFE3A166');
    }
    for(let i=0;i<7;i++){
      const x=(t+340+i*14)%720-60,y=Math.floor(32+Math.sin(t/23+i)*3+Math.abs(i-3)*4);
      const v=[-1,-1,0,1,0][(Math.floor(t/2)+i)%5];
      box(x,y,1,2,ink);
      for(let d of [-1,1]) {box(x+d,y+v,1,1,ink);box(x+2*d,y+2*v,1,1,ink);}
    }
    ctx.drawImage(city,0,0);
    for(let i=0;i<15;i++) box(300+i,49+Math.round(Math.sin((i-t)/3)),1,8,['#2F5DA8','#FCF5ED','#FF5A4C'][Math.floor(i/5)]);
    // Vélo en roue libre, écharpe au vent.
    const x=(t*2+273)%(cw+70)-35-ox,y=147;
    oval(x,y+7,23,1,ink);
    for(let d of [-10,10]) {
      oval(x+d,y,7,7,ink);oval(x+d,y,5,5,'#1C4A46');
      box(x+d,y-5,1,11,slate);box(x+d-5,y,11,1,slate);
    }
    for(let i=0;i<10;i++) {
      box(x-10+i,y-i,2,2,gold);box(x+i,y-i,2,2,gold);box(x+10-i/3,y-i,2,2,ink);
    }
    box(x-10,y,11,2,gold);box(x-4,y-9,12,2,gold);
    box(x-6,y-12,6,4,ink);box(x-5,y-20,8,10,'#FF8243');
    box(x-2,y-19,10,3,'#FFA56E');box(x+7,y-16,2,6,ink);
    oval(x,y-24,4,5,ink);box(x+1,y-25,4,5,'#FFE3A1');
    box(x-7,y-26,11,3,ink);box(x-6,y-20,9,2,gold);
    for(let i=0;i<16;i++)box(x-6-i,y-20+Math.sin((t+i)/3)*2,1,2,gold);
    box(x-3,y-10,6,5,navy);box(x+1,y-6,3,6+Math.round(Math.cos(t/2)*3),ink);
    pen.setTransform(1,0,0,1,0,0);
  }
  function sync(){
    clearInterval(timer);paint();
    if (visible && !motion.matches && !document.hidden) timer=setInterval(paint,1000/12);
  }
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();});
  const sizer=new ResizeObserver(()=>{ if(fit()) paint(); });
  sizer.observe(canvas.parentElement);
  observer.observe(canvas);motion.addListener(sync);document.addEventListener('visibilitychange',sync);sync();
  return ()=>{clearInterval(timer);observer.disconnect();sizer.disconnect();motion.removeListener(sync);document.removeEventListener('visibilitychange',sync);};
};
