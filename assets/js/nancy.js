// Nancy depuis un balcon, à l’heure où les fenêtres s’allument.
// Le panorama est recomposé pour chaque écran, sans agrandir ni couper une image fixe.
window.drawNancy = function(canvas) {
  const host = canvas.parentElement, pen = canvas.getContext('2d');
  if (!pen) return () => {};
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const night='#061923', blue='#112d40', teal='#1a4652', coral='#ff9162', light='#ffe39a';
  const round=Math.round, {sin,cos}=Math;
  let ctx, w, h, horizon, narrow, sky, town, front, sunX, sunY, radius, cat, ledge;
  let seed, stars, windows;
  const rand=n=>{seed=seed*16807%2147483647; return Math.floor(seed/2147483647*n);};
  function layer() {
    const c=document.createElement('canvas');
    c.width=w; c.height=h; ctx=c.getContext('2d');
    return c;
  }
  function rect(x,y,a,b,col) {
    ctx.fillStyle=col;
    ctx.fillRect(round(x),round(y),round(a),round(b));
  }
  function line(x,y,X,Y,col,size=1) {
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
    for(let i=0;i<=n;i++) rect(x+(X-x)*i/n,y+(Y-y)*i/n,size,size,col);
  }
  function ellipse(x,y,a,b,col) {
    for(let dy=-b;dy<=b;dy++){
      const d=round(a*Math.sqrt(1-dy*dy/(b*b)));
      rect(x-d,y+dy,2*d+1,1,col);
    }
  }
  function peak(x,y,a,b,col) {
    for(let i=0;i<b;i++) {
      const d=round(a*i/b);
      rect(x-d,y+i,2*d+1,1,col);
    }
  }
  // Bandes tramées, de l’encre à la lumière du soleil rasant.
  function sunset() {
    sky=layer();
    const stops=[[0,'#06232e'],[.26,'#104357'],[.48,'#257889'],[.65,'#67b0ac'],
      [.76,'#f19879'],[.91,'#ffb36e'],[1,'#ffda8a']];
    const grad=ctx.createLinearGradient(0,0,0,horizon);
    for(const [y,c] of stops) grad.addColorStop(y,c);
    rect(0,0,w,h,grad);
    const glow=ctx.createRadialGradient(sunX,sunY,0,sunX,sunY,radius*4.7);
    glow.addColorStop(0,'#fff7ac'); glow.addColorStop(.28,'#ffcb7366');glow.addColorStop(1,'#ff926500');
    rect(0,0,w,h,glow);
    const img=ctx.getImageData(0,0,w,horizon), data=img.data;
    const matrix=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    for(let y=0;y<horizon;y++)for(let x=0;x<w;x++) {
      const k=(y*w+x)*4, d=matrix[(y%4)*4+x%4]/16;
      for(let j=k;j<k+3;j++) data[j]=Math.floor(data[j]/7+d)*7;
    }
    ctx.putImageData(img,0,0);
    for(let i=3;i>0;i--)ellipse(sunX,sunY,radius+4*i,radius+4*i,'#ffed992e');
    ellipse(sunX,sunY,radius,radius,'#fff5be');
    for(let j=3;j<radius;j+=4) {
      const a=Math.floor(Math.sqrt(radius*radius-j*j));
      rect(sunX-a,sunY+j,a*2,1,'#ffcc7f');
    }
    // Nuages latéraux : liseré lumineux côté soleil et ombres en grappes.
    function cloud(x,y,size,side,palette) {
      const lumps=[];
      for(let i=0;i<26;i++){
        const t=i/26, r=round(size*(.13+rand(30)/100)*(1-t*.84))+1;
        lumps.push([round(x+side*size*1.7*t),round(y-size*(1-t)*(.2+rand(50)/100)),r]);
      }
      for(let j=0;j<3;j++){
        for(const [u,v,r] of lumps){
          const a=u-side*j*2,b=v+j*2;
          ellipse(a,b,round(r*1.35),r,palette[j]);
          rect(a-r,b,r*2,Math.max(0,y-b),palette[j]);
        }
      }
      for(let i=0;i<18;i++) {
        const len=rand(size)+4, u=x+side*rand(size*2);
        rect(u-(side===1?0:len),y+rand(9)-4,len,1,palette[rand(3)]);
      }
    }
    for(const side of [1,-1]){
      const x=side===1?0:w-1;
      const s=round(Math.min(w*.17,h*.24));
      cloud(x,horizon*(side===1?.49:.38),s,side,['#458b95','#24596e','#19475d']);
      cloud(x,horizon*(side===1?.79:.67),s,side,['#ffc385','#c18282','#685975']);
      cloud(x+side*s*.66,horizon*(side===1?.9:.96),round(s*.84),side,['#ffe69d','#ffae77','#d5756a']);
    }
    for(let i=0;i<70;i++){
      const x=rand(w),y=horizon*(.74+rand(25)/100);
      rect(x,y,rand(25)+1,1,i%2?'#ffe69c66':'#dd817b55');
    }
    for(let i=0;i<w*.3;i++) {
      const x=rand(w),y=rand(round(horizon*.62));
      if(x<w*.24||x>w*.76||y<10) stars.push([x,y,rand(75)]);
    }
  }
  function hills() {
    for(let l=0;l<3;l++){
      const color=['#bc7070','#785776','#30455d'][l];
      for(let x=0;x<w;x++){
        const y=horizon+4*l-11+round(4*sin(x/28+l*2)+3*sin(x/12+l*.4)+3*sin(x/47))-rand(3);
        rect(x,y,1,h-y,color);
        if(l===2 && rand(3)===1) {
          rect(x,y-rand(9),rand(6)+2,12,color);
          if(rand(3)===0)rect(x+1,y-1,1,1,light);
        }
      }
    }
  }
  function windowsill(x,y,b,lit) {
    rect(x-1,y-1,b+2,b*2+2,'#0c2334');
    rect(x,y,b,b*2,lit?'#ff9259':'#294455');
    if(lit) {
      rect(x,y,b,b,light);
      if(rand(4)===0) windows.push([x,y,b]);
    }
    rect(x+Math.floor(b/2),y,1,b*2,night);
    rect(x,y+b-1,b,1,night);
    rect(x-1,y+b*2,b+2,1,'#bb7360');
  }
  function houses(base,near) {
    for(let x=-rand(20);x<w;){
      const a=near?28+rand(30):14+rand(19), y=base-rand(near?18:10);
      const b=near?12+rand(12):6+rand(7), left=x<sunX;
      const face=near?['#2b4151','#644651','#523e50','#344757']:['#985f65','#c47c65','#74556a','#875963'];
      const roof=near?blue:'#34415a', lip=near?'#eb8162':'#ffae72';
      rect(x,y,a,h-y,face[rand(4)]);
      for(let i=0;i<b;i++) {
        const d=round((b-i)*.33);
        rect(x+d,y-b+i,a-d*2,1,roof);
        rect(left?x+a-d-3:x+d,y-b+i,2,1,'#b96b60');
        if(i%3===2)rect(x+d+2,y-b+i,a-2*d-4,1,near?'#1d3549':'#464a61');
      }
      rect(x+round(b/3),y-b,a-2*round(b/3),1,lip);
      const k=x+5+rand(a-12);
      rect(k,y-b-5,4,9,roof); rect(k-1,y-b-6,6,2,blue);rect(k,y-b-6,4,1,lip);
      if(near&&rand(3)===0) {
        rect(k+6,y-b-13,1,16,night);
        for(let j=0;j<3;j++)rect(k+2+j,y-b-12+j*3,10-2*j,1,night);
      }
      if(near)for(let u=x+7;u<x+a-4;u+=13) {
        peak(u,y-13,5,5,night); rect(u-4,y-8,9,8,night);
        line(u-5,y-8,u,y-13,lip); windowsill(u-2,y-7,3,rand(3)===1);
      }
      rect(x,y,a,2,night);rect(x+1,y+2,a-1,1,lip);
      for(let i=x+4;i<x+a-4;i+=near?10:7)
        for(let j=y+5;j<h;j+=near?14:10)windowsill(i,j,near?4:3,rand(3)!==0);
      rect(x+a-2,y+1,2,h-y,roof);
      x+=a;
    }
  }
  // Les deux tours baroques de la cathédrale et le dôme de la croisée.
  function cathedral(x,y) {
    const c='#433955', lit='#d47f63';
    rect(x-21,y-12,43,38,c);
    ellipse(x,y-14,12,10,c);rect(x-2,y-27,5,9,c);peak(x,y-32,3,6,c);
    for(const d of [-17,17]){
      const u=x+d;
      rect(u-5,y-31,11,48,c);
      rect(u+(d<0?3:-5),y-31,2,44,lit);
      for(const n of [-31,-21,-17,-6])rect(u-6,y+n,13,2,blue);
      ellipse(u,y-33,5,5,c);peak(u,y-46,3,11,c);rect(u,y-48,1,5,light);
      for(const j of [-2,1])rect(u+j,y-28,2,6,coral);
    }
    peak(x,y-20,13,11,c);
    for(let i=-9;i<=9;i+=3)rect(x+i,y-9,1,10,lit);
  }
  function basilica(x,y,high) {
    const top=y-high, b=round(high*.49), mid=top+b;
    const shadow='#172942', face='#664354', edge='#e98a63';
    // Nef, contreforts et lancettes.
    peak(x+20,y-38,22,26,shadow); rect(x-14,y-13,62,34,shadow);
    for(let i=x+10;i<=x+45;i+=7){
      peak(i,y-22,2,10,night); rect(i-2,y-12,5,20,face);rect(i-1,y-9,2,9,light);
    }
    peak(x,top,9,b+1,shadow);line(x,top,x+9,mid,edge);
    rect(x,top-6,1,10,shadow);rect(x-2,top-4,5,1,shadow);rect(x,top-6,1,1,light);
    for(let i=10;i<b;i+=5)rect(x-round(i*7/b),top+i,round(i*14/b)+1,1,'#35425a');
    rect(x-10,mid,21,y-mid+16,shadow);rect(x+2,mid,8,y-mid,face);
    for(let j=-6;j<=6;j+=4){
      peak(x+j,mid-4,2,8,night);rect(x+j-1,mid+3,3,10,night);
      rect(x+j,mid+4,1,8,j<0?coral:light);
    }
    for(const dy of [0,14,17,30]) {
      rect(x-12,mid+dy,25,2,night);rect(x+1,mid+dy,11,1,edge);
    }
    ellipse(x,mid+24,5,5,night);ellipse(x,mid+24,4,4,light);
    rect(x,mid+21,1,4,shadow);rect(x,mid+24,3,1,shadow);
    for(const d of [-11,11]){
      const u=x+d;
      peak(u,mid-18,2,15,shadow);rect(u-2,mid-4,5,y-mid+9,shadow);
      rect(u+2,mid-3,1,y-mid,edge);
      for(const i of [-4,2,12,18,30])rect(u-3,mid+i,7,1,night);
      rect(u,mid-20,1,3,light);
    }
    if(high>78){peak(x,mid+31,4,7,night);rect(x-3,mid+38,7,11,night);}
  }
  function leaves(x,y,r) {
    for(let i=0;i<r*3;i++) {
      const u=x+rand(r*2)-r,v=y+rand(r*2)-r;
      if((x-u)**2+(y-v)**2>r*r)continue;
      const a=2+rand(6);
      ellipse(u,v,a,a,rand(2)?'#092933':'#0c3940');
      for(let k=0;k<6;k++)rect(u+rand(2*a)-a,v+rand(a)-a,1+rand(4),2,rand(3)?'#16605a':'#317b6e');
    }
  }
  // Ferronnerie de la place Stanislas : volutes, couronne et bouquets de lanternes.
  function lamour(){
    const metal='#090f1e',bronze='#ae5724',gold='#ffb039',glint='#fff19a';
    const x=w,y=ledge;
    const s=Math.min(h/235,w/(narrow?340:510),1.55);
    const target=ctx, gate=document.createElement('canvas');
    gate.width=80; gate.height=128;
    ctx=gate.getContext('2d');
    function gild(u,v,a,b){
      rect(u,v,a,b,metal);rect(u+1,v+1,a-2,b-1,bronze);
      rect(u+1,v+b-2,a-2,2,gold);rect(u+2,v+b-1,Math.max(1,a-4),1,glint);
    }
    function curl(u,v,r,side=1){
      for(let i=0;i<=50;i++){
        const a=i*.14,d=r*(1-i/59);
        const xx=u+side*d*cos(a),yy=v+d*sin(a);
        rect(xx-1,yy-1,3,3,metal);rect(xx,yy,1,1,i%9<3?glint:gold);
      }
    }
    function lily(u,v){
      for (const d of [-1,1]){
        line(u,v+1,u+4*d,v+5,bronze,2);line(u,v+2,u+4*d,v+5,gold);
        rect(u+4*d,v+4,1,2,glint);
      }
      ellipse(u,v+6,1,3,gold);rect(u,v+6,1,3,glint);gild(u-2,v,5,3);
    }
    function lantern(u,v){
      let halo=ctx.createRadialGradient(u,v+9,1,u,v+9,19);
      halo.addColorStop(0,'#ffba43aa');halo.addColorStop(1,'#ff9b2900');
      rect(u-19,v-10,38,38,halo);
      rect(u-4,v+2,9,11,metal);rect(u-5,v+6,11,8,metal);
      rect(u-3,v+4,7,9,'#ffad33');rect(u-2,v+5,4,8,'#fffaaf');rect(u+2,v+4,1,9,bronze);
      gild(u-6,v+13,13,3);rect(u-4,v+16,9,2,metal);rect(u-2,v+18,5,2,metal);
      rect(u,v+19,1,4,gold);rect(u-1,v+20,3,1,glint);gild(u-4,v,9,4);
    }
    for(let j=0;j<48;j+=5){
      rect(j,0,2,60,metal);rect(j,42,1,9,gold);
      if(j%10===0)lily(j,59);
      curl(j+2,35,3);
    }
    for(let i=0;i<3;i++){
      const u=i*16+4;
      curl(u,50,7);curl(u+7,51,6,-1);curl(u,17,8,-1);
    }
    for(const v of [8,26,40,58])gild(0,v,47,4);
    for(let i=0;i<46;i++) {
      const v=63+round(12*Math.cos(i/29));
      rect(i,v,1,4,metal);rect(i,v+2,1,1,gold);
    }
    curl(9,69,8,-1);curl(21,66,6);lily(4,76);lily(19,72);
    rect(39,0,10,95,metal);rect(40,0,1,92,gold);rect(46,0,1,92,bronze);
    for(const v of [2,10,38,58,62,76,90])gild(36,v,16,4);
    for(const d of [-1,1]){
      curl(44+9*d,77,8,-d);curl(44+6*d,64,5,d);
      line(44,78,44+14*d,88,metal,3);line(44,80,44+14*d,90,gold);
      lantern(44+14*d,88);
    }
    lily(44,48);lantern(44,96);
    ctx=target;ctx.save();
    ctx.translate(x,y);ctx.scale(-1,-1);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(gate,0,0,round(gate.width*s),round(gate.height*s));
    ctx.restore();
  }
  function balcony() {
    front=layer();
    // Branches qui encadrent la vue.
    const size=Math.min(round(w*.063),30);
    for(const side of [1,-1]) {
      const x=side===1?0:w-1;
      line(x,round(h*.14),x+side*size*3,0,night,3);
      for(let i=0;i<6;i++)leaves(x+side*round(size*i*.56),round((5-i)*h*.023)-5,size);
    }
    for(let x=-10;x<w+8;x+=20){
      rect(x,ledge,2,h-ledge,night);rect(x+10,ledge,1,h-ledge,night);
      for(let i=0;i<28;i++){
        rect(x+5+4*cos(i/4),ledge+10+5*sin(i/4),1,1,night);
        rect(x+15+4*cos(i/4),ledge+10+5*sin(i/4),1,1,night);
      }
    }
    rect(0,ledge,w,5,night);rect(0,ledge,w,1,'#c36d53');rect(0,ledge+3,w,1,teal);
    for(let x=0;x<w;x+=90){rect(x,ledge-1,4,h-ledge,night);ellipse(x+1,ledge-3,3,3,night);}
    lamour();
    for(const x of [0,23,48,w-22,w-1]){
      leaves(x,h-10,21);
      for(let i=0;i<15;i++){
        const a=x+rand(34)-17,b=h-7-rand(23);
        line(a,b,x,h,'#145952',2);
        ellipse(a,b,2,2,i%3?'#c65349':coral);rect(a-1,b-1,2,1,light);
      }
    }
  }
  function build(){
    const width=host.clientWidth,height=host.clientHeight;
    if(!width||!height)return;
    const scale=Math.max(1.4,width/680,height/420,Math.min(3,width/470,height/276));
    const nw=round(width/scale),nh=round(height/scale);
    if(w===nw&&h===nh)return;
    w=canvas.width=nw;h=canvas.height=nh;
    seed=9851;stars=[];windows=[];
    narrow=w/h<1.12;
    horizon=round(h*(narrow?.795:.737));
    ledge=round(h*.925);cat=round(w*(narrow?.68:.76));
    sunX=round(w*(narrow?.715:.765));sunY=horizon-round(h*.129);
    radius=Math.max(10,round(Math.min(h*.084,w*.078)));
    sunset();
    town=layer();hills();
    if(h>150) cathedral(round(w*(narrow?.065:.12)),horizon-6);
    houses(horizon+12,false);
    basilica(round(w*(narrow?.225:.21)),horizon+8,round(Math.max(63,Math.min(158,h*(narrow?.235:.455)))));
    for(let i=0;i<10;i++) leaves(i%2?w-rand(27):rand(27),horizon+rand(28),16);
    houses(round(h*.89),true);
    const shadow=ctx.createLinearGradient(0,ledge-32,0,h);
    shadow.addColorStop(0,'#02162100');shadow.addColorStop(1,'#01111bbd');
    rect(0,ledge-32,w,h,shadow);
    balcony();
    paint();
  }
  function watch(t) {
    const x=cat,y=ledge;
    // Le chat suit du regard le passage des martinets.
    for(let i=0;i<23;i++) {
      const a=t*.07-i*.12;
      rect(x+5+i,y-3+sin(i*.23)*2+sin(a)*i*.29,3,3,night);
    }
    ellipse(x+2,y-8,8,8,night);ellipse(x,y-14,6,9,night);
    ellipse(x-2,y-22,7,6,night);
    peak(x-7,y-31,3,8,night);peak(x+3,y-31,3,8,night);
    line(x-7,y-31,x-9,y-24,coral);line(x-9,y-24,x-7,y-19,coral);
    line(x+3,y-31,x+5,y-23,'#f69467');line(x+5,y-23,x+3,y-17,'#dd805a');
    line(x+3,y-17,x+9,y-11,'#be6956');
    line(x-6,y-16,x-6,y-6,'#be6956');
    // Deux pans indépendants flottent à partir du nœud sur le côté.
    line(x-6,y-15,x+4,y-17,'#ff263b',2);
    for(let i=0;i<19;i++){
      const wave=sin((t-i)*.23)*i*.15;
      const Y=y-16+wave;
      rect(x-7-i,Y-i*.24,1,i>16?2:3,'#fa263d');
      rect(x-7-i,Y-i*.24,1,1,'#ff8264');
      if(i<15)rect(x-7-i,Y+i*.33,1,i>12?2:3,'#ee1235');
    }
    rect(x-9,y-18,4,5,'#d50e30');rect(x-8,y-17,2,2,'#ff8569');
  }
  let frame=0,visible=false,timer;
  function paint() {
    if(!sky)return;
    const t=frame++;
    ctx=pen;
    ctx.drawImage(sky,0,0);
    for(const [x,y,d] of stars){
      const v=(t+d)%76;
      if(v>15)rect(x,y,1,1,'#d7fcf3a0');
      if(v>=48&&v<53){
        rect(x-1,y,3,1,light);rect(x,y-1,1,3,light);
      }
    }
    for(let i=0;i<11;i++) {
      const x=(i*89+Math.floor(t/(6+i%3)))%(w+95)-67;
      const y=sunY+round(sin(i*3.83)*radius*1.2);
      rect(x,y,24+i*2,1,'#ffd68c99');rect(x+8,y+1,12+i*2,1,'#ffad7c99');
    }
    for(let i=0;i<7;i++){
      const x=(t+round(w*.75)+i*10)%(w+90)-45;
      const y=sunY-radius-10+round(3*sin(t/14+i)+Math.abs(3-i)*3);
      const v=[-1,-1,0,1,0][(Math.floor(t/2)+i)%5];
      for(const d of [-1,1])line(x,y,x+2*d,y+v*2,blue);
    }
    ctx.drawImage(town,0,0);
    for(const [x,y,b] of windows)if((x*7+y+t)%230<65)rect(x,y,b,b*2,'#162b38c9');
    ctx.drawImage(front,0,0);
    watch(t);
  }
  function sync(){
    clearInterval(timer);
    if(visible && !motion.matches && !document.hidden)timer=setInterval(paint,1000/12);
  }
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();});
  const bars=[document.querySelector('.topbar'),document.querySelector('#proto-nav'),document.querySelector('.trial')].filter(Boolean);
  function measure() {
    const height=bars.reduce((sum,bar)=>sum+bar.getBoundingClientRect().height,0);
    document.documentElement.style.setProperty('--nav-height',height+'px');
    document.documentElement.style.setProperty('--top-height',bars[0].getBoundingClientRect().height+'px');
    build();
  }
  const sizer=new ResizeObserver(measure);
  bars.forEach(bar=>sizer.observe(bar));
  sizer.observe(host);observer.observe(canvas);
  motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  measure();
  return ()=>{
    document.documentElement.style.removeProperty('--nav-height');
    document.documentElement.style.removeProperty('--top-height');
    clearInterval(timer);observer.disconnect();sizer.disconnect();
    motion.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);
  };
};
