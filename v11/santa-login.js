/* Animación navideña del login NER. No interviene en autenticación ni datos. */
(function(){
  "use strict";
  function iniciarAnimacionSanta(){
    var screen=document.getElementById("loginScreen");
    var stage=document.getElementById("naSantaStage");
    if(!screen||!stage)return;
    if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      screen.classList.add("na-santa-ready");
      stage.classList.add("na-santa-finished");
      return;
    }
    screen.classList.add("na-santa-playing");
    window.setTimeout(function(){
      screen.classList.remove("na-santa-playing");
      screen.classList.add("na-santa-ready");
      stage.classList.add("na-santa-finished");
    },3400);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciarAnimacionSanta,{once:true});
  else iniciarAnimacionSanta();
})();