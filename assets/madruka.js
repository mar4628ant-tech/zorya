/* Pestañas de la sección del programa. */
(function(){
  var tabs=[].slice.call(document.querySelectorAll('.pestanas [role="tab"]')),pie=document.getElementById("pie-prog");
  var PIE={"t-hoy":"Lo que toca ahora, lo que viene, tus pendientes y tu música, con ella a un lado.","t-charla":"Tu plática con ella, guardada en tu PC. Si dijo algo que no hizo, te avisa."};
  function ir(t){tabs.forEach(function(b){var on=b===t;b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1;document.getElementById(b.getAttribute("aria-controls")).hidden=!on;});if(pie)pie.textContent=PIE[t.id];}
  tabs.forEach(function(b,i){b.addEventListener("click",function(){ir(b)});b.addEventListener("keydown",function(e){var d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(d){var n=tabs[(i+d+tabs.length)%tabs.length];ir(n);n.focus();}});});
})();

/* Videos: botón para reproducir o pausar; tocar el video también. Lo que pausa la persona no se reanuda solo. */
(function(){
  var P='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>',S='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z"/></svg>';
  [].slice.call(document.querySelectorAll(".marco video")).forEach(function(v){
    var b=document.createElement("button"),baile=!!v.closest(".b-vid");
    b.type="button";b.className="play";v.parentNode.appendChild(b);
    function pinta(){var on=!v.paused;b.classList.toggle("on",on);b.innerHTML=(on?S:P)+"<span>"+(on?"Pausar":(baile?"Verla bailar":"Ver video"))+"</span>";b.setAttribute("aria-label",(on?"Pausar":"Reproducir")+" el video");}
    function cambia(){if(v.paused){v.dataset.pausa="";var p=v.play();if(p&&p.catch)p.catch(function(){});}else{v.dataset.pausa="1";v.pause();}}
    b.addEventListener("click",cambia);v.addEventListener("click",cambia);
    v.addEventListener("play",pinta);v.addEventListener("pause",pinta);pinta();
    var orig=v.play.bind(v);v.play=function(){if(v.dataset.pausa==="1")return Promise.resolve();return orig();};
  });
})();
