/* Small working diagrams of the camera part each lesson is about.
 * Each factory takes a container and returns { update(state) }. */
(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  function el(name, attrs, parent) {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function frame(box, label) {
    box.innerHTML = '';
    const svg = el('svg', { viewBox: '0 0 320 170', role: 'img', 'aria-label': label }, box);
    const cap = document.createElement('p');
    cap.className = 'diagram-caption';
    box.appendChild(cap);
    return [svg, cap];
  }
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Iris: seven blades around an opening drawn to scale. */
  function iris(box) {
    const [svg, cap] = frame(box, 'The lens seen from the front, with its aperture blades');
    const cx = 160, cy = 85, R = 76;
    el('circle', { cx: cx, cy: cy, r: 83, class: 'd-barrel' }, svg);
    el('circle', { cx: cx, cy: cy, r: R, class: 'd-light' }, svg);
    const blades = el('path', { class: 'd-blade', 'fill-rule': 'evenodd' }, svg);
    const seams = el('path', { class: 'd-seam' }, svg);
    el('circle', { cx: cx, cy: cy, r: R, class: 'd-rim' }, svg);

    return {
      update: function (v) {
        const N = 1.4 * Math.pow(2, v.a / 2);
        const r = 70 * 1.4 / N;
        const turn = v.a * 0.16;
        const pts = [];
        for (let k = 0; k < 7; k++) {
          const t = turn + k * 2 * Math.PI / 7;
          pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
        }
        blades.setAttribute('d',
          'M' + (cx - R) + ' ' + cy + 'a' + R + ' ' + R + ' 0 1 0 ' + 2 * R + ' 0a' + R + ' ' + R + ' 0 1 0 ' + -2 * R + ' 0Z' +
          'M' + pts.map(function (p) { return p.join(' '); }).join('L') + 'Z');
        // each seam continues one side of the opening out to the rim
        let d = '';
        pts.forEach(function (p, k) {
          const q = pts[(k + 1) % 7];
          const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
          const ux = (q[0] - p[0]) / len, uy = (q[1] - p[1]) / len;
          const ox = q[0] - cx, oy = q[1] - cy;
          const b = ox * ux + oy * uy;
          const s = -b + Math.sqrt(b * b - (ox * ox + oy * oy - R * R));
          d += 'M' + q.join(' ') + 'L' + (q[0] + ux * s) + ' ' + (q[1] + uy * s);
        });
        seams.setAttribute('d', d);
        const f = PhotoLessons.FOCALS[Math.round(v.f)];
        const mm = f / PhotoLessons.APERTURES[Math.round(v.a)];
        cap.textContent = f + ' mm ÷ ' + PhotoLessons.APERTURES[Math.round(v.a)] + ' = a hole ' +
          (mm < 10 ? mm.toFixed(1) : Math.round(mm)) + ' mm wide';
      }
    };
  }

  /* Curtains: one 1/250 s curtain crossing is slowed to 1.1 s. */
  function curtains(box) {
    const [svg, cap] = frame(box, 'The sensor behind two shutter curtains');
    const x = 70, y = 25, w = 180, h = 120, CROSS = 1100;
    const clip = el('clipPath', { id: 'gate' }, svg);
    el('rect', { x: x, y: y, width: w, height: h }, clip);
    el('rect', { x: x - 12, y: y - 12, width: w + 24, height: h + 24, rx: 6, class: 'd-barrel' }, svg);
    const g = el('g', { 'clip-path': 'url(#gate)' }, svg);
    el('rect', { x: x, y: y, width: w, height: h, class: 'd-light' }, g);
    function curtain() {
      const c = el('g', {}, g);
      el('rect', { x: x, y: y, width: w, height: h, class: 'd-blade' }, c);
      for (let k = 1; k <= 4; k++) el('line', { x1: x, x2: x + w, y1: y + k * h / 4 - 0.75, y2: y + k * h / 4 - 0.75, class: 'd-seam' }, c);
      return c;
    }
    const first = curtain(), second = curtain();
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diagram-button';
    btn.textContent = 'Replay in slow motion';
    box.appendChild(btn);

    let raf = 0, speed = -1;
    function place(a, b) { // 0..1 progress of each curtain
      first.setAttribute('transform', 'translate(0 ' + a * h + ')');
      second.setAttribute('transform', 'translate(0 ' + (b - 1) * h + ')');
    }
    function gap() { return Math.pow(2, speed) / 1000 * 250; } // in curtain crossings
    function rest() {
      const k = Math.min(1, gap());
      place(0.5 + k / 2, 0.5 - k / 2);
    }
    function play() {
      cancelAnimationFrame(raf);
      if (still.matches) return rest();
      const delay = Math.min(gap(), 2.2) * CROSS;
      const t0 = performance.now();
      (function tick(now) {
        const t = now - t0;
        if (t > CROSS + delay + 350) return rest();
        place(Math.max(0, Math.min(1, t / CROSS)), Math.max(0, Math.min(1, (t - delay) / CROSS)));
        raf = requestAnimationFrame(tick);
      })(t0);
    }
    btn.addEventListener('click', play);

    return {
      update: function (v) {
        const s = Math.round(v.s);
        if (s === speed) return;
        speed = s;
        cap.textContent = s < 2
          ? 'A moving slit: only ' + Math.round(gap() * 100) + '% of the sensor is uncovered at once'
          : s === 2 ? 'The whole sensor is uncovered for just an instant'
          : 'The whole sensor is uncovered, then covered again';
        play();
      },
      stop: function () { cancelAnimationFrame(raf); }
    };
  }

  /* Sensor: wells catching a random number of light specks, then amplified. */
  function sensor(box) {
    const [svg, cap] = frame(box, 'A grid of sensor wells, each showing how much light it caught');
    const cols = 16, rows = 8, size = 18, x0 = 16, y0 = 13;
    el('rect', { x: x0 - 8, y: y0 - 8, width: cols * size + 16, height: rows * size + 16, rx: 5, class: 'd-barrel' }, svg);
    const cells = [];
    let seed = 7;
    function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return (seed + 0.5) / 4294967296; }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const z = Math.sqrt(-2 * Math.log(rand())) * Math.cos(2 * Math.PI * rand());
        cells.push([el('rect', { x: x0 + c * size + 1, y: y0 + r * size + 1, width: size - 2, height: size - 2, rx: 2 }, svg), z]);
      }
    }
    return {
      update: function (v) {
        const mean = 60 * Math.pow(2, (v.s - 3) - (v.a - 2));
        const gain = Math.pow(2, v.i - 3) / 60;
        cells.forEach(function (c) {
          const n = Math.max(0, Math.round(mean + c[1] * Math.sqrt(mean)));
          const g = Math.round(255 * Math.min(1, Math.pow(0.24 * n * gain, 1 / 2.2)));
          c[0].setAttribute('fill', 'rgb(' + g + ',' + g + ',' + g + ')');
        });
        const gainNow = Math.pow(2, Math.round(v.i));
        cap.textContent = 'About ' + Math.max(1, Math.round(60 * Math.pow(2, (Math.round(v.s) - 3) - (Math.round(v.a) - 2)))) +
          ' specks per well, brightened ×' + gainNow;
      }
    };
  }

  /* Plan: the scene from above, to scale as far as the fence. */
  function plan(box) {
    const [svg, cap] = frame(box, 'The scene from above: the camera, its angle of view, the pinwheel and the fence');
    const M = 27, wheelX = 134, y = 85; // px per metre
    const clip = el('clipPath', { id: 'plan-area' }, svg);
    el('rect', { x: 0, y: 0, width: 320, height: 170 }, clip);
    const g = el('g', { 'clip-path': 'url(#plan-area)' }, svg);
    const cone = el('path', { class: 'd-cone' }, g);
    const fence = wheelX + 4.5 * M;
    el('line', { x1: fence, x2: fence, y1: 4, y2: 166, class: 'd-fence' }, g);
    el('line', { x1: wheelX, x2: wheelX, y1: y - 11, y2: y + 11, class: 'd-wheel' }, g);
    el('circle', { cx: wheelX, cy: y, r: 3.5, class: 'd-barrel' }, g);
    const cam = el('g', {}, g);
    el('rect', { x: -15, y: -12, width: 11, height: 24, rx: 2, class: 'd-barrel' }, cam);
    const lens = el('rect', { x: -5, y: -7, height: 14, rx: 1.5, class: 'd-barrel' }, cam);
    function label(x, ly, words, anchor) {
      el('text', { x: x, y: ly, class: 'd-label', 'text-anchor': anchor }, g).textContent = words;
    }
    label(wheelX, 14, 'Pinwheel', 'middle');
    label(fence - 7, 14, 'Fence', 'end');
    label(fence + 7, y - 3, 'Houses', 'start');
    label(fence + 7, y + 12, '34 m on', 'start');

    return {
      update: function (v) {
        const f = PhotoLessons.focal(v), D = PhotoLessons.distance(v);
        const x = wheelX - D * M, half = Math.atan(18 / f), reach = 330;
        const dy = Math.tan(half) * reach;
        cone.setAttribute('d', 'M' + x + ' ' + y + 'L' + (x + reach) + ' ' + (y - dy) + 'V' + (y + dy) + 'Z');
        cam.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
        lens.setAttribute('width', 5 + f * 0.06);
        cap.textContent = PhotoLessons.FOCALS[Math.round(v.f)] + ' mm sees ' +
          Math.round(2 * Math.atan(18 / PhotoLessons.FOCALS[Math.round(v.f)]) * 180 / Math.PI) + '° across';
      }
    };
  }

  /* Zone: everything in the scene along a stretched distance scale, with the sharp part lit. */
  function zone(box) {
    const [svg, cap] = frame(box, 'Distances from the camera, with the zone that looks sharp');
    const x0 = 14, x1 = 306, from = 0.6, to = 55, base = 112;
    function px(m) { return x0 + (x1 - x0) * Math.log(Math.max(from, Math.min(to, m)) / from) / Math.log(to / from); }
    el('rect', { x: x0, y: 14, width: x1 - x0, height: base - 14, class: 'd-barrel' }, svg);
    const band = el('rect', { y: 14, height: base - 14, class: 'd-light' }, svg);
    const things = [
      [0.75, 'Flowers', function (g) {
        el('path', { d: 'M0 0V-26', class: 'd-stroke' }, g);
        for (let k = 0; k < 6; k++) el('circle', { cx: 7 * Math.cos(k * Math.PI / 3), cy: -32 + 7 * Math.sin(k * Math.PI / 3), r: 4.5 }, g);
      }],
      [1.5, 'Pinwheel', function (g) {
        el('path', { d: 'M0 0V-44', class: 'd-stroke' }, g);
        el('path', { d: 'M0-44L0-64L14-58ZM0-44L20-44L14-30ZM0-44L0-24L-14-30ZM0-44L-20-44L-14-58Z' }, g);
      }],
      [6, 'Fence', function (g) {
        el('path', { d: 'M-16 0V-20L-12-25L-8-20V0ZM-4 0V-20L0-25L4-20V0ZM8 0V-20L12-25L16-20V0ZM-18-15H18V-11H-18Z' }, g);
      }],
      [40, 'Houses', function (g) {
        el('path', { d: 'M-17 0V-30L-2-44L13-30V0Z' }, g);
      }]
    ].map(function (t) {
      const g = el('g', { transform: 'translate(' + px(t[0]) + ' ' + base + ')' }, svg);
      t[2](g);
      el('text', { x: px(t[0]) + ({ 0.75: -6, 1.5: 5, 40: -2 }[t[0]] || 0), y: base + 48, class: 'd-label', 'text-anchor': 'middle' }, svg).textContent = t[1];
      return [t[0], g];
    });
    [0.75, 1, 1.5, 2.5, 4, 6, 15, 40].forEach(function (m) {
      el('line', { x1: px(m), x2: px(m), y1: base, y2: base + 6, class: 'd-tick' }, svg);
      el('text', { x: px(m), y: base + 19, class: 'd-label d-number', 'text-anchor': 'middle' }, svg).textContent = m;
    });
    const mark = el('path', { d: 'M-6 0H6L0 10Z', class: 'd-mark' }, svg);

    function say(m) { return m < 1 ? Math.round(m * 100) + ' cm' : (m < 10 ? m.toFixed(1) : Math.round(m)) + ' m'; }
    return {
      update: function (v) {
        const z = PhotoLessons.zone(v);
        band.setAttribute('x', px(z[0]));
        band.setAttribute('width', Math.max(1.5, px(z[1]) - px(z[0])));
        mark.setAttribute('transform', 'translate(' + px(PhotoLessons.focus(v)) + ' 4)');
        things.forEach(function (t) { t[1].setAttribute('class', z[0] <= t[0] && t[0] <= z[1] ? 'd-thing in' : 'd-thing'); });
        cap.textContent = z[1] === Infinity ? 'Sharp from ' + say(z[0]) + ' to as far as you can see'
          : 'Sharp from ' + z[0].toFixed(2) + ' m to ' + z[1].toFixed(z[1] < 10 ? 2 : 0) + ' m: a zone ' + say(z[1] - z[0]) + ' deep';
      }
    };
  }

  /* Sun: where it is around the gnome (from above) and how high (from the side). */
  function sun(box) {
    const [svg, cap] = frame(box, 'Where the sun is, seen from above and from the side');
    const ax = 88, ay = 68, R = 50, bx = 206, by = 122, Q = 92;
    el('circle', { cx: ax, cy: ay, r: R, class: 'd-orbit' }, svg);
    const beam = el('path', { class: 'd-beam' }, svg);
    el('circle', { cx: ax, cy: ay, r: 15, class: 'd-blade' }, svg);
    const litSide = el('path', { d: 'M0-15A15 15 0 0 1 0 15Z', class: 'd-beam' }, svg);
    el('circle', { cx: ax, cy: ay + 15, r: 3.5, class: 'd-blade' }, svg);
    const cam = el('g', { transform: 'translate(' + ax + ' ' + (ay + R + 17) + ')' }, svg);
    el('rect', { x: -14, y: 2, width: 28, height: 14, rx: 2, class: 'd-barrel' }, cam);
    el('rect', { x: -7, y: -6, width: 14, height: 10, rx: 1.5, class: 'd-barrel' }, cam);
    const discA = el('circle', { r: 9, class: 'd-sun' }, svg);

    el('path', { d: 'M' + (bx + Q) + ' ' + by + 'A' + Q + ' ' + Q + ' 0 0 0 ' + bx + ' ' + (by - Q), class: 'd-orbit' }, svg);
    el('line', { x1: bx - 22, x2: bx + Q + 12, y1: by, y2: by, class: 'd-ground' }, svg);
    const ray = el('line', { x1: bx, y1: by - 14, class: 'd-ray' }, svg);
    el('path', { d: 'M' + (bx - 9) + ' ' + by + 'V' + (by - 18) + 'L' + bx + ' ' + (by - 38) + 'L' + (bx + 9) + ' ' + (by - 18) + 'V' + by + 'Z', class: 'd-blade' }, svg);
    const discB = el('circle', { r: 9, class: 'd-sun' }, svg);
    function label(x, words) { el('text', { x: x, y: 166, class: 'd-label', 'text-anchor': 'middle' }, svg).textContent = words; }
    label(ax, 'From above');
    label(bx + 36, 'From the side');

    return {
      update: function (v) {
        const t = v.z * Math.PI / 4; // 0 is the camera's side, then round to the left
        const ux = -Math.sin(t), uy = Math.cos(t);
        const strength = 1 - 0.28 * v.c;
        const sx = ax + ux * R, sy = ay + uy * R;
        discA.setAttribute('cx', sx);
        discA.setAttribute('cy', sy);
        beam.setAttribute('d', 'M' + (sx - uy * 5) + ' ' + (sy + ux * 5) + 'L' + (ax - uy * 15) + ' ' + (ay + ux * 15) +
          'L' + (ax + uy * 15) + ' ' + (ay - ux * 15) + 'L' + (sx + uy * 5) + ' ' + (sy - ux * 5) + 'Z');
        litSide.setAttribute('transform', 'translate(' + ax + ' ' + ay + ') rotate(' + Math.atan2(uy, ux) * 180 / Math.PI + ')');
        const k = Math.min(3, Math.floor(v.h)), H = PhotoLessons.SUN_HEIGHTS;
        const e = (H[k] + (H[k + 1] - H[k]) * (v.h - k)) * Math.PI / 180;
        const hx = bx + Math.cos(e) * Q, hy = by - Math.sin(e) * Q;
        discB.setAttribute('cx', hx);
        discB.setAttribute('cy', hy);
        ray.setAttribute('x2', hx);
        ray.setAttribute('y2', hy);
        [discA, discB, beam, litSide, ray].forEach(function (n) { n.style.opacity = Math.max(0.12, strength); });
        cap.textContent = ['Sun behind you', 'Sun over your left shoulder', 'Sun from the left', 'Sun behind, to the left', 'Sun behind the gnome'][Math.round(v.z)] +
          ', ' + H[Math.round(v.h)] + '° up, ' + ['clear sky', 'light haze', 'thin cloud', 'full cloud'][Math.round(v.c)];
      }
    };
  }

  /* Sketch: the picture reduced to its main shapes. */
  function sketch(box) {
    const [svg, cap] = frame(box, 'The main shapes in the picture, with lines at each third');
    const S = 234, x0 = 43, y0 = 7, h = S * 2 / 3;
    const clip = el('clipPath', { id: 'sketch-area' }, svg);
    el('rect', { x: x0, y: y0, width: S, height: h }, clip);
    el('rect', { x: x0, y: y0, width: S, height: h, class: 'd-barrel' }, svg);
    const outer = el('g', { 'clip-path': 'url(#sketch-area)' }, svg);
    const g = el('g', {}, outer);
    const ground = el('rect', { x: x0 - S, width: S * 3, height: S * 2, class: 'd-lawn' }, g);
    const path = el('polyline', { class: 'd-path' }, g);
    const posts = [0, 1, 2].map(function () { return el('line', { y1: y0 - S, class: 'd-post' }, g); });
    const stem = el('line', { class: 'd-stem' }, g);
    const wheel = el('circle', { class: 'd-disc' }, g);
    [1, 2].forEach(function (n) {
      el('line', { x1: x0 + n * S / 3, x2: x0 + n * S / 3, y1: y0, y2: y0 + h, class: 'd-third' }, svg);
      el('line', { x1: x0, x2: x0 + S, y1: y0 + n * h / 3, y2: y0 + n * h / 3, class: 'd-third' }, svg);
    });
    return {
      update: function (v) {
        const f = PhotoFrame.frame(v);
        function X(n) { return x0 + n * S; }
        function Y(n) { return y0 + n * S; }
        g.setAttribute('transform', 'rotate(' + -f.tilt * 180 / Math.PI + ' ' + (x0 + S / 2) + ' ' + (y0 + h / 2) + ')');
        ground.setAttribute('y', Y(f.fence));
        path.setAttribute('points', f.path.map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' '));
        posts.forEach(function (post, n) {
          post.setAttribute('x1', X(f.posts[n])); post.setAttribute('x2', X(f.posts[n])); post.setAttribute('y2', Y(f.fence));
        });
        stem.setAttribute('x1', X(f.wheel[0])); stem.setAttribute('x2', X(f.wheel[0]));
        stem.setAttribute('y1', Y(f.wheel[1])); stem.setAttribute('y2', y0 + S * 2);
        wheel.setAttribute('cx', X(f.wheel[0])); wheel.setAttribute('cy', Y(f.wheel[1])); wheel.setAttribute('r', f.radius * S);

        const x = Math.round(v.x), y = Math.round(v.y), tilt = PhotoLessons.TILTS[Math.round(v.r)];
        const onX = x % 2 === 1, onY = y % 2 === 1;
        const place = onX && onY ? 'where two thirds lines cross' : onX || onY ? 'on one thirds line'
          : x === 2 && y === 2 ? 'in the middle' : 'away from the thirds lines';
        cap.textContent = f.posts.some(function (x) { return Math.abs(x - f.wheel[0]) < f.radius * 0.8; }) ? 'A lamp post is right behind the pinwheel'
          : tilt ? 'Leaning ' + Math.abs(tilt) + '° to the ' + (tilt > 0 ? 'right' : 'left')
          : 'Pinwheel ' + place;
      }
    };
  }

  /* Rows: a group from the side, with the part that prints sharp lit. */
  function rows(box) {
    const [svg, cap] = frame(box, 'The camera and three rows from the side, with the zone that is sharp');
    function px(m) { return 44 + (Math.max(2.4, Math.min(8, m)) - 2.4) * 46; }
    el('rect', { x: 44, y: 14, width: 258, height: 116, class: 'd-barrel' }, svg);
    const band = el('rect', { y: 14, height: 116, class: 'd-light' }, svg);
    const people = [[4, 92, 'Front'], [4.8, 76, 'Middle'], [5.6, 56, 'Back']].map(function (r) {
      const g = el('g', {}, svg);
      el('circle', { cx: px(r[0]), cy: r[1], r: 8 }, g);
      el('path', { d: 'M' + (px(r[0]) - 9) + ' 130V' + (r[1] + 20) + 'Q' + px(r[0]) + ' ' + (r[1] + 2) + ' ' + (px(r[0]) + 9) + ' ' + (r[1] + 20) + 'V130Z' }, g);
      el('text', { x: px(r[0]), y: 148, class: 'd-label', 'text-anchor': 'middle' }, svg).textContent = r[2];
      return [r[0], g, r[2]];
    });
    el('rect', { x: 8, y: 66, width: 22, height: 18, rx: 2, class: 'd-barrel' }, svg);
    el('rect', { x: 28, y: 70, width: 10, height: 10, class: 'd-barrel' }, svg);
    const mark = el('path', { d: 'M-6 0H6L0 10Z', class: 'd-mark' }, svg);
    return {
      update: function (v) {
        const z = PhotoAssignments.rowZone(v), soft = [];
        band.setAttribute('x', px(z[0]));
        band.setAttribute('width', px(z[1]) - px(z[0]));
        mark.setAttribute('transform', 'translate(' + px(4 + v.o * 0.8) + ' 4)');
        people.forEach(function (p) {
          const ok = z[0] <= p[0] && p[0] <= z[1];
          p[1].setAttribute('class', ok ? 'd-thing in' : 'd-thing');
          if (!ok) soft.push(p[2].toLowerCase());
        });
        cap.textContent = soft.length ? 'Slightly soft: ' + soft.join(' and ') + ' row' + (soft.length > 1 ? 's' : '') : 'All three rows are sharp';
      }
    };
  }

  window.PhotoDiagrams = { iris: iris, curtains: curtains, sensor: sensor, plan: plan, zone: zone, sun: sun, sketch: sketch, rows: rows };
})();
