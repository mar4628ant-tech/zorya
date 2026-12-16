/* Zorya · página. Sin librerías. Un solo bucle requestAnimationFrame para todos los canvas. */
(function(){
  var D=document,H=D.documentElement;
  var reducir=H.getAttribute("data-anim")==="no";
  var movil=matchMedia("(max-width:820px)").matches||matchMedia("(pointer:coarse)").matches;
  var dpr=Math.min(window.devicePixelRatio||1,1.5);
  var $=function(i){return D.getElementById(i);};
  var clamp=function(v,a,b){return v<a?a:v>b?b:v;};
  if(reducir)H.classList.add("rm");
  var FX=window.__zfx={flash:0,burst:null,fps:0,frames:0};

  /* ---------- bucle único ---------- */
  var tareas=[],raf=0,last=0,fc=0,fT=0,sc=0;
  function tick(ms){
    raf=requestAnimationFrame(tick);
    var dt=Math.min(.05,(ms-last)/1000||.016); last=ms; fc++; FX.frames++;
    if(ms-fT>1000){FX.fps=Math.round(fc*1000/(ms-fT));fc=0;fT=ms;}
    sc=window.pageYOffset||0;
    for(var i=0;i<tareas.length;i++){var k=tareas[i];if(k.vis)k.draw(ms/1000,dt);}
  }
  function arranca(){if(!raf&&!reducir){last=performance.now();fT=last;fc=0;raf=requestAnimationFrame(tick);}}
  function para(){if(raf){cancelAnimationFrame(raf);raf=0;}}
  D.addEventListener("visibilitychange",function(){if(D.hidden)para();else arranca();});
  function tarea(draw,vis){var k={vis:!!vis,draw:draw};tareas.push(k);return k;}
  function observa(el,k,margen,extra){
    if(!("IntersectionObserver" in window)){k.vis=true;return;}
    new IntersectionObserver(function(es){var v=es[0].isIntersecting;k.vis=v;if(extra)extra(v);},{rootMargin:margen||"0px"}).observe(el);
  }

  /* ---------- cielo vivo ---------- */
  var cs=$("cielo"),cx=cs.getContext("2d"),aur=D.createElement("canvas"),ax=aur.getContext("2d");
  var W=0,Hh=0,estrellas=[],fondo=null,ptr={x:0,y:0,tx:0,ty:0},fuga=null,proxFuga=4,aurF=0;
  var BANDAS=[
    {c:"140,211,255",a:.20,y:.26,amp:.07,ph:0,sp:.11,hh:.34,f:2.6},
    {c:"139,123,255",a:.17,y:.18,amp:.06,ph:2.1,sp:.08,hh:.30,f:3.4},
    {c:"96,175,255",a:.11,y:.36,amp:.08,ph:4.2,sp:.06,hh:.28,f:1.9}
  ];
  function tamano(){
    W=innerWidth;Hh=innerHeight;
    cs.width=Math.round(W*dpr);cs.height=Math.round(Hh*dpr);
    aur.width=Math.max(60,Math.ceil(W/9));aur.height=Math.max(60,Math.ceil(Hh/9));
    fondo=cx.createLinearGradient(0,0,0,Hh);fondo.addColorStop(0,"#04060d");fondo.addColorStop(.55,"#070c1b");fondo.addColorStop(1,"#0c1430");
    var n=movil?70:150,sem=7;function r(){sem=(sem*16807)%2147483647;return sem/2147483647;}
    estrellas=[];for(var i=0;i<n;i++){estrellas.push({x:r(),y:r(),z:.15+r()*.85,r:.5+r()*1.1,f:r()*6.28,s:.6+r()*2.2});}
    pintaAurora(0);
    pintaCielo(0,0);
  }
  function pintaAurora(t){
    var w=aur.width,h=aur.height,st=1;ax.clearRect(0,0,w,h);ax.globalCompositeOperation="lighter";
    for(var b=0;b<BANDAS.length;b++){
      var B=BANDAS[b],base=B.y*h,amp=B.amp*h,hh=B.hh*h;
      for(var x=-4;x<=w+4;x+=st){
        var u=x/w,y=base+Math.sin(u*B.f+t*B.sp+B.ph)*amp+Math.sin(u*7.3-t*B.sp*1.7)*amp*.35;
        var len=hh*(.6+.4*Math.sin(u*5+t*.3+B.ph)),fa=B.a*(.55+.45*Math.sin(u*3.1-t*.2+B.ph*2));
        var g=ax.createLinearGradient(0,y-len*.18,0,y+len);
        g.addColorStop(0,"rgba("+B.c+",0)");g.addColorStop(.2,"rgba("+B.c+","+fa.toFixed(3)+")");g.addColorStop(1,"rgba("+B.c+",0)");
        ax.fillStyle=g;ax.fillRect(x,y-len*.18,st,len*1.18);
      }
    }
  }
  function pintaCielo(t,dt){
    cx.setTransform(dpr,0,0,dpr,0,0);
    cx.globalCompositeOperation="source-over";cx.globalAlpha=1;
    cx.fillStyle=fondo;cx.fillRect(0,0,W,Hh);
    cx.globalAlpha=.95;cx.imageSmoothingQuality="high";cx.drawImage(aur,-14,-14,W+28,Hh+28);cx.globalAlpha=1;
    var px=ptr.x,py=ptr.y,k,i;
    for(i=0;i<estrellas.length;i++){
      k=estrellas[i];
      var x=((k.x*W+px*26*k.z)%W+W)%W, y=(((k.y*Hh-sc*.07*k.z+py*16*k.z)%Hh)+Hh)%Hh;
      var a=reducir?.7:.3+.7*(.5+.5*Math.sin(t*k.s+k.f));
      cx.fillStyle="rgba("+(k.z>.7?"220,240,255":"170,200,255")+","+(a*(.4+k.z*.6)).toFixed(2)+")";
      cx.fillRect(x,y,k.r,k.r);
      if(k.r>1.3&&a>.8){cx.fillStyle="rgba(140,211,255,"+(a*.15).toFixed(2)+")";cx.fillRect(x-1,y-1,k.r+2,k.r+2);}
    }
    if(!reducir){
      proxFuga-=dt;
      if(!fuga&&proxFuga<=0){fuga={x:Math.random()*W*.8+W*.1,y:Math.random()*Hh*.35,vx:(Math.random()<.5?-1:1)*(380+Math.random()*200),vy:170+Math.random()*80,t:0};proxFuga=5+Math.random()*7;}
      if(fuga){
        fuga.t+=dt;fuga.x+=fuga.vx*dt;fuga.y+=fuga.vy*dt;
        var al=Math.max(0,1-fuga.t/1.1),L=.13;
        var gx=cx.createLinearGradient(fuga.x,fuga.y,fuga.x-fuga.vx*L,fuga.y-fuga.vy*L);
        gx.addColorStop(0,"rgba(235,248,255,"+al+")");gx.addColorStop(1,"rgba(140,211,255,0)");
        cx.strokeStyle=gx;cx.lineWidth=1.6;cx.beginPath();cx.moveTo(fuga.x,fuga.y);cx.lineTo(fuga.x-fuga.vx*L,fuga.y-fuga.vy*L);cx.stroke();
        if(al<=0)fuga=null;
      }
    }
    if(FX.flash>.01){
      var f=cx.createRadialGradient(W/2,Hh*.45,0,W/2,Hh*.45,Math.max(W,Hh)*.7);
      f.addColorStop(0,"rgba(190,230,255,"+(FX.flash*.5).toFixed(3)+")");f.addColorStop(1,"rgba(140,211,255,0)");
      cx.fillStyle=f;cx.fillRect(0,0,W,Hh);
      FX.flash*=Math.pow(.2,dt*1.2);
    }
  }
  tamano();
  var cielo=tarea(function(t,dt){
    ptr.x+=(ptr.tx-ptr.x)*.06;ptr.y+=(ptr.ty-ptr.y)*.06;
    if((aurF++%3)===0)pintaAurora(t);
    pintaCielo(t,dt);
  },!reducir);
  var anchoPrev=innerWidth,altoPrev=innerHeight;
  addEventListener("resize",function(){if(innerWidth!==anchoPrev||Math.abs(innerHeight-altoPrev)>140){anchoPrev=innerWidth;altoPrev=innerHeight;tamano();medir();}},{passive:true});
  if(!reducir){
    addEventListener("pointermove",function(e){if(e.pointerType==="touch")return;ptr.tx=e.clientX/innerWidth-.5;ptr.ty=e.clientY/innerHeight-.5;},{passive:true});
    addEventListener("deviceorientation",function(e){if(e.gamma==null)return;ptr.tx=clamp(e.gamma/45,-.5,.5);ptr.ty=clamp((e.beta-45)/60,-.5,.5);},{passive:true});
  } else addEventListener("scroll",function(){},{passive:true});

  /* ---------- aro de la entrada ---------- */
  var ec=$("aro-c"),ex=ec.getContext("2d"),ent=$("entrada"),eT0=0,eP=[],eN=movil?10:22;
  for(var q=0;q<eN;q++)eP.push({a:Math.random()*6.28,v:(.5+Math.random()*.9)*(Math.random()<.5?-1:1),r:1+Math.random()*.35,s:1+Math.random()*1.6});
  var ew=0,eh=0;
  function eTam(){ew=innerWidth;eh=innerHeight;ec.width=Math.round(ew*dpr);ec.height=Math.round(eh*dpr);}
  function pintaAro(t,dt){
    if(!eT0)eT0=t;var tt=t-eT0;
    ex.setTransform(dpr,0,0,dpr,0,0);ex.clearRect(0,0,ew,eh);
    var cxx=ew/2,cyy=eh*.42,R=clamp(Math.min(ew,eh)*.16,52,92)*(1+.03*Math.sin(tt*2.1));
    var prog=reducir?1:Math.min(1,tt/1.8),ease=1-Math.pow(1-prog,3);
    ex.lineCap="round";ex.globalCompositeOperation="lighter";
    var p=[[14,.05],[8,.1],[4.5,.22],[2.2,.95]];
    for(var i=0;i<p.length;i++){ex.lineWidth=p[i][0];ex.strokeStyle="rgba(140,211,255,"+p[i][1]+")";ex.beginPath();ex.arc(cxx,cyy,R,-Math.PI/2,-Math.PI/2+ease*Math.PI*2);ex.stroke();}
    if(ease>.6){ /* almohadillas de los audífonos */
      var al=Math.min(1,(ease-.6)/.4);
      for(var s=0;s<2;s++){var c0=s?0:Math.PI;
        for(i=0;i<3;i++){ex.lineWidth=[16,11,7][i];ex.strokeStyle="rgba(140,211,255,"+[.06,.12,.7][i]*al+")";ex.beginPath();ex.arc(cxx,cyy,R,c0-.2,c0+.2);ex.stroke();}}
    }
    if(!reducir){
      for(i=0;i<eP.length;i++){
        var k=eP[i];k.a+=k.v*dt*.8;
        for(var j=0;j<5;j++){var aa=k.a-j*k.v*.05,rr=R*k.r*(1+.05*Math.sin(tt*k.s+i));
          ex.fillStyle="rgba(190,230,255,"+(.7-j*.14)*Math.min(1,ease)+")";ex.beginPath();ex.arc(cxx+Math.cos(aa)*rr,cyy+Math.sin(aa)*rr*.96,2.4-j*.35,0,6.283);ex.fill();}
      }
    }
    var b=FX.burst;
    if(b){
      var u=(t-b.t0);
      if(u>1.5){FX.burst=null;}else{
        var rad=R+u*Math.max(ew,eh)*.9,al2=Math.max(0,1-u/1.25);
        ex.lineWidth=3+8*al2;ex.strokeStyle="rgba(200,236,255,"+al2*.8+")";ex.beginPath();ex.arc(cxx,cyy,rad,0,6.283);ex.stroke();
        ex.lineWidth=14;ex.strokeStyle="rgba(140,211,255,"+al2*.15+")";ex.beginPath();ex.arc(cxx,cyy,rad*.97,0,6.283);ex.stroke();
        for(i=0;i<b.p.length;i++){var q2=b.p[i],d=R+q2.v*(1-Math.pow(1-Math.min(1,u/1.2),2))*1.2,ca=Math.max(0,1-u/1.3);
          ex.fillStyle="rgba(210,240,255,"+ca+")";ex.beginPath();ex.arc(cxx+Math.cos(q2.a)*d,cyy+Math.sin(q2.a)*d,q2.r*ca+.4,0,6.283);ex.fill();}
      }
    }
    ex.globalCompositeOperation="source-over";
  }
  var aroT=tarea(pintaAro,false);
  FX.aro=function(v){aroT.vis=v;if(v){eTam();if(reducir)pintaAro(0,0);}};
  FX.explota=function(){
    FX.flash=1;
    if(reducir)return;
    var n=movil?40:90,p=[];for(var i=0;i<n;i++)p.push({a:Math.random()*6.283,v:Math.min(innerWidth,innerHeight)*(.25+Math.random()*.7),r:1+Math.random()*2});
    FX.burst={t0:performance.now()/1000,p:p};
  };
  addEventListener("resize",function(){if(aroT.vis)eTam();},{passive:true});

  /* ---------- giro 360 con el scroll ---------- */
  var gs=$("conocela"),gc=$("giro-c"),gv=$("g-vis"),gx=gc.getContext("2d"),NF=48,fr=[],cur=-1,iniciado=false,gTop=0,gTot=1;
  var frs=[].slice.call(D.querySelectorAll("#frs .fr")),pasos=[].slice.call(D.querySelectorAll(".pasos i")),actF=0,brU=-1;
  function carga(){
    if(iniciado)return;iniciado=true;
    var sig=0,vivos=0,orden=[];for(var k=0;k<NF;k++)orden.push(k);
    function otro(){
      while(vivos<6&&sig<NF){(function(i){
        var im=new Image();im.decoding="async";vivos++;
        im.onload=im.onerror=function(){vivos--;if(im.naturalWidth&&(i===cur||cur<0))pintaF(cur<0?0:cur);otro();};
        im.src="assets/giro/g"+(i<10?"0":"")+i+".webp";fr[i]=im;})(orden[sig++]);}
    }
    otro();
  }
  function pintaF(i){
    var im=fr[i],d=0;
    while((!im||!im.complete||!im.naturalWidth)&&d<NF){d++;im=fr[(i+d)%NF];if(!im||!im.complete||!im.naturalWidth)im=fr[(i-d+NF)%NF];}
    if(!im||!im.naturalWidth)return;
    gx.clearRect(0,0,gc.width,gc.height);gx.drawImage(im,0,0,gc.width,gc.height);cur=i;
  }
  function activa(n){
    if(n===actF)return;actF=n;
    frs.forEach(function(f,i){f.classList.toggle("on",i===n);});
    pasos.forEach(function(f,i){f.classList.toggle("on",i<=n);});
  }
  function medir(){
    gTop=gs.getBoundingClientRect().top+(window.pageYOffset||0);gTot=Math.max(1,gs.offsetHeight-innerHeight);
    medirLinea();
  }
  if(!reducir){
    var gk=tarea(function(){
      var p=clamp((sc-gTop)/gTot,0,1),i=Math.min(NF-1,Math.round(p*(NF-1)));
      if(i!==cur)pintaF(i);
      activa(p<.34?0:p<.67?1:2);
      var br=Math.round((.72+.28*Math.sin(p*6.283*3))*20)/20;
      if(br!==brU){brU=br;gv.style.setProperty("--br",br);}
    },false);
    observa(gs,gk,"150% 0px",function(v){if(v)carga();});
  } else {
    $("arrastra").hidden=false;
    var ang=0,drag=false,x0=0,a0=0;
    carga();
    gc.addEventListener("pointerdown",function(e){drag=true;x0=e.clientX;a0=ang;try{gc.setPointerCapture(e.pointerId);}catch(x){}});
    gc.addEventListener("pointermove",function(e){if(!drag)return;var w=gc.getBoundingClientRect().width||200;ang=a0-(e.clientX-x0)/w*NF*1.2;var i=((Math.round(ang)%NF)+NF)%NF;if(i!==cur)pintaF(i);});
    var fin=function(){drag=false;};gc.addEventListener("pointerup",fin);gc.addEventListener("pointercancel",fin);
    gc.tabIndex=0;gc.setAttribute("role","img");gc.setAttribute("aria-label","Zorya de cuerpo entero; arrástrala para girarla");gc.removeAttribute("aria-hidden");
    gc.addEventListener("keydown",function(e){var d=e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:0;if(!d)return;ang+=d*2;pintaF(((Math.round(ang)%NF)+NF)%NF);e.preventDefault();});
  }

  /* ---------- cómo funciona: pulso por la línea ---------- */
  var lin=$("linea"),hilo=$("hilo"),pulso=$("pulso"),hf=$("hilo-f"),pa=[].slice.call(lin.querySelectorAll(".paso")),cs0=[],L=1,encend=-1;
  function medirLinea(){
    var h0=hilo.getBoundingClientRect().top;L=Math.max(1,hilo.offsetHeight);cs0=pa.map(function(p){var n=p.querySelector(".n").getBoundingClientRect();return n.top+n.height/2-h0;});
  }
  if(!reducir){
    var acc=0,hecho=false,lk=tarea(function(t,dt){
      if(hecho)return;
      acc+=dt;var ph=acc,p=clamp(ph/7.5,0,1);p=p*p*(3-2*p)*.6+p*.4;
      var y=p*L;pulso.style.transform="translateY("+y+"px)";hf.style.transform="scaleY("+p+")";
      var n=encend;for(var i=0;i<cs0.length;i++)if(y>=cs0[i]-3&&i>n)n=i;
      if(n!==encend){encend=n;pa.forEach(function(el,i){el.classList.toggle("lit",i<=n);});}
      if(ph>=8){hecho=true;pa.forEach(function(el){el.classList.add("lit");});hf.style.transform="";lin.classList.add("hecho");}
    },false);
    observa(lin,lk,"0px",function(v){if(v)medirLinea();});
  }

  /* ---------- haces del baile ---------- */
  var bs=$("baile"),hc=$("haces"),hx=hc.getContext("2d"),hw=0,hh2=0,PAL=[[255,110,180],[255,184,76],[80,220,255],[160,130,255]];
  function hTam(){var r=bs.getBoundingClientRect();hw=Math.max(200,Math.round(r.width/2));hh2=Math.max(200,Math.round(r.height/2));hc.width=hw;hc.height=hh2;}
  function color(t){var p=(t*.07)%PAL.length,i=Math.floor(p),f=p-i,a=PAL[i],b=PAL[(i+1)%PAL.length];return [a[0]+(b[0]-a[0])*f|0,a[1]+(b[1]-a[1])*f|0,a[2]+(b[2]-a[2])*f|0];}
  function pintaHaces(t){
    hx.clearRect(0,0,hw,hh2);hx.globalCompositeOperation="lighter";
    var n=movil?4:7,c=color(t),i;
    for(i=0;i<n;i++){
      var ox=hw*(.12+.76*i/(n-1)),ang=Math.sin(t*.35+i*1.3)*.55,len=hh2*1.1,x1=ox+Math.sin(ang)*len,w=hw*.07*(1+.4*Math.sin(t*.5+i));
      var cc=color(t+i*2.1),g=hx.createLinearGradient(ox,0,x1,len);
      g.addColorStop(0,"rgba("+cc[0]+","+cc[1]+","+cc[2]+",.28)");g.addColorStop(1,"rgba("+cc[0]+","+cc[1]+","+cc[2]+",0)");
      hx.fillStyle=g;hx.beginPath();hx.moveTo(ox-3,0);hx.lineTo(ox+3,0);hx.lineTo(x1+w,len);hx.lineTo(x1-w,len);hx.closePath();hx.fill();
    }
    var f=hx.createRadialGradient(hw/2,hh2,0,hw/2,hh2,hw*.55);f.addColorStop(0,"rgba("+c[0]+","+c[1]+","+c[2]+",.28)");f.addColorStop(1,"rgba("+c[0]+","+c[1]+","+c[2]+",0)");
    hx.fillStyle=f;hx.fillRect(0,0,hw,hh2);
  }
  hTam();
  if(!reducir){var hk=tarea(pintaHaces,false);observa(bs,hk,"0px");addEventListener("resize",hTam,{passive:true});}
  else pintaHaces(2);

  /* ---------- cifras que cuentan ---------- */
  var nums=[].slice.call(D.querySelectorAll(".num")),cuenta=null;
  function fmt(v,d){return v.toFixed(d).replace(".",",");}
  if(!reducir&&nums.length){
    nums.forEach(function(n){n.textContent=fmt(0,+n.dataset.dec||0);});
    var ck=tarea(function(t){
      if(!cuenta)cuenta=t;var u=clamp((t-cuenta)/1.5,0,1),e=1-Math.pow(1-u,3);
      nums.forEach(function(n){n.textContent=fmt(+n.dataset.n*e,+n.dataset.dec||0);});
      if(u>=1)ck.vis=false;
    },false);
    var sp=$("spec");
    if("IntersectionObserver" in window){var so=new IntersectionObserver(function(es){if(es[0].isIntersecting){ck.vis=true;so.disconnect();}},{threshold:.35});so.observe(sp);}
    else nums.forEach(function(n){n.textContent=fmt(+n.dataset.n,+n.dataset.dec||0);});
  }

  /* ---------- tarjetas: brillo en el borde e inclinación ---------- */
  var fino=matchMedia("(hover:hover) and (pointer:fine)").matches;
  if(fino&&!reducir){
    [].forEach.call(D.querySelectorAll(".tarj"),function(c){
      var tilt=!c.classList.contains("plano");
      c.addEventListener("pointermove",function(e){
        var r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
        c.style.setProperty("--mx",x+"px");c.style.setProperty("--my",y+"px");
        if(tilt){c.style.setProperty("--ry",((x/r.width-.5)*7).toFixed(2)+"deg");c.style.setProperty("--rx",((.5-y/r.height)*7).toFixed(2)+"deg");}
      });
      c.addEventListener("pointerleave",function(){c.style.setProperty("--rx","0deg");c.style.setProperty("--ry","0deg");});
    });
  }

  /* ---------- videos y aparición ---------- */
  var vids=[].slice.call(D.querySelectorAll("video"));
  if(reducir){vids.forEach(function(v){v.removeAttribute("autoplay");v.pause();});}
  else if("IntersectionObserver" in window){
    var o=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){var p=v.play();if(p&&p.catch)p.catch(function(){});}else v.pause();});},{threshold:.15});
    vids.forEach(function(v){o.observe(v);});
  } else {vids.forEach(function(v){var p=v.play();if(p&&p.catch)p.catch(function(){});});}
  var rev=[].slice.call(D.querySelectorAll(".rev"));
  if(reducir||!("IntersectionObserver" in window)){rev.forEach(function(r){r.classList.add("in");});}
  else{var o2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");o2.unobserve(e.target);}});},{threshold:.12});rev.forEach(function(r){o2.observe(r);});}

  medir();
  addEventListener("load",medir);
  if(D.fonts&&D.fonts.ready)D.fonts.ready.then(medir);
  arranca();
})();

