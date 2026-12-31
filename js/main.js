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
  document.querySelectorAll('[data-pause=marquee]').forEach(function(b){
    pauser(b); b.addEventListener('click',function(){ b.previousElementSibling.classList.toggle('is-paused'); });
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
