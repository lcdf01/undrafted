// Passaggio fluido tra le pagine: il logo UNDRAFTED che si vede (quello grande, o quello del menu se si è scorsa
// la pagina) si sposta nella posizione che ha nella pagina nuova. I browser che non lo supportano cambiano pagina e basta.
(function(){
  function logo(){
    var grande=document.querySelector('.logo-hero img,.tappa-logo .marchio');
    if(grande){ var r=grande.getBoundingClientRect(); if(r.bottom>56 && r.top<innerHeight) return grande; }
    return document.querySelector('.brand img');
  }
  function muovi(e){
    var el=e.viewTransition && logo(); if(!el) return;
    el.style.viewTransitionName='marchio';
    function togli(){ el.style.viewTransitionName=''; }
    e.viewTransition.finished.then(togli,togli);
  }
  window.addEventListener('pageswap',muovi);
  window.addEventListener('pagereveal',muovi);
})();
