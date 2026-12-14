// Place Stanislas au crépuscule. Deux décors fixes et des sprites à 12 images/s.
window.drawNancy = function(canvas) {
  const W=600, H=162, pen=canvas.getContext('2d');
  if (!pen) return () => {};
  let ctx, seed=78;
  const rand=n=>{ seed=seed*16807%2147483647; return Math.floor(seed/2147483647*n); };
  const layer=()=>{
    const c=document.createElement('canvas');
    c.width=W; c.height=H; ctx=c.getContext('2d'); return c;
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
  const ink='#14263e', navy='#263456', slate='#41517b', gold='#ffb456', sun='#fff0aa';
  const sky=layer();
  const gradient=ctx.createLinearGradient(0,0,0,110);
  ['#04201f','#113448','#344574','#835785','#e07686','#ff996a','#ffcf80'].forEach((c,i)=>gradient.addColorStop(i/6,c));
  box(0,0,W,H,gradient);
  for(let i=0;i<94;i++) box(rand(W),rand(52),1,1,i%3?'#aebde9':'#ffe9ab');
  for(let i=6;i>0;i--) oval(367,66,17+5*i,17+5*i,'#ff945118');
  oval(367,66,17,17,'#fff2b2');
  const city=layer();
  for(let x=0;x<W;x++){
    const h=Math.floor(8*Math.sin(x/64)+5*Math.cos(x/25))+rand(3);
    box(x,90+h,1,50,'#a3647d');
    if(x%6===0) box(x,94+h-rand(10),6,34,'#7b5375');
  }
  // Clocher de Saint-Epvre.
  function spire(x,y){
    box(x-8,y+32,17,70,navy); box(x-5,y+34,6,46,slate);
    slope(x,y,6,38,navy); box(x,y-3,1,8,ink); box(x-1,y,3,1,gold);
    for(const d of [-7,7]) {slope(x+d,y+19,2,14,ink);box(x+d-1,y+32,3,40,'#372e52');}
    for(let i=-4;i<5;i+=4) {slope(x+i,y+36,1,4,ink);box(x+i-1,y+40,3,8,ink);box(x+i,y+41,1,6,gold);}
    box(x-9,y+50,19,2,ink);oval(x,y+56,3,3,gold);box(x,y+54,1,3,ink);
  }
  spire(188,24);
  for(let x=0;x<W;){
    const y=84+rand(16), w=11+rand(16);
    box(x,y,w,40,'#9a6067');box(x+3,y-6,3,8,navy);
    box(x,y-3,w,5,navy);box(x,y-4,w,1,slate);
    for(let j=x+3;j<x+w-2;j+=5) for(let k=0;k<4;k++) box(j,y+5+6*k,2,3,rand(3)?ink:gold);
    x+=w;
  }
  function facade(x,y,bays) {
    const w=bays*10+4;
    box(x+2,y-8,w-4,10,navy);box(x+4,y-10,w-8,3,slate);
    box(x,y,w,128-y,'#d88c66'); box(x+2,y+2,w-4,125-y,'#ffca85');
    for(let i=0;i<bays;i++) {
      const u=x+5+i*10;
      box(u,y-7,4,5,ink); box(u+1,y-6,2,3,gold);
      slope(u+1,y-10,3,3,'#ce896b');
      for(const v of [y+5,y+17,115]) {
        box(u-1,v-1,6,10,'#ad6662');box(u,v,4,9,ink);
        box(u,v+1,3,6,rand(4)?gold:slate);box(u+1,v,1,9,navy);
        box(u,v+3,4,1,ink);box(u-1,v+8,6,1,sun);
      }
      box(u-3,y+3,2,121-y,'#ffdf9f');box(u-3,y+3,1,121-y,'#fff0b9');
    }
    for(const v of [y,y+14,112,125]){
      box(x-1,v,w+2,2,'#a5615f');box(x-1,v,w+2,1,sun);
    }
    for(let i=x+1;i<x+w;i+=4) box(i,y-3,2,3,'#f8b276');
    box(x,y-4,w,1,sun);
  }
  // Hôtel de ville, balustrade et fronton à horloge.
  facade(193,89,21);
  for(const x of [193,373]) facade(x,84,3);
  facade(272,79,5);
  slope(299,63,29,16,'#ffe096'); slope(299,66,25,13,'#c17a60');
  slope(299,69,19,10,'#f3a464');
  for(let i=-2;i<=2;i++){box(278+10*(i+2),82,3,30,'#fff1b6');box(277+10*(i+2),81,5,2,'#ffe39d');}
  oval(299,73,7,7,'#ffe395');oval(299,73,5,5,navy);
  box(299,69,1,5,sun);box(299,73,3,1,sun);box(299,48,1,16,ink);box(299,47,1,2,gold);
  for(const x of [57,420]) facade(x,83,12);
  for(const x of [0,536]) facade(x,74,6);
  // Pavés en perspective et reflets.
  box(0,127,W,35,'#764d69');
  for(let i=0;i<1800;i++){
    const y=rand(35);
    box(rand(W),127+y,2+rand(4+(y>>1)),1,['#452f50','#c87973','#9d5d74','#594767'][i%4]);
    if(i%10===0) box(342+rand(46)-rand(y+1),127+y,rand(15),1,'#ffa75e');
  }
  for(let y of [129,133,139,148,160]) box(0,y,W,1,'#352f51');
  // Stanislas sur son piédestal.
  box(290,111,19,21,'#703e51');box(291,112,14,17,'#b06e65');box(304,112,4,18,'#f6ae66');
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
      oval(x+a,y+b,4+rand(7),4+rand(8),b< -10?'#287469':b<1?'#165052':'#123343');
    }
    for(let i=0;i<135;i++) box(x+rand(42)-21,y+rand(30)-23,rand(4),1,i%4?'#368572':'#ef9d56');
  }
  [14,52,100,498,549,583].forEach(x=>tree(x,67+rand(26)));
  function lamp(x,y){
    box(x-1,y,3,138-y,ink);box(x-3,130,7,10,ink);
    for(let d of [-8,0,8]){
      const b=y+(d?7:0);
      box(x+d,b,1,9,ink);box(Math.min(x,x+d),b+8,9,2,ink);
      oval(x+d,b-4,10,11,'#ffbd5826');oval(x+d,b-4,6,7,'#ffad5533');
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
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let timer,visible=false,frame=0;
  function paint(){
    ctx=pen;ctx.drawImage(sky,0,0);
    const t=frame++;
    for(let i=0;i<14;i++){
      const x=(i*153+Math.floor(t/(5+i%4)))%740-80, y=35+i*41%48;
      for(let j=0;j<5;j++) oval(x+j*9,y,12,1+(i+j*3)%5,'#d27b9190');
      box(x-15,y+3,65,1,'#ffbe9299');box(x+7,y+6,23,1,'#ffc38f99');
    }
    for(let i=0;i<7;i++){
      const x=(t+340+i*14)%720-60,y=Math.floor(32+Math.sin(t/23+i)*3+Math.abs(i-3)*4);
      const v=[-1,-1,0,1,0][(Math.floor(t/2)+i)%5];
      box(x,y,1,2,ink);
      for(let d of [-1,1]) {box(x+d,y+v,1,1,ink);box(x+2*d,y+2*v,1,1,ink);}
    }
    ctx.drawImage(city,0,0);
    for(let i=0;i<15;i++) box(300+i,49+Math.round(Math.sin((i-t)/3)),1,8,['#31589b','#fff1be','#ff514c'][Math.floor(i/5)]);
    // Vélo en roue libre, écharpe au vent.
    const x=(t*2+273)%670-35,y=147;
    oval(x,y+7,23,1,ink);
    for(let d of [-10,10]) {
      oval(x+d,y,7,7,ink);oval(x+d,y,5,5,'#ac696e');
      box(x+d,y-5,1,11,slate);box(x+d-5,y,11,1,slate);
    }
    for(let i=0;i<10;i++) {
      box(x-10+i,y-i,2,2,gold);box(x+i,y-i,2,2,gold);box(x+10-i/3,y-i,2,2,ink);
    }
    box(x-10,y,11,2,gold);box(x-4,y-9,12,2,gold);
    box(x-6,y-12,6,4,ink);box(x-5,y-20,8,10,'#ff6639');
    box(x-2,y-19,10,3,'#ff9151');box(x+7,y-16,2,6,ink);
    oval(x,y-24,4,5,ink);box(x+1,y-25,4,5,'#ffc389');
    box(x-7,y-26,11,3,ink);box(x-6,y-20,9,2,gold);
    for(let i=0;i<16;i++)box(x-6-i,y-20+Math.sin((t+i)/3)*2,1,2,gold);
    box(x-3,y-10,6,5,navy);box(x+1,y-6,3,6+Math.round(Math.cos(t/2)*3),ink);
  }
  function sync(){
    clearInterval(timer);paint();
    if (visible && !motion.matches && !document.hidden) timer=setInterval(paint,1000/12);
  }
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();});
  observer.observe(canvas);motion.addListener(sync);document.addEventListener('visibilitychange',sync);sync();
  return ()=>{clearInterval(timer);observer.disconnect();motion.removeListener(sync);document.removeEventListener('visibilitychange',sync);};
};
