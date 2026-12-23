/* Dualito · componente robot (SVG + CSS puro). Requiere robot.css.
   API: var r = DualitoRobot.mount(el, {nivel, tam}); r.estado(x); r.energia(0..4); r.video(src); r.destruir() */
(function (root) {
  'use strict';
  var ESTADOS = ['neutro', 'feliz', 'curioso', 'pensando', 'cansado', 'dormido', 'olvido', 'despierta', 'guino', 'habla'];
  var uid = 0;

  function svg(k) {
    var a = function (n) { return n + k; };
    return '' +
    '<svg class="dr-svg" viewBox="0 0 200 190" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">' +
    '<defs>' +
      '<linearGradient id="' + a('cuerpo') + '" x1="0.25" y1="0" x2="0.75" y2="1">' +
        '<stop offset="0" stop-color="#F9F4E9"/><stop offset="0.45" stop-color="#F1E8D6"/><stop offset="1" stop-color="#D8CBB0"/></linearGradient>' +
      '<radialGradient id="' + a('luz') + '" cx="0.32" cy="0.2" r="0.6">' +
        '<stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + a('baja') + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0.55" stop-color="#8A7556" stop-opacity="0"/><stop offset="1" stop-color="#8A7556" stop-opacity="0.28"/></linearGradient>' +
      '<linearGradient id="' + a('aleta') + '" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#F6EEDF"/><stop offset="0.55" stop-color="#EBE0CB"/><stop offset="1" stop-color="#D3C5A8"/></linearGradient>' +
      '<linearGradient id="' + a('visor') + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#4A362E"/><stop offset="1" stop-color="#2E211C"/></linearGradient>' +
      '<linearGradient id="' + a('brillo') + '" x1="0" y1="0" x2="0.7" y2="1">' +
        '<stop offset="0" stop-color="#fff" stop-opacity="0.2"/><stop offset="0.4" stop-color="#fff" stop-opacity="0.04"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="' + a('bisel') + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#C9BB9E"/><stop offset="1" stop-color="#F7F1E4"/></linearGradient>' +
      '<radialGradient id="' + a('suelo') + '"><stop offset="0" stop-color="#5B4A3A" stop-opacity="0.32"/><stop offset="1" stop-color="#5B4A3A" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + a('hL') + '"><stop offset="0" stop-color="#9DB9DE" stop-opacity="0.6"/><stop offset="1" stop-color="#9DB9DE" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + a('hR') + '"><stop offset="0" stop-color="#E8944A" stop-opacity="0.6"/><stop offset="1" stop-color="#E8944A" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + a('oL') + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B2CBEA"/><stop offset="1" stop-color="#9DB9DE"/></linearGradient>' +
      '<linearGradient id="' + a('oR') + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0A768"/><stop offset="1" stop-color="#E8944A"/></linearGradient>' +
      '<clipPath id="' + a('cv') + '"><rect x="50" y="68" width="100" height="62" rx="29"/></clipPath>' +
      '<mask id="' + a('mL') + '" maskUnits="userSpaceOnUse" x="-30" y="-30" width="60" height="60"><rect x="-30" y="-30" width="60" height="60" fill="#fff"/><circle class="dr-corte" cx="0" cy="17" r="11" fill="#000"/></mask>' +
      '<mask id="' + a('mR') + '" maskUnits="userSpaceOnUse" x="-30" y="-30" width="60" height="60"><rect x="-30" y="-30" width="60" height="60" fill="#fff"/><circle class="dr-corte" cx="0" cy="17" r="11" fill="#000"/></mask>' +
    '</defs>' +
    '<ellipse class="dr-suelo" cx="100" cy="174" rx="72" ry="8" fill="url(#' + a('suelo') + ')"/>' +
    '<g class="dr-fig">' +
      /* pies */
      '<ellipse cx="70" cy="163" rx="17" ry="9" fill="#CDBFA3"/>' +
      '<ellipse cx="130" cy="163" rx="17" ry="9" fill="#CDBFA3"/>' +
      '<ellipse cx="70" cy="161" rx="15" ry="7" fill="#E4D8C0"/><ellipse cx="130" cy="161" rx="15" ry="7" fill="#E4D8C0"/>' +
      /* aletas traseras */
      '<g transform="translate(31 110)"><g class="dr-aleta dr-aleta-i dr-atras"><path d="M-8 0C-9.5 22-8.5 46-5 57C-2.5 63 3.5 63 6 57C9.5 46 9.5 22 8 0Z" fill="url(#' + a('aleta') + ')"/></g></g>' +
      '<g transform="translate(169 110)"><g class="dr-aleta dr-aleta-d dr-atras"><path d="M-8 0C-9.5 22-8.5 46-5 57C-2.5 63 3.5 63 6 57C9.5 46 9.5 22 8 0Z" fill="url(#' + a('aleta') + ')"/></g></g>' +
      /* cuerpo */
      '<path d="M100 40C150 40 177 78 177 115C177 147 147 164 100 164C53 164 23 147 23 115C23 78 50 40 100 40Z" fill="url(#' + a('cuerpo') + ')"/>' +
      '<path d="M100 40C150 40 177 78 177 115C177 147 147 164 100 164C53 164 23 147 23 115C23 78 50 40 100 40Z" fill="url(#' + a('baja') + ')"/>' +
      '<path d="M100 40C150 40 177 78 177 115C177 147 147 164 100 164C53 164 23 147 23 115C23 78 50 40 100 40Z" fill="url(#' + a('luz') + ')"/>' +
      '<path d="M44 140C64 150 136 150 156 140" fill="none" stroke="#B9A98A" stroke-opacity="0.45" stroke-width="1.2" stroke-linecap="round"/>' +
      /* bisel + visor */
      '<rect x="45" y="65" width="110" height="68" rx="33" fill="url(#' + a('bisel') + ')" opacity="0.8"/>' +
      '<rect x="48" y="68" width="104" height="62" rx="30" fill="url(#' + a('visor') + ')"/>' +
      '<g clip-path="url(#' + a('cv') + ')">' +
        /* ojos */
        '<g transform="translate(78 100)"><g class="dr-ojo dr-ojo-i"><g class="dr-in">' +
          '<circle class="dr-halo" r="25" fill="url(#' + a('hL') + ')"/>' +
          '<rect class="dr-pildora" x="-6.5" y="-16" width="13" height="32" rx="6.5" fill="url(#' + a('oL') + ')" mask="url(#' + a('mL') + ')"/>' +
        '</g></g></g>' +
        '<g transform="translate(122 100)"><g class="dr-ojo dr-ojo-d"><g class="dr-in">' +
          '<circle class="dr-halo" r="25" fill="url(#' + a('hR') + ')"/>' +
          '<rect class="dr-pildora" x="-6.5" y="-16" width="13" height="32" rx="6.5" fill="url(#' + a('oR') + ')" mask="url(#' + a('mR') + ')"/>' +
        '</g></g></g>' +
      '</g>' +
      '<rect x="48" y="68" width="104" height="62" rx="30" fill="url(#' + a('brillo') + ')"/>' +
      '<path d="M66 71.5C90 69.5 112 69.5 134 71.5" stroke="#fff" stroke-opacity="0.16" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
      /* aletas delanteras (solo olvido) */
      '<g transform="translate(31 110)"><g class="dr-aleta dr-aleta-i dr-frente"><path d="M-8 0C-9.5 22-8.5 46-5 57C-2.5 63 3.5 63 6 57C9.5 46 9.5 22 8 0Z" fill="url(#' + a('aleta') + ')"/></g></g>' +
    '</g></svg>';
  }

  function mount(el, opts) {
    opts = opts || {};
    var k = '-dr' + (++uid);
    var box = document.createElement('div');
    box.className = 'dualito-robot dr-s-neutro dr-e4';
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', 'Dualito, el robot asistente');
    if (opts.nivel) box.setAttribute('data-nivel', opts.nivel);
    if (opts.tam) box.style.width = typeof opts.tam === 'number' ? opts.tam + 'px' : String(opts.tam);
    box.innerHTML = svg(k);            // plantilla propia, sin datos de usuario
    el.appendChild(box);

    var reducido = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var actual = 'neutro', base = 'neutro', energia = 4;
    var tBlink = null, tWink = null, tBlinkOff = null, vid = null, destruido = false;

    function pon(est) {
      box.className = box.className.replace(/\bdr-s-\w+/, 'dr-s-' + est);
      actual = est;
    }
    function parpadeo() {
      if (reducido || destruido) return;
      tBlink = setTimeout(function () {
        if (actual !== 'dormido' && actual !== 'despierta') {
          box.classList.add('dr-blink');
          tBlinkOff = setTimeout(function () { box.classList.remove('dr-blink'); }, 260);
        }
        parpadeo();
      }, 4000 + Math.random() * 3000);
    }
    parpadeo();

    var r = {
      el: box,
      estado: function (e) {
        if (ESTADOS.indexOf(e) < 0) e = 'neutro';
        clearTimeout(tWink);
        if (e === 'despierta') { // reinicia la animacion de apertura
          pon('neutro'); void box.offsetWidth;
        }
        pon(e);
        if (e === 'guino') {
          tWink = setTimeout(function () { if (actual === 'guino') pon(base); }, 1500);
        } else {
          base = e;
        }
        return r;
      },
      energia: function (n) {
        n = Math.max(0, Math.min(4, Math.round(Number(n) || 0)));
        energia = n;
        box.className = box.className.replace(/\bdr-e\d/, 'dr-e' + n);
        return r;
      },
      video: function (src) {
        if (vid) { vid.parentNode && vid.parentNode.removeChild(vid); vid = null; box.classList.remove('dr-con-video'); }
        if (!src) return r;
        var v = document.createElement('video');
        v.className = 'dr-video';
        v.muted = true; v.defaultMuted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
        v.setAttribute('muted', ''); v.setAttribute('loop', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
        v.preload = 'auto';
        var fallo = function () {
          if (v.parentNode) v.parentNode.removeChild(v);
          if (vid === v) vid = null;
          box.classList.remove('dr-con-video');
        };
        v.addEventListener('error', fallo);
        v.addEventListener('loadeddata', function () {
          if (destruido) return;
          vid = v;
          box.appendChild(v);
          box.classList.add('dr-con-video');
          var p = v.play && v.play();
          if (p && p.catch) p.catch(function () { /* autoplay bloqueado: se queda en el primer fotograma */ });
        });
        v.src = src;
        return r;
      },
      destruir: function () {
        destruido = true; clearTimeout(tBlink); clearTimeout(tWink); clearTimeout(tBlinkOff);
        if (box.parentNode) box.parentNode.removeChild(box);
      }
    };
    return r;
  }

  root.DualitoRobot = { mount: mount, estados: ESTADOS.slice() };
})(window);