/* Entrada "Despiértala": solo corre con JS. La hora es la del reloj del visitante; nada sale de su navegador. */
(function(){
  var H=document.documentElement, reducir=H.getAttribute("data-anim")==="no", FX=window.__zfx;
  var $=function(i){return document.getElementById(i);};
  var ent=$("entrada"),img=$("zorya"),bur=$("burbuja"),txt=$("b-txt"),T=txt.querySelector(".t"),R=txt.querySelector(".r"),
      voz=$("b-voz"),hora=$("hora"),saltar=$("saltar-i"),desl=$("desliza"),esc=$("escena");
  var visto=false; try{visto=!!localStorage.getItem("zorya-visto");}catch(e){}
  var h=new Date().getHours();
  var per=h<6?"madrugada":h<12?"manana":h<19?"tarde":"noche";
  var TXT={
    madrugada:"Hola. ¿Tú también sigues despierto? Soy Zorya.",
    manana:"¡Buenos días! Soy Zorya. Qué bueno que llegaste.",
    tarde:"¡Buenas tardes! Soy Zorya. Qué bueno que llegaste.",
    noche:"¡Buenas noches! Soy Zorya. Qué bueno que llegaste.",
    sigue:"Vivo en tu computadora. Baja y te cuento cómo.",
    volviste:"¡Volviste! Qué gusto verte otra vez."
  };
  var QUIETA="assets/saludo-cuerpo-quieta.webp", timers=[], audio=null, fin=false, silencio=false, gen=0;
  function later(f,ms){var t=setTimeout(f,ms);timers.push(t);return t;}
  function marcar(){try{localStorage.setItem("zorya-visto","1");}catch(e){}}
  function pon(s){T.textContent=s.slice(0,0);R.textContent=s;}
  function completo(s){T.textContent=s;R.textContent="";}
  function ponHora(){var d=new Date();$("hora-v").textContent=("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2);hora.hidden=false;}
  function inertes(v){[].forEach.call(document.body.children,function(n){if(n!==ent&&n!==saltar&&n.tagName!=="SCRIPT"&&n.tagName!=="CANVAS"){if(v)n.setAttribute("inert","");else n.removeAttribute("inert");}});}
  function sonar(clave){
    var a=new Audio("assets/voz/"+clave+".mp3"); a.preload="auto"; audio=a;
    var p=a.play(); return {a:a,p:p&&p.then?p:Promise.resolve()};
  }
  function escribe(s,ms,a){
    var g=gen; bur.classList.add("habla"); pon(s);
    return new Promise(function(ok){
      var t0=Date.now(),n=s.length,iv=setInterval(function(){
        if(g!==gen||fin){clearInterval(iv);return ok();}
        var k;
        if(a&&a.ended)k=n;
        else if(a&&a.duration>0&&!a.paused)k=Math.ceil(n*Math.min(1,a.currentTime/(a.duration*.9)));
        else k=Math.floor((Date.now()-t0)/ms);
        k=Math.min(k,n); T.textContent=s.slice(0,k); R.textContent=s.slice(k);
        if(k>=n&&(!a||a.ended||a.paused)){clearInterval(iv);bur.classList.remove("habla");later(ok,a?250:600);}
      },30);
    });
  }
  function decir(clave){
    var s=TXT[clave],ms=45;
    if(silencio)return escribe(s,ms,null);
    var r;try{r=sonar(clave);}catch(e){silencio=true;return escribe(s,ms,null);}
    var ya=false;
    return new Promise(function(ok){
      var to=setTimeout(function(){if(!ya){ya=true;r.a.pause();audio=null;escribe(s,ms,null).then(ok);}},2000);
      r.p.then(function(){if(ya)return;ya=true;clearTimeout(to);escribe(s,ms,r.a).then(ok);},
        function(){if(ya)return;ya=true;clearTimeout(to);audio=null;escribe(s,ms,null).then(ok);});
    });
  }
  /* Saludo en cada carga (sin sonido) y en el cierre: se reproduce una vez con un blob nuevo y vuelve a la quieta. */
  var saludoBlob=null,pedido=null;
  function bajaSaludo(){
    if(pedido)return pedido;
    pedido=(window.fetch?fetch("assets/saludo-cuerpo.webp").then(function(r){return r.ok?r.blob():null;}).then(function(b){saludoBlob=b;return b;}).catch(function(){return null;}):Promise.resolve(null));
    return pedido;
  }
  function saluda(el){
    if(reducir)return;
    bajaSaludo().then(function(b){
      el.src=(b&&window.URL)?URL.createObjectURL(b):("assets/saludo-cuerpo.webp?t="+Date.now());
      setTimeout(function(){el.src=QUIETA;},3800);
    });
  }
  /* Cierre (2026-12-15): de frente y con la mano arriba aunque no haya movimiento; con movimiento saluda una vez. */
  function saludaFrente(el){
    if(reducir)return;
    var im=new Image(), u="assets/saludo-frente.webp?t="+Date.now();
    im.onload=function(){el.src=u;setTimeout(function(){el.src="assets/saludo-frente-quieta.webp";},2500);};
    im.src=u; // se cambia solo ya bajado: mientras baja sigue la quieta
  }
  function alVer(el,umbral,f){
    if(!("IntersectionObserver" in window)){f();return;}
    var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){o.disconnect();f();}},{threshold:umbral});o.observe(el);
  }
  var cierreImg=$("zorya-c");
  if(cierreImg&&!reducir)alVer(cierreImg,.6,function(){saludaFrente(cierreImg);});
  function terminar(){
    if(fin)return; fin=true; gen++; timers.forEach(clearTimeout);
    if(audio){try{audio.pause();}catch(e){}}
    bur.classList.remove("habla"); bur.hidden=false; completo(TXT.sigue); ponHora();
    img.src=QUIETA; esc.classList.remove("mat"); saltar.hidden=true; ent.hidden=true; FX.aro(false); inertes(false);
    H.classList.add("hab","armado"); H.classList.remove("ent"); marcar();
    desl.classList.add("late");
  }
  // El saludo se baja mientras la pantalla espera el toque; un blob nuevo lo hace empezar desde el cuadro 0.
  var saludoUrl=null;
  if(window.fetch&&window.URL&&!visto){fetch("assets/saludo-cuerpo.webp").then(function(r){return r.ok?r.blob():null;}).then(function(b){if(b)saludoUrl=URL.createObjectURL(b);}).catch(function(){});}
  function despertar(sin){
    if(ent.hidden||ent.classList.contains("abre"))return;
    silencio=!!sin; marcar();
    FX.explota();
    ent.classList.add("abre"); saltar.hidden=false; inertes(false);
    img.onerror=function(){img.onerror=null;img.src=QUIETA;};
    img.src=saludoUrl||("assets/saludo-cuerpo.webp?t="+Date.now()); saludoUrl=null;
    later(function(){H.classList.add("hab");esc.classList.add("mat");ponHora();},250);
    later(function(){esc.classList.remove("mat");},2300);
    later(function(){bur.hidden=false;},500);
    later(function(){
      decir(per).then(function(){
        if(fin)return; img.src=QUIETA; H.classList.add("armado");
        return decir("sigue");
      }).then(function(){ if(!fin)terminar(); });
    },600);
    later(function(){ent.hidden=true;FX.aro(false);},1700);
  }
  /* visitas siguientes: sin pantalla de toque. Con movimiento reducido la entrada sigue, porque el saludo
     solo empieza con un toque del visitante; lo demás aparece sin transiciones (estilo.css). */
  function estatico(clave){
    H.classList.remove("ent"); ent.hidden=true; saltar.hidden=true;
    bur.hidden=false; completo(TXT[clave]); ponHora(); marcar();
    voz.hidden=false;
    voz.onclick=function(){
      try{if(audio)audio.pause();var a=new Audio("assets/voz/"+clave+".mp3");audio=a;
        bur.classList.add("habla");a.onended=a.onerror=function(){bur.classList.remove("habla");};
        var p=a.play();if(p&&p.catch)p.catch(function(){bur.classList.remove("habla");});}catch(e){}
    };
  }
  if(visto&&reducir){estatico("volviste");}
  else if(visto){
    estatico("volviste");
    alVer(esc,.5,function(){later(function(){saluda(img);},400);});
    bur.classList.add("habla"); pon(TXT.volviste); var t0=Date.now();
    var iv=setInterval(function(){var k=Math.floor((Date.now()-t0)/45);T.textContent=TXT.volviste.slice(0,k);R.textContent=TXT.volviste.slice(k);if(k>=TXT.volviste.length){clearInterval(iv);bur.classList.remove("habla");}},30);
  }
  else{
    if("scrollRestoration" in history)history.scrollRestoration="manual";
    scrollTo(0,0); ent.hidden=false; FX.aro(true); inertes(true); desl.classList.remove("late");
    $("despertar").focus({preventScroll:true});
    ent.addEventListener("click",function(e){despertar(e.target===$("sin"));});
    document.addEventListener("keydown",function(e){
      if(e.key==="Escape"&&!ent.hidden&&!ent.classList.contains("abre"))despertar(true);
    });
    saltar.addEventListener("click",function(){if(!ent.hidden&&!ent.classList.contains("abre"))silencio=true;terminar();});
    saltar.hidden=false;
  }
})();

/* Interruptor de animaciones: "zorya-anim" = si | no | vacío (como el sistema). Se aplica recargando. */
(function(){
  var H=document.documentElement,$=function(i){return document.getElementById(i);},v=H.getAttribute("data-anim");
  var g="";try{g=localStorage.getItem("zorya-anim")||"";}catch(e){}
  function pon(x){try{localStorage.setItem("zorya-anim",x);}catch(e){}location.reload();}
  var sw=$("sw");
  $("sw-si").style.opacity=v==="si"?1:.45;$("sw-no").style.opacity=v==="no"?1:.45;
  sw.onclick=function(){pon(v==="si"?"no":"si");};
  if(!g&&matchMedia("(prefers-reduced-motion: reduce)").matches){var pl=$("pildora");pl.hidden=false;$("pil-si").onclick=function(){pon("si");};}
})();
