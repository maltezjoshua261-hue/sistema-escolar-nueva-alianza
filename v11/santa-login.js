/* Animación navideña del login NER. Secuencia SVG; no interviene en autenticación ni datos. */
(function(){
  "use strict";
  function iniciarAnimacionSanta(){
    var screen=document.getElementById("loginScreen");
    var stage=document.getElementById("naSantaStage");
    var santa=document.getElementById("naSantaWalker");
    var bag=document.getElementById("naSantaBag");
    var burst=document.getElementById("naSantaBurst");
    if(!screen||!stage||!santa||!bag||!burst)return;

    if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      screen.classList.add("na-santa-ready");
      stage.classList.add("na-santa-finished");
      return;
    }

    screen.classList.add("na-santa-playing");

    // 1. Santa entra caminando desde la izquierda.
    window.requestAnimationFrame(function(){
      santa.classList.add("na-walk");
    });

    // 2. Se detiene y se agacha para dejar la bolsa.
    window.setTimeout(function(){
      santa.classList.remove("na-walk");
      santa.classList.add("na-bend");
    },2100);

    // 3. La bolsa cae al suelo.
    window.setTimeout(function(){
      bag.classList.add("na-bag-drop");
    },2650);

    // 4. Efecto de impacto y aparición del login.
    window.setTimeout(function(){
      burst.classList.add("na-boom");
    },3450);

    window.setTimeout(function(){
      screen.classList.remove("na-santa-playing");
      screen.classList.add("na-santa-ready");
      stage.classList.add("na-santa-finished");
    },4100);
  }

  if(document.readyState==="loading"){
    document.addEventListener("DOMContentLoaded",iniciarAnimacionSanta,{once:true});
  }else{
    iniciarAnimacionSanta();
  }
})();