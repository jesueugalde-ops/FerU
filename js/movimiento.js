/* Decide qué versión del movimiento corre. Agrega #anterior a la dirección para ver la de navegadores viejos */
(function(){
  var raiz=document.documentElement;
  var menos=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var liga=window.CSS&&CSS.supports&&CSS.supports('animation-timeline: view()');
  if(location.hash==='#anterior')liga=false;
  var T=function(s){return [].slice.call(document.querySelectorAll(s))};

  /* Cada pieza sabe su lugar en la fila */
  [['.v2-frentes article',1],['.v2-plano',1],['.dr-4 .paso-editorial',1]].forEach(function(g){
    T(g[0]).forEach(function(e,k){e.style.setProperty('--i',k)});
  });

  var escena=document.querySelector('.planos-escena'),hojas=escena.querySelector('.v2-hojas');
  function mide(){
    var a=hojas.offsetHeight;
    escena.style.setProperty('--alto',a+'px');
    escena.classList.toggle('sin-fijo',a>innerHeight-72-24);
  }
  mide();addEventListener('resize',mide);addEventListener('load',mide);
  if(document.fonts)document.fonts.ready.then(mide);

  if(menos)return;
  raiz.classList.add('mov');
  mide();
  if(!liga&&'IntersectionObserver' in window){
    raiz.classList.add('io');
    var ojo=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('ya');ojo.unobserve(e.target)}})},{rootMargin:'0px 0px -18% 0px'});
    T('.lm-espejo>div,.lm-cierra,.v2-frentes .v2-foto2,.pr-antes li:not(.pr-cab),.dr-4,.v2-plano').forEach(function(e){ojo.observe(e)});
  }
})();
