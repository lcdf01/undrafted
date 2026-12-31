(function(){
  var target=new Date('2027-06-12T09:30:00+02:00').getTime();
  function tick(){
    var ms=Math.max(0,target-Date.now());
    var d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);
    document.getElementById('cd-d').textContent=d;
    document.getElementById('cd-h').textContent=h;
    document.getElementById('cd-m').textContent=m;
  }
  if(document.getElementById('cd-d')){ tick(); setInterval(tick,30000); }
  var nav=document.getElementById('nav'),btn=document.getElementById('menu');
  btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o)});
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Pulsante Ferma/Riprendi per ogni contenuto che si muove da solo (WCAG 2.2.2).
  function pauser(btn){
    var on=false; if(!btn||reduce) return function(){return false};
    btn.hidden=false;
    btn.addEventListener('click',function(){ on=!on; btn.textContent=on?btn.textContent.replace('Ferma','Riprendi'):btn.textContent.replace('Riprendi','Ferma'); });
    return function(){return on};
  }
  document.querySelectorAll('[data-carousel]').forEach(function(c){
    var t=c.querySelector('.track');
    function step(){var s=t.querySelector('.slide');return s?s.getBoundingClientRect().width+14:300}
    c.querySelector('[data-prev]').addEventListener('click',function(){t.scrollBy({left:-step()})});
    function next(){ if(t.scrollLeft+t.clientWidth>=t.scrollWidth-4){t.scrollTo({left:0})}else{t.scrollBy({left:step()})} }
    c.querySelector('[data-next]').addEventListener('click',next);
    var paused=false,stopped=pauser(c.querySelector('[data-pause]'));
    ['mouseenter','touchstart','focusin'].forEach(function(e){c.addEventListener(e,function(){paused=true},{passive:true})});
    ['mouseleave','focusout'].forEach(function(e){c.addEventListener(e,function(){paused=false})});
    c.addEventListener('touchend',function(){setTimeout(function(){paused=false},4000)},{passive:true});
    if(!reduce) setInterval(function(){ if(!paused && !stopped() && !document.hidden) next(); },3500);
  });
  var bgs=document.querySelectorAll('.hero-bg img'),bi=0;
  // Le foto dopo la prima si scaricano solo a pagina caricata, e mai con il movimento ridotto.
  if(bgs.length>1 && !reduce) window.addEventListener('load',function(){
    bgs.forEach(function(i){ if(i.dataset.src) i.src=i.dataset.src; });
    var stopped=pauser(document.querySelector('[data-pause=hero]'));
    setInterval(function(){ if(stopped()) return; var n=bgs[(bi+1)%bgs.length]; if(!n.complete) return; bgs[bi].classList.remove('on'); bi=(bi+1)%bgs.length; n.classList.add('on'); },5000);
  });
  // La striscia è scritta una volta sola nella pagina: qui si ripete quanto basta anche per gli schermi larghi.
  if(!reduce) document.querySelectorAll('.nastro').forEach(function(n){ for(var i=0;i<5;i++) n.parentNode.appendChild(n.cloneNode(true)); });
  document.querySelectorAll('[data-pause=marquee]').forEach(function(b){
    pauser(b); b.addEventListener('click',function(){ b.previousElementSibling.classList.toggle('is-paused'); });
  });
  // Conto alla rovescia per l'apertura delle iscrizioni: le cifre girano come su un tabellone.
  var ap=document.getElementById('apertura'),intro=document.documentElement.classList.contains('intro');
  if(ap){
    var apre=new Date(ap.dataset.apertura).getTime(),gruppi=[];
    ap.querySelectorAll('[data-cifre]').forEach(function(b){
      b.textContent='';
      var quante=gruppi.length?+b.dataset.cifre:Math.max(b.dataset.cifre,String(Math.floor((apre-Date.now())/864e5)).length);
      var g=[]; for(var i=0;i<quante;i++){ var c=document.createElement('span'); c.className='cifra'; c.textContent='0'; b.appendChild(c); g.push(c); }
      gruppi.push(g);
    });
    var gira=function(c,cifra,giri){
      if(reduce || !c.animate){ c.textContent=cifra; return; }
      var mezzo=giri?45:130;
      c.animate({transform:['rotateX(0)','rotateX(-90deg)']},{duration:mezzo,easing:'ease-in'}).onfinish=function(){
        c.textContent=giri?(+cifra+10-giri%10)%10:cifra;
        c.animate({transform:['rotateX(90deg)','rotateX(0)']},{duration:mezzo,easing:'ease-out'}).onfinish=function(){ if(giri) gira(c,cifra,giri-1); };
      };
    };
    var orologio,conta=function(primo){
      var ms=apre-Date.now();
      if(ms<=0){ clearInterval(orologio); ap.innerHTML='<p><strong>Le iscrizioni sono aperte.</strong></p>'; return; }
      var min=Math.ceil(ms/6e4),val=[Math.floor(min/1440),Math.floor(min%1440/60),min%60],n=0;
      gruppi.forEach(function(g,i){
        var t=String(val[i]).padStart(g.length,'0');
        g.forEach(function(c,k){ n++; if(primo) gira(c,t[k],5+n*2); else if(c.dataset.v!==t[k]) gira(c,t[k],0); c.dataset.v=t[k]; });
      });
      // Su un dispositivo lento i giri potrebbero restare a metà: dopo 2 secondi si mostra comunque il valore giusto.
      setTimeout(function(){ gruppi.forEach(function(g){ g.forEach(function(c){
        if(c.textContent===c.dataset.v) return;
        if(c.getAnimations) c.getAnimations().forEach(function(a){ a.cancel(); });
        c.textContent=c.dataset.v;
      }); }); },2000);
    };
    var parti=function(){ setTimeout(function(){ conta(true); orologio=setInterval(conta,5000); },intro?900:250); };
    if(!('IntersectionObserver' in window) || Date.now()>=apre) parti();
    else new IntersectionObserver(function(v,oss){
      if(v.some(function(x){return x.isIntersecting})){ oss.disconnect(); parti(); }
    },{threshold:.5}).observe(ap.querySelector('.tabellone'));
  }

  // Prima visita: i pezzi del logo arrivano da fuori e si uniscono. Riquadri [x1,y1,x2,y2] nelle misure del logo (1270x391).
  var logo=document.querySelector('.logo-hero img');
  if(intro && logo && logo.animate) logo.decode().then(function(){
    var pezzi=[[0,0,83,163],[83,0,175,163],[0,163,175,322],[175,0,286,163],[286,0,350,163],[175,163,247,322],[247,163,350,322],
      [350,0,501,322],[501,0,642,322],[642,0,789,322],[789,0,897,322],[897,0,1011,322],[1011,0,1122,322],[1122,0,1270,322],[1040,322,1270,391]];
    pezzi.forEach(function(p,i){
      var c=logo.cloneNode(),pc=function(v,tot){return v/tot*100+'%'};
      c.alt=''; c.className='pezzo';
      c.style.clipPath='inset('+[pc(p[1],391),pc(1270-p[2],1270),pc(391-p[3],391),pc(p[0],1270)].join(' ')+')';
      c.style.transformOrigin=pc((p[0]+p[2])/2,1270)+' '+pc((p[1]+p[3])/2,391);
      logo.parentNode.appendChild(c);
      var a=i*2.4,x=Math.cos(a)*(90+i%3*40),y=Math.sin(a)*(80+i%4*30);
      c.animate([{opacity:0,transform:'translate('+x+'px,'+y+'px) rotate('+(i%2?50:-50)+'deg) scale(.6)'},{opacity:1,offset:.35},{opacity:1,transform:'none'}],
        {duration:750,delay:i*25,easing:'cubic-bezier(.2,.9,.25,1.08)',fill:'both'});
    });
    setTimeout(function(){
      document.documentElement.classList.remove('intro');
      logo.parentNode.querySelectorAll('.pezzo').forEach(function(c){c.remove()});
    },1200);
  }).catch(function(){});

  // Piccolo rimbalzo dei pulsanti d'iscrizione, al passaggio del mouse e al tocco.
  if(!reduce) document.querySelectorAll('a.btn[href*="251352451014343"],a.btn[href="#iscrizioni"]').forEach(function(b){
    function rimbalza(e){
      if(!b.animate || (e.type==='pointerenter' && e.pointerType!=='mouse')) return;
      b.animate({transform:['none','translateY(-7px) scale(1.04)','translateY(0) scale(1.03,.95)','translateY(-3px)','none']},{duration:520,easing:'ease-out'});
    }
    b.addEventListener('pointerenter',rimbalza); b.addEventListener('pointerdown',rimbalza);
  });

  // I numeri salgono da zero quando si arriva alla sezione.
  if(!reduce && 'IntersectionObserver' in window) document.querySelectorAll('#numeri .big').forEach(function(el){
    var testo=el.textContent,m=/^(\d+)(.*)$/.exec(testo);
    if(!m || el.getBoundingClientRect().top<innerHeight) return;
    el.textContent='0'+m[2];
    new IntersectionObserver(function(v,oss){
      if(!v.some(function(x){return x.isIntersecting})) return;
      oss.disconnect();
      var inizio=performance.now();
      (function passo(ora){
        var t=Math.min(1,Math.max(0,(ora-inizio)/1200));
        el.textContent=t<1?Math.round(m[1]*(1-Math.pow(1-t,3)))+m[2]:testo;
        if(t<1) requestAnimationFrame(passo);
      })(inizio);
    },{threshold:.6}).observe(el);
  });
  // Il video di Instagram sostituisce la foto solo quando lo si apre (vedi privacy.html#cookie).
  document.querySelectorAll('[data-reel]').forEach(function(a){
    a.addEventListener('click',function(e){
      if(e.ctrlKey||e.metaKey||e.shiftKey) return;
      e.preventDefault();
      var f=document.createElement('iframe');
      f.src='https://www.instagram.com/reel/'+encodeURIComponent(a.dataset.reel)+'/embed/';
      f.title=a.getAttribute('aria-label').replace('Guarda il video','Video di Instagram');
      f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
      a.replaceWith(f); f.focus();
    });
  });
  document.querySelectorAll('#menu-list a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');btn.setAttribute('aria-expanded','false')})});
})();
