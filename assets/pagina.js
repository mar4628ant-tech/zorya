/* Videos: se reproducen solo a la vista; con "reducir movimiento" quedan en su primer cuadro. */
(function(){
  var reducir=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var vids=[].slice.call(document.querySelectorAll("video"));
  if(reducir){vids.forEach(function(v){v.removeAttribute("autoplay");v.pause();});}
  else if("IntersectionObserver" in window){
    var o=new IntersectionObserver(function(es){es.forEach(function(e){
      var v=e.target; if(e.isIntersecting){var p=v.play(); if(p&&p.catch)p.catch(function(){});} else v.pause();
    });},{threshold:.15});
    vids.forEach(function(v){o.observe(v);});
  } else {vids.forEach(function(v){var p=v.play(); if(p&&p.catch)p.catch(function(){});});}
  var rev=[].slice.call(document.querySelectorAll(".rev"));
  if(reducir||!("IntersectionObserver" in window)){rev.forEach(function(r){r.classList.add("in");});}
  else{var o2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");o2.unobserve(e.target);}});},{threshold:.12});rev.forEach(function(r){o2.observe(r);});}
})();
