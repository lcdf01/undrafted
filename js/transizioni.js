// Passaggio fluido tra le pagine: gli elementi che si vedono in tutte e due le pagine si spostano dalla posizione
// vecchia a quella nuova. I browser che non lo supportano cambiano pagina e basta.
(function(){
  // tra gli elementi indicati, quello che si vede di più (56 px è l'altezza del menu)
  function visibile(sel){
    var scelto,max=0;
    document.querySelectorAll(sel).forEach(function(el){
      var r=el.getBoundingClientRect(),h=Math.min(r.bottom,innerHeight)-Math.max(r.top,56);
      if(h>max){ max=h; scelto=el; }
    });
    return scelto;
  }
  function muovi(e){
    if(!e.viewTransition) return;
    var parti={
      // il logo grande, o quello del menu se si è scorsa la pagina
      marchio:visibile('.logo-hero img,.tappa-logo .marchio')||document.querySelector('.brand img'),
      // la foto della testata, o quella della scheda della tappa
      foto:visibile('.hero-bg,.tappa > img'),
      'hero-testo':visibile('header.hero > .wrap'),
      'titolo-volley':visibile('[data-titolo=volley]')
    };
    Object.keys(parti).forEach(function(n){ if(parti[n]) parti[n].style.viewTransitionName=n; });
    function togli(){ Object.keys(parti).forEach(function(n){ if(parti[n]) parti[n].style.viewTransitionName=''; }); }
    e.viewTransition.finished.then(togli,togli);
  }
  window.addEventListener('pageswap',muovi);
  window.addEventListener('pagereveal',muovi);
})();
