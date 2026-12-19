/* Drawings of the Nikon Z5 II (top, back, front) and the lenses.
 * Every part that can be pressed is a <g data-c="name">, named as in CONTROLS in gear.js. */
(function () {
  'use strict';

  function part(c, inner) {
    const info = PhotoGear.CONTROLS[c];
    return '<g class="hot" data-c="' + c + '" tabindex="0" role="button" aria-label="' + info.name + '">' + inner + '</g>';
  }
  function circle(x, y, r, cls) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="' + (cls || 'k-button') + '"/>'; }
  function label(x, y, text, size) { return '<text x="' + x + '" y="' + y + '" class="k-text" font-size="' + (size || 10) + '">' + text + '</text>'; }
  function button(c, x, y, r, text, size) {
    // a wider clear circle makes small buttons easy to tap
    return part(c, circle(x, y, r + 7, 'k-reach') + circle(x, y, r) + (text || '').replace(/^([^<].*)$/, function (t) { return label(x, y + (size || 10) * 0.36, t, size); }));
  }
  function knurl(x, y, r, n) { // ridges around a dial
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      d += 'M' + (x + c * (r - 5)).toFixed(1) + ' ' + (y + s * (r - 5)).toFixed(1) + 'L' + (x + c * r).toFixed(1) + ' ' + (y + s * r).toFixed(1);
    }
    return '<path d="' + d + '" class="k-ridge"/>';
  }
  function ridges(x, y, w, h, step) {
    let d = '';
    for (let i = x + step; i < x + w; i += step) d += 'M' + i.toFixed(1) + ' ' + y + 'v' + h;
    return '<path d="' + d + '" class="k-ridge"/>';
  }
  function svg(w, h, name, inner) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="group" aria-label="' + name + '">' + inner + '</svg>';
  }

  const MODES = ['AUTO', 'P', 'S', 'A', 'M', 'U3', 'U2', 'U1']; // clockwise from the left, as printed on the dial

  function top(mode) {
    const on = Math.max(0, MODES.indexOf(mode || 'AUTO'));
    const marks = MODES.map(function (m, n) {
      const a = Math.PI + n * Math.PI / 4;
      return label(313 + Math.cos(a) * 25, 152 + Math.sin(a) * 25 + 3, m, m === 'AUTO' ? 7.5 : 10);
    }).join('');
    return svg(500, 262, 'Camera from above', '<path class="k-body" d="M22 92Q24 82 40 82H118L128 70H236L248 82H322Q330 10 392 8Q452 8 458 84L462 196Q466 236 448 242H40Q18 240 18 220Z"/>' +
      '<path class="k-edge" d="M118 82L110 242L114 262H244L248 242L240 82"/><rect x="160" y="150" width="38" height="50" rx="4" class="k-shoe"/>' +
      label(60, 178, 'Z5 II', 15) +
      part('sub', '<rect x="362" y="0" width="62" height="24" class="k-reach"/><rect x="368" y="3" width="50" height="13" rx="5" class="k-dial"/>' + ridges(368, 3, 50, 13, 5)) +
      part('power', circle(394, 46, 30, 'k-button') + label(388, 73, 'OFF', 7.5) + label(409, 70, 'ON', 7.5)) +
      part('shutter', circle(394, 46, 18, 'k-silver')) +
      button('video', 358, 80, 10, '<circle cx="358" cy="80" r="4" class="k-red"/>') + button('exp', 436, 72, 11, '±', 13) + button('iso', 390, 98, 13, 'ISO', 10) +
      part('mode', circle(313, 152, 38, 'k-dial') + knurl(313, 152, 38, 48) + marks + '<g class="k-turn" style="transform:rotate(' + on * 45 + 'deg);transform-origin:313px 152px"><path d="M313 152H297" class="k-pointer"/></g>') +
      button('pic', 372, 146, 11, '<path d="M366 142h12v8h-12z" class="k-icon"/>') +
      part('main', circle(424, 180, 35, 'k-dial') + knurl(424, 180, 35, 44) + circle(424, 180, 27, 'k-cap')));
  }

  function back() {
    return svg(560, 430, 'Camera from behind', '<path class="k-body" d="M14 124Q16 112 30 112H120L142 30Q148 14 164 14H292Q306 14 312 30L324 112H480Q532 110 540 150L544 400Q544 424 520 424H36Q14 424 14 400Z"/>' +
      '<path class="k-edge" d="M134 166L154 46Q158 36 170 36H284Q296 36 300 46L320 166Z"/><rect x="186" y="76" width="82" height="56" rx="8" class="k-glass"/>' +
      '<rect x="38" y="178" width="368" height="234" rx="6" class="k-edge"/><rect x="66" y="198" width="312" height="194" class="k-glass"/>' +
      '<text x="222" y="302" class="k-text k-dim" font-size="15">Screen: opens and turns</text>' +
      button('release', 48, 146, 14, '<path d="M40 142h11v9h-11zM43 142v-3h11v9h-3" class="k-icon"/>') + button('bin', 96, 146, 12, '<path d="M91 142h10M93 142v9h6v-9M95 140h2" class="k-icon"/>') +
      part('video2', '<circle cx="366" cy="143" r="24" class="k-button"/><path d="M382 128l14 -8l6 10l-14 8z" class="k-silver"/>' ) + button('disp', 366, 143, 14, 'DISP', 9) +
      part('main', '<rect x="476" y="90" width="60" height="32" class="k-reach"/><rect x="482" y="98" width="50" height="17" rx="5" class="k-dial"/>' + ridges(482, 98, 50, 17, 5)) +
      button('afon', 452, 140, 15, 'AF-ON', 8) + part('stick', circle(452, 200, 27, 'k-reach') + circle(452, 200, 22, 'k-button') + circle(452, 200, 13, 'k-silver') + '<path d="M445 193l14 14M459 193l-14 14M443 200h18M452 191v18" class="k-ridge"/>') +
      button('i', 462, 246, 13, 'i', 15) +
      part('pad', circle(466, 306, 37, 'k-dial') + circle(466, 306, 14, 'k-button') + label(466, 310, 'OK', 11)) +
      button('zoomin', 440, 366, 13, '+', 17) + button('menu', 490, 366, 14, 'MENU', 8) + button('zoomout', 440, 403, 13, '−', 17) +
      button('play', 490, 403, 14, '<path d="M486 397l9 6l-9 6z" class="k-white"/>'));
  }

  function front() {
    return svg(500, 330, 'Camera from the front', '<path class="k-body" d="M26 110Q26 74 66 72H182L206 18Q210 10 220 10H312Q322 10 326 18L346 72H444Q470 74 472 100V296Q470 318 448 318H150L126 322H54Q26 320 26 292Z"/>' +
      '<path class="k-edge" d="M30 120Q34 90 70 88H112Q138 92 138 130V316H56Q30 316 30 290Z"/>' +
      part('shutter', circle(92, 70, 20, 'k-reach') + '<ellipse cx="92" cy="72" rx="20" ry="9" class="k-silver"/>') +
      part('sub', '<rect x="54" y="94" width="72" height="34" class="k-reach"/><rect x="60" y="102" width="60" height="18" rx="7" class="k-dial"/>' + ridges(60, 102, 60, 18, 6)) +
      circle(286, 194, 112, 'k-edge') + circle(286, 194, 98, 'k-silver') + circle(286, 194, 84, 'k-hole') + '<rect x="234" y="159" width="104" height="70" rx="2" class="k-sensor"/>' + label(286, 198, 'Sensor: never touch', 10.5) +
      part('dot', circle(335, 109, 14, 'k-reach') + circle(335, 109, 6, 'k-white')) +
      part('fn1', '<rect x="140" y="156" width="34" height="46" class="k-reach"/><rect x="146" y="160" width="22" height="38" rx="6" class="k-button"/>' + label(157, 183, 'Fn1', 9)) +
      part('fn2', '<g transform="rotate(-24 168 236)"><rect x="150" y="212" width="34" height="46" class="k-reach"/><rect x="156" y="216" width="22" height="38" rx="6" class="k-button"/>' + label(167, 239, 'Fn2', 9) + '</g>') +
      part('off', '<rect x="402" y="162" width="46" height="64" class="k-reach"/><rect x="408" y="168" width="34" height="52" rx="9" class="k-button"/><path d="M418 194h14" class="k-ridge"/>'));
  }

  // Side view of a lens, to the same scale as the others: front glass on the left, camera on the right.
  function lens(id) {
    const L = PhotoGear.LENSES[id], k = 2, H = 88.5 * k + 54;
    let x = 10;
    const mid = 22 + 88.5 * k / 2, out = L.parts.map(function (p, n) {
      const w = p[1] * k, last = n === L.parts.length - 1;
      const h = (L.wide - (p[0] === 'panel' ? 5 : 0)) * k, y = mid - h / 2, at = x;
      x += w;
      if (last) {
        const e = 30 * k; // narrows to the mount
        return '<path class="k-body" d="M' + at + ' ' + (y + 4) + 'L' + (at + w * 0.55) + ' ' + (mid - e) + 'H' + (at + w) + 'V' + (mid + e) + 'H' + (at + w * 0.55) + 'L' + at + ' ' + (y + h - 4) + 'Z"/>';
      }
      const box = '<rect x="' + at + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" class="' + (p[0] === 'zoom' || p[0] === 'focus' ? 'k-' + p[0] : 'k-body') + '"/>';
      if (p[0] === 'zoom' || p[0] === 'focus') return box + ridges(at, y, w, h, 5) + '<text x="' + (at + w / 2) + '" y="' + (H - 8) + '" class="k-name">' + (p[0] === 'zoom' ? 'ZOOM' : 'Focus') + '</text>';
      if (p[0] === 'panel') return box + circle(at + w / 2, mid - 16, 8) + '<rect x="' + (at + w / 2 - 5) + '" y="' + (mid + 6) + '" width="10" height="26" rx="3" class="k-button"/>';
      return box;
    }).join('');
    return '<svg viewBox="0 0 ' + (185.8 * k + 20) + ' ' + H + '" role="img" aria-label="' + L.name + '. From the front: ' +
      L.parts.filter(function (p) { return p[0] === 'zoom' || p[0] === 'focus'; }).map(function (p) { return p[0] + ' ring'; }).join(', then ') + ', then the camera.">' + out + '</svg>';
  }

  window.PhotoCamera = { top: top, back: back, front: front, lens: lens, MODES: MODES };
})();
