/* La base del viaje. Funciona en cualquier teléfono: no necesita 3D.
   Enciende y apaga los textos, las etiquetas y los cuadros del viaje según el avance.
   Si el aparato tiene fuerza, carga el 3D encima y le cede el lugar; si el 3D falla o va lento, la base sigue. */
(function () {
  var D = __MARCAS__;
  var raiz = document.documentElement, $$ = function (q) { return Array.prototype.slice.call(document.querySelectorAll(q)); }, $ = function (q) { return document.querySelector(q); };
  var quieto = matchMedia('(prefers-reduced-motion: reduce)');
  function lim(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function suave(a, b, v) { var t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  // cada escena mide lo que mide en la pantalla de verdad
  var esc = $$('.parada').slice(0, 8), cierre = $('.cierre'), T = [];
  function mide() { T = esc.map(function (e) { return e.getBoundingClientRect().top + scrollY; }); T.push(esc[7].getBoundingClientRect().bottom + scrollY); }
  // la primera escena dura más: entras por la visera, adentro el viaje te espera a que elijas, y sigues
  var PASO = [[0, 0], [.36, .553], [.70, .567], [1, 1]];
  // y la segunda también: los conceptos se construyen uno por uno y se quedan un rato para leerlos juntos
  var PASO1 = [[0, 1], [.32, 1.38], [.62, 1.46], [1, 2]];
  // y en el mapa, cuando ya están las cinco identidades
  var PASO5 = [[0, 5], [.34, 5.42], [.62, 5.47], [1, 6]];
  function dobla(L, x, a, b) { for (var i = 1; i < L.length - 1 && x > L[i][a]; i++); var p = L[i - 1], q = L[i]; return p[b] + (q[b] - p[b]) * (x - p[a]) / (q[a] - p[a]); }
  function meta() { var j = 0; while (j < 7 && scrollY >= T[j + 1]) j++; var f = (scrollY - T[j]) / (T[j + 1] - T[j]); return lim(j === 0 ? dobla(PASO, f, 0, 1) : j === 1 ? dobla(PASO1, f, 0, 1) : j === 5 ? dobla(PASO5, f, 0, 1) : j + f, 0, 8); }
  function altura(S) { if (S < 1) S = dobla(PASO, S, 1, 0); else if (S < 2) S = 1 + dobla(PASO1, S, 1, 0); else if (S >= 5 && S < 6) S = 5 + dobla(PASO5, S, 1, 0); var j = Math.min(7, Math.floor(S)); return T[j] + (S - j) * (T[j + 1] - T[j]) + (S >= 8 ? innerHeight * .35 : 0); }
  function mapa(S) { return S <= 6.42 ? S : S < 7.42 ? 6.42 : S - 1; }

  // los cuadros: en qué avance entra cada uno y a qué escena pertenece (se acercan juntos)
  var ENTRA = [.66, .95, 1.06, 1.17, 1.30, 1.72, 2.2, 2.68, 2.95, 3.08, 3.66, 4.25, 4.60, 4.84, 4.97, 5.12, 5.30, 5.72, 6.02, 6.12, 6.26, 6.62, 7.66, 7.90];
  var GRUPO = [[0, .8, 1], [.66, 1.72, 1.06], [1.72, 2.68, 1.12], [2.68, 3.66, 1.07], [3.66, 4.6, 1.10], [4.6, 5.72, 1.05], [5.72, 7.66, 1.06], [7.66, 8.1, 1.05]];
  var DE = [1, 1, 1, 1, 1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 7, 7];
  var caja = document.createElement('div'); caja.className = 'cuadros'; caja.setAttribute('aria-hidden', 'true');
  var poster = $('.espera'); poster.parentNode.insertBefore(caja, poster.nextSibling); var pim = poster.querySelector('img');
  var ims = ENTRA.map(function (_, i) { var m = new Image(); m.alt = ''; m.decoding = 'async'; m.onload = function () { m.va = 1; pide(); }; caja.appendChild(m); return m; });
  // el acercamiento a la visera: seis fotos que crecen con la medida exacta de la cámara
  var ES = [0, .32, .40, .46, .51, .56], EN = [0, .32, .40, .46, .51, .524], en = ES.map(function (_, i) { if (!i) { pim.va = 1; return pim; } var m = new Image(); m.alt = ''; m.decoding = 'async'; m.className = 'en'; m.onload = function () { m.va = 1; pide(); }; caja.insertBefore(m, ims[0]); return m; });
  function lugar(S) { var g = D[forma].e, i = 1; while (i < g.length - 1 && S > g[i][0]) i++; var a = g[i - 1], b = g[i], t = (S - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] * Math.pow(b[3] / a[3], t)]; }
  function acerca(hay) {
    var i, u = 0, o = [], d = D[forma], k = Math.max(W / d.w, H / d.h), an = d.w * k, al = d.h * k, ox = (W - an) / 2, q = lugar(Math.min(S, .62));
    for (i = 0; i < 6; i++) { o[i] = en[i].va && (!quieto.matches || !i || i === 5) ? (i ? suave(EN[i], EN[i] + .022, S) : 1) : 0; if (o[i] >= .999) u = i; }
    for (i = 0; i < 6; i++) {
      var m = en[i], ve = hay && i >= u && o[i] > .004; m.style.visibility = ve ? 'visible' : 'hidden'; m.style.opacity = ve ? o[i].toFixed(3) : 0; if (!ve) continue;
      var a = lugar(ES[i]), z = quieto.matches ? 1 : Math.max(1, q[2] / a[2]), x = ox + q[0] * an - z * (ox + a[0] * an), y = q[1] * al - z * a[1] * al; if (z === 1) x = y = 0;
      m.style.transform = 'translate(' + lim(x, W - z * W, 0).toFixed(1) + 'px,' + lim(y, H - z * H, 0).toFixed(1) + 'px) scale(' + z.toFixed(4) + ')';
    }
  }
  var forma = '', W = 0, H = 0, S = 0, activa = true, corre = false;
  function escoge() { var a = innerWidth / innerHeight, f = a <= .6 ? 't' : a <= .95 ? 'i' : 'c'; if (f !== forma) { forma = f; ims.forEach(function (m) { m.va = 0; m.removeAttribute('src'); m.dataset.s = ''; }); en.forEach(function (m, i) { if (i) { m.va = 0; m.src = 'img/v/' + f + '/e' + i + '.webp'; } }); } }
  function carga(i) { var m = ims[i]; if (m && !m.dataset.s) { m.dataset.s = 1; m.src = 'img/v/' + forma + '/' + (i < 10 ? '0' : '') + i + '.webp'; } }

  var textos = $$('.parada .txt'), dentro = $('.dentro'), piezas = $$('.pieza'), velo = $('.velo'), botones = $$('.orbita button'), plumas = $$('.penacho path'), paradas = [0, 1.4, 2.1, 3.02, 4.1, 5.45, 6.36, 7.14, 8];
  function visto(el, o) { el.style.opacity = o.toFixed(3); el.style.visibility = o > .01 ? 'visible' : 'hidden'; }

  // pone un concepto en su punto, sin que se salga de la pantalla ni se meta debajo del menú
  function pega(el, x, y, tope) {
    var s = el.firstChild, w = s.offsetWidth, lado = el.classList.contains('izq'), hilo = W > 1100 ? 54 : 20, der = W / H < .95 ? 44 : 20;
    x = lado ? lim(x, w + hilo + 10, W - 20) : lim(x, w / 2 + 10, W - w / 2 - der); y = lim(y, tope || (lado ? 96 : 168), H - 40);
    el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
  }
  function pinta() {
    var P = mapa(S), i, n = ims.length, ult = -1, op = [], g, f, d = D[forma];
    // de atrás para adelante: solo se dibujan el cuadro de arriba y el que se está yendo
    for (i = 0; i < n; i++) { op[i] = ims[i].va ? suave(ENTRA[i] - .035, ENTRA[i] + .035 + (DE[i] !== DE[i - 1] ? .05 : 0), S) : 0; if (op[i] >= .999) ult = i; }
    for (i = 0; i < n; i++) {
      var ve = i >= ult && op[i] > .004; ims[i].style.opacity = ve ? op[i].toFixed(3) : 0; ims[i].style.visibility = ve ? 'visible' : 'hidden'; ims[i].style.willChange = ve ? 'transform,opacity' : 'auto';
      if (ve) { g = GRUPO[DE[i]]; f = quieto.matches ? 1 : 1 + (g[2] - 1) * lim((S - g[0]) / (g[1] - g[0]), 0, 1); ims[i].style.transform = 'scale(' + f.toFixed(4) + ')'; }
    }
    acerca(ult < 0);
    for (i = 0; i < n; i++) if (S > ENTRA[i] - .8 && S < ENTRA[i] + .9) carga(i);

    // etiquetas: su lugar viene medido de cada cuadro
    var arriba = -1; for (i = 0; i < n; i++) if (op[i] > .5) arriba = i;
    var puestas = {}, marcas = arriba >= 0 ? d.m[arriba] : [], k = Math.max(W / d.w, H / d.h), an = d.w * k, al = d.h * k; g = arriba >= 0 ? GRUPO[DE[arriba]] : 0; f = g && !quieto.matches ? 1 + (g[2] - 1) * lim((S - g[0]) / (g[1] - g[0]), 0, 1) : 1;
    var fin = arriba < 0 ? 0 : suave(g[1] + .02, g[1] - .06, S), estrecho = W / H < .95;
    marcas.forEach(function (m) { puestas[m[0]] = 1; var el = piezas[m[0]], x = W / 2 + ((m[1] - .5) * an) * f, y = H / 2 + ((m[2] - .5) * al) * f, r = estrecho ? Math.min(96, W * .25) : 70; if (m[0] > 4 && m[0] < 10) { pega(el, x, y, estrecho ? 158 : 112); el.style.opacity = fin; el.style.visibility = 'visible'; return; } if (m[0] < 5) { pega(el, x, y); el.style.opacity = fin * suave(.84 + m[0] * .115, .90 + m[0] * .115, S); el.style.visibility = 'visible'; return; } if (H < 620 && estrecho && m[0] === 11) y = Math.max(y, 200); el.style.transform = 'translate(' + lim(x, r, W - r).toFixed(1) + 'px,' + lim(y, estrecho ? 162 : 128, H - 60).toFixed(1) + 'px)'; el.style.opacity = fin; el.style.visibility = fin > .02 ? 'visible' : 'hidden'; });
    piezas.forEach(function (el, j) { if (!puestas[j]) { el.style.opacity = 0; el.style.visibility = 'hidden'; } });
    comunes(S, P);
  }
  // esto vale igual con 3D y sin 3D
  function comunes(S, P) {
    var ve = 0; textos.forEach(function (x, j) {
      var o = j === 8 ? suave(7.78, 7.96, S) * suave(.52, .92, cierre.getBoundingClientRect().top / innerHeight) : j === 7 ? suave(6.66, 6.94, S) * suave(7.60, 7.44, S) : j === 0 ? suave(.32, .14, S) : suave(j - .32, j - .04, P) * (j === 1 ? suave(1.62, 1.50, P) : j === 5 ? suave(5.64, 5.52, P) : suave(j + .62, j + .44, P)) * (j === 6 ? 1 - suave(6.38, 6.54, S) : 1);
      visto(x, o); x.style.pointerEvents = o < .4 ? 'none' : ''; if (j < 8) ve = Math.max(ve, o); });
    var od = suave(.475, .542, S) * suave(.70, .61, S); visto(dentro, od); dentro.style.pointerEvents = od < .4 ? 'none' : '';
    velo.style.opacity = ve.toFixed(3);
    var i = lim(Math.round(S - .08), 0, 8); if (raiz.dataset.i !== String(i)) { raiz.dataset.i = i; botones.forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }
    plumas.forEach(function (m, k) { m.classList.toggle('va', P > k + .96); });
  }

  // solo trabaja mientras la persona desliza; si está leyendo, descansa
  var ultS = -1, antes = 0;
  function bucle(ah) {
    if (!activa) { corre = false; return; }
    var dt = Math.min(.06, (ah - antes) / 1000 || .016), m = meta(); antes = ah; S += (m - S) * (quieto.matches ? 1 : 1 - Math.exp(-dt * 9)); if (Math.abs(m - S) < .0006) S = m;
    pinta(); if (S === m && ultS === m) { corre = false; return; } ultS = S; requestAnimationFrame(bucle);
  }
  function pide() { if (activa && !corre) { corre = true; ultS = -1; antes = performance.now(); requestAnimationFrame(bucle); } }
  function todo() { W = innerWidth; H = poster.querySelector('img').clientHeight || innerHeight; escoge(); mide(); pide(); }
  addEventListener('scroll', pide, { passive: true }); addEventListener('resize', todo); addEventListener('load', todo); if (document.fonts && document.fonts.ready) document.fonts.ready.then(todo);

  function va(y) { scrollTo({ top: y, behavior: quieto.matches ? 'auto' : 'smooth' }); }
  botones.forEach(function (b, j) { b.addEventListener('click', function () { va(altura(paradas[j])); }); });
  var entrar = document.getElementById('entrar'); if (entrar) entrar.addEventListener('click', function () { va(altura(.56)); });
  var volver = document.getElementById('volver'); if (volver) volver.addEventListener('click', function () { va(0); });

  var base = self.base = { comunes: comunes, pega: pega, meta: meta, mapa: mapa, altura: altura, mide: mide,
    // el 3D ya está listo y se enciende encima; la base descansa cuando ya no se ve
    cede: function () { activa = false; raiz.classList.add('listo'); setTimeout(function () { if (!activa) caja.style.display = 'none'; }, 1700); },
    sigue: function () { activa = true; raiz.classList.remove('listo'); raiz.classList.add('sin3d'); raiz.dataset.modo = 'ligero'; caja.style.display = ''; S = meta(); pide(); } };
  // el rombo que se toca vuela hacia la visera: ese punto, en la foto de la entrada
  self.viaje = { altura: altura, punto: function () { var r = innerWidth / innerHeight; return r <= .6 ? [innerWidth * .66, innerHeight * .24] : r <= .95 ? [innerWidth * .60, innerHeight * .27] : [innerWidth * .74, innerHeight * .40]; } };
  todo(); S = meta(); pinta();

  // ¿Aguanta el 3D? Todos empiezan con los cuadros. El 3D se carga encima solo si el aparato y la conexión alcanzan;
  // si el navegador no lo permite, falla o va lento, se quedan los cuadros. ?ligero y ?3d sirven para comparar
  var q = location.search, red = navigator.connection || {}, tel = Math.min(screen.width, screen.height) < 700;
  var puede = /[?&]3d/.test(q) || (!/[?&]ligero/.test(q) && !quieto.matches && !red.saveData && (navigator.deviceMemory || 8) >= 4 && (navigator.hardwareConcurrency || 8) >= 4 && (!tel || !red.effectiveType || red.effectiveType === '4g'));
  if (puede) { try { puede = !!document.createElement('canvas').getContext('webgl2'); } catch (e) { puede = false; } }
  raiz.dataset.modo = puede ? '3d' : 'ligero';
  if (puede) addEventListener('load', function () { var s = document.createElement('script'); s.src = 'viaje3d.js'; s.async = true; s.onerror = function () { raiz.dataset.modo = 'ligero'; }; document.body.appendChild(s); });
})();
