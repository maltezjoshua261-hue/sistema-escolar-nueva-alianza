/* Animación de bienvenida del login NER. Aislada de autenticación y datos escolares. */
(function(){
  "use strict";
  function iniciarAnimacionPersonaje(){
    var screen=document.getElementById("loginScreen");
    var stage=document.getElementById("naSantaStage");
    var walker=document.getElementById("naSantaWalker");
    var bag=document.getElementById("naSantaBag");
    if(!screen||!stage||!walker||!bag)return;
    if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      screen.classList.add("na-santa-ready");
      stage.classList.add("na-santa-finished");
      return;
    }
    screen.classList.add("na-santa-playing");
    window.requestAnimationFrame(function(){walker.classList.add("na-walk");});
    window.setTimeout(function(){
      walker.classList.remove("na-walk");
      walker.classList.add("na-bend");
    },2100);
    window.setTimeout(function(){bag.classList.add("na-bag-drop");},2650);
    window.setTimeout(function(){
      screen.classList.remove("na-santa-playing");
      screen.classList.add("na-santa-ready");
    },4100);
    window.setTimeout(function(){
      walker.classList.remove("na-bend");
      walker.classList.add("na-walk-away");
    },4450);
  }
  if(document.readyState==="loading"){
    document.addEventListener("DOMContentLoaded",iniciarAnimacionPersonaje,{once:true});
  }else{iniciarAnimacionPersonaje();}
})();
