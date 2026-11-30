/* Secuencia de bienvenida navideña. Solo anima el login; no toca autenticación. */
(function(){
 "use strict";
 function playSantaWelcome(){
  var screen=document.getElementById("loginScreen");
  var stage=document.getElementById("naSantaStage");
  var santa=document.getElementById("naSantaWalker");
  var bag=document.getElementById("naSantaBag");
  var burst=document.getElementById("naSantaBurst");
  if(!screen||!stage||!santa||!bag||!burst)return;
  if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches){
   screen.classList.add("na-santa-ready");stage.classList.add("na-santa-finished");return;
  }
  screen.classList.add("na-santa-playing");
  santa.classList.add("na-walk");
  window.setTimeout(function(){santa.classList.add("na-bend");},2150);
  window.setTimeout(function(){bag.classList.add("na-bag-drop");},2600);
  window.setTimeout(function(){burst.classList.add("na-boom");},3450);
  window.setTimeout(function(){
   screen.classList.remove("na-santa-playing");
   screen.classList.add("na-santa-ready");
   stage.classList.add("na-santa-finished");
  },4050);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",playSantaWelcome,{once:true});
 else playSantaWelcome();
})();