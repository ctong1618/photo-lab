/* School scenes for the assignments: sports day, hall, campfire, prizes, performances,
 * trips, activities and group.
 *
 * Each venue is a stack of flat layers at real distances, drawn for one lens
 * (`lens`, in mm). scene.js blurs, moves and exposes them like the other scenes.
 * Units while drawing: 1000 = the width of the picture; y runs from 0 to 667.
 *
 * To add a venue, add an entry to VENUES with layers(st) returning, back to front:
 *   key       a name that changes whenever the drawing changes
 *   at        distance from the camera in metres
 *   paint(g)  draws the layer
 *   area      optional [x, y, width, height, texels per picture width]
 *   speed     optional sideways speed in metres per second
 *   tint      optional light colour; spot: optional pool of light [x, y, radius, floor]
 *   glow      optional brightness multiplier for things that give off light
 */
(function () {
  'use strict';

  const { person, student, TEACHER, SKIN, HAIR } = PhotoPeople;
  const SCHOOL = 'NAN HUA HIGH SCHOOL'; // printed on the rostrum
  const FULL = [-0.06, -0.05, 1.12, 0.78, 1900];

  function rng(seed) {
    return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  }
  function fill(g, colour, x, y, w, h) { g.fillStyle = colour; g.fillRect(x, y, w, h); }
  function ball(g, colour, x, y, r) { g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  function shape(g, colour, points) {
    g.fillStyle = colour; g.beginPath();
    points.forEach(function (p) { g.lineTo(p[0], p[1]); });
    g.fill();
  }
  function fade(g, y0, y1, colours) {
    const s = g.createLinearGradient(0, y0, 0, y1);
    colours.forEach(function (c, n) { s.addColorStop(n / (colours.length - 1), c); });
    return s;
  }
  function words(g, text, x, y, size, colour) {
    g.fillStyle = colour; g.textAlign = 'center';
    g.font = '700 ' + size + 'px Bahnschrift, "DIN Alternate", Arial, sans-serif';
    g.fillText(text, x, y);
  }
  function curtain(g, x, y, w, h, colour) {
    fill(g, colour, x, y, w, h);
    for (let k = 0; k < w; k += 22) {
      const s = g.createLinearGradient(x + k, 0, x + k + 22, 0);
      s.addColorStop(0, 'rgba(0,0,0,.34)'); s.addColorStop(0.5, 'rgba(255,255,255,.07)'); s.addColorStop(1, 'rgba(0,0,0,.34)');
      g.fillStyle = s; g.fillRect(x + k, y, 22, h);
    }
  }
  function certificate(g, u, x, y) {
    fill(g, '#fdf8e6', x - 8 * u, y - 6 * u, 16 * u, 11.5 * u);
    g.strokeStyle = '#b98a2c'; g.lineWidth = 0.8 * u; g.strokeRect(x - 7 * u, y - 5 * u, 14 * u, 9.5 * u);
    fill(g, '#555', x - 4 * u, y - 2.6 * u, 8 * u, 0.8 * u);
    fill(g, '#555', x - 5 * u, y - 0.4 * u, 10 * u, 0.6 * u);
    ball(g, '#b3261e', x + 4 * u, y + 2.4 * u, 1.3 * u);
  }

  /* ---------- sports day ---------- */

  const RUN = [
    { legs: [[-38, -80], [34, 4]], arms: [[42, 120], [-46, 30]], lean: 10 },
    { legs: [[-46, -88], [52, -6]], arms: [[52, 128], [-52, 24]], lean: 9 },
    { legs: [[-34, -70], [30, 2]], arms: [[-152, -168], [152, 168]], lean: -4 }
  ];
  // The classroom block: open corridors, plants, red columns with white discs.
  function sportsFar(g) {
    fill(g, fade(g, -60, 60, ['#6fa6dc', '#cfe2f0']), -70, -60, 1140, 330);
    const r = rng(3);
    fill(g, '#e4e5e2', -70, 2, 1140, 250);
    for (let y = 14; y < 240; y += 48) {
      fill(g, '#59626a', -70, y, 1140, 20);
      for (let x = -60; x < 1070; x += 46) fill(g, r() > 0.5 ? '#8c969d' : '#47505a', x, y + 2, 26, 18);
      fill(g, '#c9ccca', -70, y + 20, 1140, 22);
      for (let x = -66; x < 1070; x += 12) ball(g, ['#4f8a3e', '#6aa24c', '#3f7436'][Math.floor(r() * 3)], x + r() * 6, y + 21, 3 + r() * 4);
    }
    for (let x = 70; x < 1070; x += 172) {
      fill(g, '#c8283a', x, 2, 20, 250);
      ball(g, '#f7f7f5', x + 10, 92, 21);
      ball(g, '#c8283a', x + 10, 92, 15);
      ball(g, '#f7f7f5', x + 10, 92, 11);
    }
    for (let i = 0; i < 34; i++) {
      const s = 18 + r() * 24;
      ball(g, ['#4d8a3c', '#68a248', '#3d6f33'][i % 3], (i % 2 ? 250 : 800) + (r() - 0.5) * 250, 238 - r() * 70, s);
    }
    fill(g, '#3557b8', -70, 244, 1140, 60);
  }
  function flag(g, x, y, colour, way) {
    g.strokeStyle = '#d8dade'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 330); g.stroke();
    g.fillStyle = colour;
    g.beginPath(); g.moveTo(x, y - 330);
    g.bezierCurveTo(x + 45 * way, y - 365, x + 70 * way, y - 295, x + 128 * way, y - 325);
    g.lineTo(x + 120 * way, y - 236);
    g.bezierCurveTo(x + 70 * way, y - 212, x + 45 * way, y - 272, x, y - 240);
    g.fill();
  }
  function sportsCrowd(g) {
    fill(g, fade(g, 268, 440, ['#3557b8', '#2b49a6']), -70, 268, 1140, 180);
    [[70, '#d5322c', 1], [300, '#2f6fd0', -1], [690, '#d5322c', 1], [930, '#2f6fd0', -1]].forEach(function (f) { flag(g, f[0], 400, f[1], f[2]); });
    const r = rng(8), houses = ['#d5402f', '#2f6fb5', '#e2b32b', '#3c9a5f'];
    for (let x = -50, n = 0; x < 1050; x += 43, n++) {
      const up = r() > 0.45;
      person(g, {
        x: x, y: 424 + r() * 8, h: 205 + r() * 24, skin: SKIN[n % 6], hair: HAIR[n % 4],
        style: ['short', 'plaits', 'bob', 'short', 'pony'][n % 5],
        top: houses[Math.floor((x + 50) / 275) % 4], bottom: '#30323a', look: r() - 0.7, mouth: up ? 'open' : 'smile',
        arms: up ? [[-150, -170], [140, 175]] : [[-20, 40], [20, -40]]
      });
    }
    fill(g, fade(g, 440, 667, ['#b5543c', '#a5452f']), -70, 440, 1140, 260);
    [446, 486, 548, 640].forEach(function (y, n) { fill(g, '#f2e9e0', -70, y, 1140, 2.5 + n * 1.6); });
  }
  function runners(m) {
    const red = { skin: SKIN[1], hair: HAIR[0], style: 'short', top: '#d5402f', bottom: '#22252e', number: '7' };
    const blue = { skin: SKIN[4], hair: HAIR[3], style: 'pony', top: '#2f6fb5', bottom: '#22252e', number: '4' };
    return function (g) {
      function go(who, how, pose) { person(g, Object.assign({}, who, pose, how)); }
      if (m === 0) go(red, { x: 60, y: 598, h: 450, look: 0.6, eyes: 'down', mouth: 'flat' }, RUN[0]);
      else if (m === 1) {
        go(blue, { x: 215, y: 580, h: 425, look: 0.8, mouth: 'flat' }, RUN[0]);
        go(red, { x: 480, y: 600, h: 460, look: 0.7, mouth: 'flat' }, RUN[1]);
      } else if (m === 2) {
        go(blue, { x: 235, y: 580, h: 425, look: 0.8, mouth: 'open' }, RUN[1]);
        go(red, { x: 520, y: 600, h: 440, look: 0.3, mouth: 'grin' }, RUN[2]);
        g.strokeStyle = '#fff7c9'; g.lineWidth = 9;
        g.beginPath(); g.moveTo(330, 350); g.quadraticCurveTo(440, 372, 520, 322); g.quadraticCurveTo(600, 372, 720, 338); g.stroke();
      } else {
        go(red, { x: 420, y: 600, h: 450, look: 0.6, mouth: 'grin', lean: 5, arms: [[-150, -165], [62, 78]] });
        go(blue, { x: 560, y: 598, h: 435, look: -0.6, mouth: 'grin', lean: -5, arms: [[-62, -78], [150, 165]] });
      }
    };
  }

  function moved(paint, x, y, size) { // the same drawing, smaller or further along
    return function (g) { g.save(); g.translate(x, y); g.scale(size, size); paint(g); g.restore(); };
  }
  function inFront(g) { // somebody at the rope, holding up a phone
    const c = '#2b2d33';
    g.strokeStyle = '#e8b98e'; g.lineWidth = 46; g.lineCap = 'round';
    g.beginPath(); g.moveTo(710, 560); g.lineTo(640, 250); g.stroke();
    g.beginPath(); g.roundRect(566, 150, 150, 92, 12); g.fillStyle = '#17181b'; g.fill();
    g.fillStyle = c; g.beginPath(); g.ellipse(500, 270, 96, 116, 0, 0, 7); g.fill();
    g.fillStyle = '#5b7f94'; g.beginPath(); g.roundRect(310, 375, 390, 420, 90); g.fill();
  }

  /* ---------- assembly ---------- */

  function assemblyStage(g) {
    fill(g, '#b5aa97', -70, -60, 1140, 800);
    fill(g, '#8e8b86', -70, 250, 1140, 160);
    curtain(g, 130, 20, 740, 390, '#23242b');
    fill(g, '#15181d', 186, 70, 336, 196);
    fill(g, '#e8eef2', 192, 76, 324, 184);
    words(g, 'GOOD MORNING', 354, 158, 34, '#2b4a78');
    words(g, 'Monday assembly', 354, 198, 21, '#54606c');
    // timber stage with steps
    [['#d8ac6c', 396, 16], ['#b98747', 412, 22], ['#cf9f5f', 434, 8], ['#ab7a3d', 442, 22], ['#c69655', 464, 8], ['#9d6e35', 472, 28]].forEach(function (s) {
      fill(g, s[0], 90, s[1], 820, s[2]);
    });
    fill(g, '#c7a271', -70, 500, 1140, 220);
  }
  // The rostrum stands on the right of the stage, as the audience sees it.
  function speaker(m) {
    const pose = [
      { look: 0, eyes: 'down', mouth: 'flat', arms: [[-14, 30], [14, -30]] },
      { look: -0.1, eyes: 'shut', mouth: 'open', arms: [[-20, -10], [14, -30]] },
      { look: -0.15, mouth: 'grin', arms: [[-52, -128], [14, -30]] }
    ][m];
    return function (g) {
      g.save();
      g.translate(200, 0);
      person(g, Object.assign({ x: 400, y: 400, h: 156, skin: SKIN[4], hair: HAIR[1] }, TEACHER, pose));
      // the rostrum: white top, blue and red panels
      fill(g, '#23357f', 373, 350, 54, 34);
      fill(g, '#cf2c35', 391, 350, 18, 34);
      fill(g, '#dfe1e2', 373, 380, 54, 22);
      shape(g, '#f1f1ee', [[362, 334], [438, 334], [433, 352], [367, 352]]);
      fill(g, '#c9ccce', 362, 333, 76, 3);
      words(g, SCHOOL, 400, 346, 5.6, '#2b2f36');
      const r = rng(5);
      for (let i = 0; i < 46; i++) ball(g, ['#3f7f3d', '#5c9a48', '#c43d97', '#e07cc0', '#e8d26a'][i % 5], 366 + r() * 68, 403 - r() * 13, 2.6);
      g.strokeStyle = '#1c1c1c'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(414, 337); g.quadraticCurveTo(416, 318, 408, 313); g.stroke();
      g.restore();
    };
  }
  function audience(g) {
    const r = rng(31);
    [[500, 33], [575, 44], [660, 58]].forEach(function (row) {
      for (let x = -40 + r() * 30; x < 1060; x += row[1] * 2.15) {
        const n = Math.floor(r() * 12), s = row[1] * (0.94 + r() * 0.12), y = row[0] + r() * 8, plaits = n % 3 === 1;
        fill(g, '#e9eae4', x - s * 1.05, y + s * 0.9, s * 2.1, 200);
        fill(g, SKIN[n % 6], x - s * 0.22, y + s * 0.6, s * 0.44, s * 0.36);
        g.fillStyle = HAIR[n % 4];
        g.beginPath(); g.ellipse(x, y, s * 0.66, s * 0.8, 0, 0, 7); g.fill();
        if (plaits) [-1, 1].forEach(function (k) { g.beginPath(); g.ellipse(x + k * s * 0.5, y + s * 1.1, s * 0.13, s * 0.62, 0, 0, 7); g.fill(); });
      }
    });
  }

  /* ---------- campfire ---------- */

  function nightWood(g) {
    fill(g, fade(g, -60, 330, ['#0a1024', '#141c36', '#222a44']), -70, -60, 1140, 800);
    const r = rng(17);
    for (let i = 0; i < 90; i++) fill(g, 'rgba(255,255,255,' + (0.3 + r() * 0.6) + ')', r() * 1140 - 70, r() * 190 - 50, 1.8, 1.8);
    for (let x = -70; x < 1080; x += 34 + r() * 26) shape(g, '#10182a', [[x - 44, 330], [x, 200 - r() * 130], [x + 44, 330]]);
    [[190, '#53694f'], [800, '#6a5a44']].forEach(function (t) {
      shape(g, t[1], [[t[0] - 95, 345], [t[0], 232], [t[0] + 95, 345]]);
      shape(g, '#1b1c20', [[t[0] - 22, 345], [t[0], 262], [t[0] + 22, 345]]);
    });
    fill(g, '#39402c', -70, 330, 1140, 400);
  }
  function campers(m) {
    const mood = [
      { mouth: 'flat', eyes: 'down', arms: [[-12, 70], [12, -70]], front: true },
      { mouth: 'flat', arms: [[-12, 40], [12, -40]], front: true },
      { mouth: 'grin', arms: [[-20, 60], [20, -60]], front: true }
    ][m];
    const shirts = ['#c2542d', '#3f7f8c', '#d1a23a', '#6a8f46', '#b3475a'];
    const seats = [[120, 560, 420], [232, 553, 400], [340, 556, 412], [660, 556, 408], [772, 553, 400], [884, 560, 424]];
    function phone(c, u, hands) { fill(c, '#dcebff', -3.5 * u, hands[1][1] - 8 * u, 7 * u, 11 * u); }
    return function (g) {
      fill(g, '#4d3a27', 60, 460, 330, 34);
      fill(g, '#4d3a27', 610, 460, 330, 34);
      person(g, Object.assign({ x: 500, y: 500, h: 350, skin: SKIN[2], hair: HAIR[1], style: 'short', top: '#5b6f94', bottom: '#3a3c44', trousers: true },
        mood, m === 2 ? { arms: [[-60, -140], [60, 140]] } : {}));
      seats.forEach(function (s, n) {
        const inward = n < 3 ? 0.45 : -0.45;
        person(g, Object.assign({
          x: s[0], y: s[1], h: s[2], sit: true, skin: SKIN[(n * 5 + 2) % 6], hair: HAIR[n % 4],
          style: ['bob', 'short', 'plaits', 'pony', 'short', 'bob'][n],
          top: shirts[n % 5], bottom: '#3a3c44', trousers: true
        }, mood, { look: m === 0 ? 0 : m === 1 && n % 2 ? -inward : inward },
        m === 2 && n % 2 ? { arms: [[-35, 120], [35, -120]] } : {}, m === 0 ? { hold: phone } : {}));
      });
    };
  }
  function fire(g) {
    g.strokeStyle = '#2c1c12'; g.lineWidth = 24; g.lineCap = 'round';
    [[420, 640, 560, 606], [430, 606, 575, 640], [455, 648, 545, 648]].forEach(function (l) {
      g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke();
    });
    [['#d4501a', 1], ['#f08a24', 0.72], ['#ffd25e', 0.42]].forEach(function (f) {
      const k = f[1];
      g.fillStyle = f[0];
      g.beginPath();
      g.moveTo(500 - 62 * k, 625);
      g.bezierCurveTo(500 - 90 * k, 560, 500 - 30 * k, 545, 500 - 34 * k, 625 - 120 * k);
      g.bezierCurveTo(500 - 5 * k, 560, 500 + 4 * k, 535, 500 + 12 * k, 625 - 155 * k);
      g.bezierCurveTo(500 + 22 * k, 550, 500 + 95 * k, 555, 500 + 62 * k, 625);
      g.fill();
    });
  }

  /* ---------- prize giving ---------- */

  function prizeStage(g) {
    curtain(g, -70, -60, 1140, 690, '#1b2145');
    fill(g, '#31408a', 190, 30, 620, 74);
    words(g, 'PRIZE GIVING DAY', 500, 82, 44, '#f0d487');
    [120, 880].forEach(function (x) {
      const r = rng(x);
      fill(g, '#5a4030', x - 26, 560, 52, 60);
      for (let i = 0; i < 26; i++) ball(g, ['#3d6b3f', '#c43d97', '#e07cc0', '#e8d26a'][i % 4], x + (r() - 0.5) * 92, 540 - r() * 62, 13);
    });
    fill(g, fade(g, 618, 700, ['#c99a5e', '#a8763f']), -70, 618, 1140, 130);
  }
  // Somebody in the audience stands up to take their own picture.
  function standingGuest(g) {
    ball(g, '#1c1a1c', 655, 408, 62);
    fill(g, '#39405a', 560, 462, 190, 260);
    g.strokeStyle = '#39405a'; g.lineWidth = 40; g.lineCap = 'round';
    g.beginPath(); g.moveTo(580, 500); g.lineTo(545, 345); g.stroke();
    fill(g, '#17181b', 508, 205, 84, 146);
  }
  function phoneScreen(g) {
    fill(g, '#3a4a8c', 515, 214, 70, 128);
    [['#a04c78', 534], ['#f4f4f0', 566]].forEach(function (p) {
      fill(g, p[0], p[1] - 11, 270, 22, 72);
      ball(g, '#eec39a', p[1], 256, 11);
    });
  }
  // m is a moment, or the name of something that has gone wrong
  function prize(m) {
    const guest = { skin: SKIN[1], hair: HAIR[3], style: 'bob', top: '#7c3a5c', bottom: '#2c2b36', long: true, skirt: true, h: 462, y: 628 };
    const pupil = student(3, { skin: SKIN[2], style: 'short', skirt: false, trousers: true, tie: '#22386e', h: 440, y: 628 });
    function holding(x, y) { return { hold: function (c, u) { certificate(c, u, x * u, y * u); } }; }
    return function (g) {
      function both(a, b) { person(g, Object.assign({}, guest, a)); person(g, Object.assign({}, pupil, b)); }
      if (m === 0) {
        both(Object.assign({ x: 400, look: 0.7, arms: [[-10, 50], [14, 60]] }, holding(12, -14)),
          { x: 800, look: -0.8, mouth: 'flat', legs: [[-24, -8], [20, 34]], arms: [[-24, -10], [22, 34]] });
      } else if (m === 1) {
        both(Object.assign({ x: 405, look: 0.8, arms: [[-16, 60], [48, 76]] }, holding(-6, -13)),
          { x: 592, look: -0.8, eyes: 'down', arms: [[-48, -76], [8, 3]] });
      } else if (m === 'high') {
        both({ x: 412, look: 0, mouth: 'grin', arms: [[-8, -3], [10, 4]] }, { x: 588, look: 0, arms: [[-28, 170], [28, -170]] });
        certificate(g, 5.2, 588, 262);
      } else if (m === 'shut' || m === 'away') {
        const away = m === 'away';
        both({ x: 412, look: away ? 0.8 : 0, mouth: 'grin', arms: [[-8, -3], [46, 78]] },
          { x: 588, look: away ? -0.8 : 0, eyes: away ? undefined : 'shut', mouth: 'grin', arms: [[-46, -78], [8, 3]] });
        certificate(g, 5.2, 500, 322);
      } else if (m === 2) {
        both({ x: 412, look: 0, mouth: 'grin', arms: [[-8, -3], [46, 78]] }, { x: 588, look: 0, mouth: 'grin', arms: [[-46, -78], [8, 3]] });
        certificate(g, 5.2, 500, 322);
      } else {
        both({ x: 400, look: -0.8, arms: [[-10, -4], [10, 4]] }, { x: 860, look: 0.9, legs: [[-26, -40], [26, 6]], arms: [[-20, -6], [18, 60]] });
      }
    };
  }

  /* ---------- group photo ---------- */

  function hallWall(g) {
    fill(g, '#dcd6c6', -70, -60, 1140, 800);
    // white roof, steel trusses and round lamps
    fill(g, fade(g, -60, 22, ['#a9a396', '#c9c3b4']), -70, -60, 1140, 84);
    g.strokeStyle = '#efece2'; g.lineWidth = 5;
    for (let x = -160; x < 1100; x += 120) { g.beginPath(); g.moveTo(x, 22); g.lineTo(x + 60, -40); g.lineTo(x + 120, 22); g.stroke(); }
    fill(g, '#efece2', -70, 19, 1140, 7);
    for (let x = 60; x < 1000; x += 176) {
      fill(g, '#6b6a66', x - 1, 10, 2, 16);
      g.fillStyle = '#fffdf2'; g.beginPath(); g.ellipse(x, 29, 17, 8, 0, 0, 7); g.fill();
    }
    fill(g, '#2f478f', 250, 48, 500, 62);
    words(g, 'STUDENT LEADERS', 500, 92, 36, '#fff');
    // dark grey folding doors all along the back
    fill(g, '#6a6d72', -70, 124, 1140, 282);
    for (let x = -70; x < 1080; x += 38) { fill(g, '#54575c', x, 124, 3, 282); fill(g, '#7b7e83', x + 3, 124, 2, 282); }
    [-12, 1012].forEach(function (x) { fill(g, '#e6e1d3', x - 26, 26, 52, 380); });
    fill(g, fade(g, 400, 700, ['#d3a568', '#b98647']), -70, 400, 1140, 340);
    for (let y = 412; y < 700; y += 26) fill(g, 'rgba(90,55,15,.15)', -70, y, 1140, 2);
    fill(g, 'rgba(255,255,255,.75)', -70, 470, 1140, 4);
  }
  function hallWindows(g) { // the same hall with the doors open on a bright day
    hallWall(g);
    fill(g, fade(g, 124, 400, ['#f2f8ff', '#dcebdc']), -70, 124, 1140, 276);
    for (let x = -70; x < 1080; x += 114) fill(g, '#8d9196', x, 124, 9, 282);
    [124, 222, 398].forEach(function (y) { fill(g, '#8d9196', -70, y, 1140, 8); });
  }
  function bags(g) { // left on the floor in front of the group
    [[235, '#2c3e63', 58], [318, '#7a2f35', 50], [590, '#2f5a48', 60], [676, '#3a3a42', 52], [748, '#a8672a', 46]].forEach(function (b) {
      const x = b[0], w = b[2], y = 662;
      g.strokeStyle = '#1d1f1f'; g.lineWidth = 4;
      g.beginPath(); g.arc(x + w / 2, y - w * 0.95, w * 0.2, Math.PI, 0); g.stroke();
      g.fillStyle = b[1]; g.beginPath(); g.roundRect(x, y - w, w, w, 12); g.fill();
      g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.roundRect(x + w * 0.16, y - w * 0.48, w * 0.68, w * 0.36, 6); g.fill();
    });
    [[404, '#4a90c4'], [430, '#d9dcdf'], [538, '#58a06a']].forEach(function (b) { // water bottles
      g.fillStyle = b[1]; g.beginPath(); g.roundRect(b[0], 622, 14, 40, 4); g.fill();
      fill(g, '#26282c', b[0] + 3, 615, 8, 8);
    });
  }
  // What goes wrong with a face in each shot: [row, place in the row, changes]
  const SLIPS = [
    [['back', 2, { eyes: 'shut' }], ['mid', 4, { look: 0.9, mouth: 'open' }], ['front', 1, { eyes: 'shut' }]],
    [['mid', 1, { eyes: 'shut' }], ['front', 4, { look: -0.9, mouth: 'flat' }]],
    [['back', 5, { look: -0.8, mouth: 'open' }]],
    []
  ];
  const ROWS = {
    back: { first: 0, n: 7, y: 451, h: 278, x: 212, gap: 96 },
    mid: { first: 7, n: 6, y: 556, h: 322, x: 244, gap: 102 },
    front: { first: 13, n: 6, y: 618, h: 372, x: 222, gap: 111 }
  };
  // The two teachers are third and fourth in the front row.
  function dressTeacher(o, k) {
    if (k === 2) Object.assign(o, TEACHER, { skirt: false });
    if (k === 3) Object.assign(o, TEACHER, { skirt: false, top: '#5d3a52', style: 'bob', tie: null, skin: '#a9744c' });
  }
  function row(name, mood, shot) {
    const R = ROWS[name];
    return function (g) {
      const gap = R.gap * (mood === 'apart' ? 1.3 : 1), left = R.x - (gap - R.gap) * (R.n - 1) / 2;
      if (name === 'back') fill(g, '#7d5a38', left - 60, R.y - 2, gap * (R.n - 1) + 120, 50);
      for (let k = 0; k < R.n; k++) {
        const n = R.first + k;
        const o = student(n, { x: left + k * gap, y: R.y, h: R.h * (1 + ((n * 37) % 7 - 3) * 0.008), mouth: mood === 'ready' ? 'grin' : 'smile' });
        if (name === 'front') {
          Object.assign(o, { sit: true, front: true, arms: [[-10, 30], [10, -30]] });
          fill(g, '#263f78', o.x - 34, R.y - 168, 68, 110);
          dressTeacher(o, k);
        }
        if (mood === 'gap') { // two people hidden, some not looking
          if (name === 'mid' && k === 2) o.x += 46;
          if (name === 'back' && k === 4) o.x -= 34;
          if (n % 4 === 1) Object.assign(o, { look: 0.8, mouth: 'open' });
        }
        if (mood === 'phones') o.look = [-0.9, 0.9, 0, -0.9, 0.9][n % 5]; // several people are taking pictures at once
        if (mood === 'stiff') {
          o.mouth = 'flat';
          if (n % 5 === 2) o.look = -0.8;
          if (n % 6 === 1) o.eyes = 'shut';
        }
        (SLIPS[shot] || []).forEach(function (s) { if (s[0] === name && s[1] === k) Object.assign(o, s[2]); });
        person(g, o);
      }
    };
  }
  // A loose crowd; each layer paints the people standing at about its distance.
  function crowd(name, mood) {
    const depth = ['back', 'mid', 'front'].indexOf(name), R = ROWS[name];
    return function (g) {
      const r = rng(40 + depth * 7), listening = mood === 'attention', cross = mood === 'cross';
      const first = R.first, n = R.n;
      for (let k = 0; k < n; k++) {
        const x = 150 + k * 672 / (n - 1) + (r() - 0.5) * 105 + (depth === 1 ? 30 : 0);
        const side = r() > 0.5 ? 1 : -1, laugh = r() > 0.4, wave = r() > 0.6;
        const o = student(first + k, {
          x: x, y: [512, 556, 618][depth], h: 322 * [0.83, 1, 1.2][depth] * (0.95 + r() * 0.09),
          look: listening ? 0 : side * (cross ? 0.5 : 0.9),
          mouth: listening ? 'smile' : cross ? 'flat' : laugh ? 'open' : 'grin',
          arms: !listening && wave ? [[-14, 20], [40, 120 * side]] : [[-8, -3], [8, 3]]
        });
        if (name === 'front') dressTeacher(o, k);
        person(g, o);
      }
    };
  }
  function longLine(g) {
    for (let k = 0; k < 19; k++) person(g, student(k, { x: 50 + k * 50, y: 440, h: 194 * (1 + ((k * 37) % 7 - 3) * 0.012) }));
  }

  /* ---------- performances ---------- */

  function showStage(g) {
    fill(g, '#b9bcc4', -70, -60, 1140, 800); // plain screen that takes the colour of the lights
    curtain(g, -70, -60, 190, 620, '#17181d');
    curtain(g, 880, -60, 190, 620, '#17181d');
    fill(g, '#17181d', -70, -60, 1140, 70);
    for (let x = 150; x < 880; x += 100) { fill(g, '#34363d', x - 12, 2, 24, 20); ball(g, '#fffbe8', x, 24, 8); }
    fill(g, fade(g, 520, 700, ['#b98a52', '#94683a']), -70, 520, 1140, 230);
    for (let y = 534; y < 700; y += 24) fill(g, 'rgba(50,28,8,.2)', -70, y, 1140, 2);
  }
  const DANCE = [
    // changing places: everyone crossing, nobody posed
    [[150, 0, 0.9, 'flat', [[-30, -60], [34, 4]], [[40, 110], [-40, 20]], 7], [372, 0, -0.9, 'flat', [[-30, -4], [34, 70]], [[40, -20], [-46, -110]], -7],
      [452, 0, 0.9, 'open', [[-40, -76], [36, 0]], [[44, 116], [-40, 24]], 8], [640, 0, -0.8, 'flat', [[-36, 0], [36, 70]], [[36, -16], [-40, -100]], -7], [706, 0, 0.8, 'flat', [[-30, -66], [30, 2]], [[36, 100], [-36, 20]], 6]],
    // take-off: knees bent, eyes on the floor
    [[180, 0, 0, 'flat', [[-38, 24], [38, -24]], [[-30, -20], [30, 20]], 0], [335, 0, 0, 'flat', [[-38, 24], [38, -24]], [[-34, -20], [34, 20]], 0],
      [500, 0, 0, 'flat', [[-44, 30], [44, -30]], [[-46, -30], [46, 30]], 0], [665, 0, 0, 'flat', [[-38, 24], [38, -24]], [[-34, -20], [34, 20]], 0], [820, 0, 0, 'flat', [[-38, 24], [38, -24]], [[-30, -20], [30, 20]], 0]],
    // top of the leap
    [[180, 0, 0.3, 'grin', [[-30, -14], [34, 6]], [[-130, -150], [80, 100]], 6], [335, 0, 0.3, 'grin', [[-26, -14], [30, 6]], [[-130, -150], [70, 96]], 5],
      [500, 62, 0, 'grin', [[-76, -66], [76, 66]], [[-128, -146], [128, 146]], 0], [665, 0, -0.3, 'grin', [[-30, -6], [26, 14]], [[-70, -96], [130, 150]], -5], [820, 0, -0.3, 'grin', [[-34, -6], [30, 14]], [[-80, -100], [130, 150]], -6]],
    // final pose, held for the applause
    [[180, 0, 0, 'grin', [[-34, -20], [16, 4]], [[-110, -120], [40, 110]], -8], [335, 0, 0, 'grin', [[-28, -16], [14, 4]], [[-130, -140], [40, 110]], -5],
      [500, 0, 0, 'grin', [[-14, -6], [14, 6]], [[-160, -172], [160, 172]], 0], [665, 0, 0, 'grin', [[-14, -4], [28, 16]], [[-40, -110], [130, 140]], 5], [820, 0, 0, 'grin', [[-16, -4], [34, 20]], [[-40, -110], [110, 120]], 8]]
  ];
  function dancers(m) {
    const looks = [[0, 'plaits'], [1, 'bob'], [4, 'plaits'], [2, 'short'], [0, 'plaits']];
    return function (g) {
      DANCE[m].forEach(function (d, n) {
        const y = n === 2 ? 562 : 546;
        g.fillStyle = 'rgba(30,16,6,.35)';
        g.beginPath(); g.ellipse(d[0], y + 5, 46 - d[1] * 0.2, 7, 0, 0, 7); g.fill();
        person(g, {
          x: d[0], y: y - d[1] - (m === 1 ? -14 : 0), h: n === 2 ? 296 : 276, skin: SKIN[looks[n][0]], hair: HAIR[n % 4], style: looks[n][1],
          top: '#f5f5f2', bottom: '#243a6e', shoes: '#f2f2ee', look: d[2], mouth: d[3], eyes: m === 1 ? 'down' : 'open',
          legs: d[4], arms: d[5], lean: d[6],
          hold: function (c, u, hands) { // a red ribbon in each hand
            c.strokeStyle = '#e0483a'; c.lineWidth = 2.6 * u; c.lineCap = 'round';
            hands.forEach(function (h, k) {
              const way = k ? 1 : -1, rise = m >= 2 ? -8 : 10;
              c.beginPath(); c.moveTo(h[0], h[1]);
              c.bezierCurveTo(h[0] + way * 8 * u, h[1] + rise * u, h[0] + way * 12 * u, h[1] + 14 * u, h[0] + way * 20 * u, h[1] + (rise + 8) * u);
              c.stroke();
            });
          }
        });
      });
    };
  }

  function stand(g, x, y, s) { // music stand
    fill(g, '#2a2b30', x - 1.5, y - s, 3, s);
    shape(g, '#1d1e22', [[x - s * 0.27, y - s * 1.3], [x + s * 0.27, y - s * 1.3], [x + s * 0.24, y - s * 0.92], [x - s * 0.24, y - s * 0.92]]);
    fill(g, '#f4f2ea', x - s * 0.2, y - s * 1.35, s * 0.4, s * 0.1);
  }
  // m: 0 between songs, 1 eyes on the score, 2 the big finish
  function bandRow(m, back) {
    const xs = back ? [330, 450, 570, 690, 810] : [300, 425, 550, 675, 800];
    const y = back ? 506 : 556, h = back ? 248 : 300;
    return function (g) {
      if (back) fill(g, '#5a432c', 270, 502, 600, 26);
      xs.forEach(function (x, n) {
        const boy = (n + (back ? 0 : 1)) % 2 === 0, up = m === 2, chat = m === 0;
        if (!back) fill(g, '#263f78', x - 27, y - 132, 54, 84);
        person(g, {
          x: x, y: y, h: h, sit: !back, front: true, skin: SKIN[(n * 2 + (back ? 1 : 0)) % 6], hair: HAIR[n % 4], style: boy ? 'short' : 'plaits',
          top: '#22588f', bottom: '#e6e8ea', trousers: boy, skirt: !boy, shoes: '#f2f2ee',
          look: chat ? (n % 2 ? -0.8 : 0.8) : up ? -0.45 : 0, eyes: m === 1 ? 'down' : 'open', mouth: chat ? 'open' : 'flat',
          arms: chat ? [[-12, 30], [12, -30]] : back ? [[-30, 150], [34, -150]] : [[-26, 44], [26, -44]],
          hold: function (c, u) {
            if (chat) return;
            c.lineCap = 'round';
            if (back) { // trumpet, lifted at the finish
              const lift = up ? -5 : 3;
              c.strokeStyle = '#e5b53c'; c.lineWidth = 2.4 * u;
              c.beginPath(); c.moveTo(0, -39 * u); c.lineTo(-17 * u, (-39 + lift) * u); c.stroke();
              shape(c, '#f2cf69', [[-16 * u, (-40.5 + lift) * u], [-22 * u, (-44 + lift) * u], [-22 * u, (-34 + lift) * u], [-16 * u, (-37.5 + lift) * u]]);
            } else { // clarinet
              c.strokeStyle = '#17181c'; c.lineWidth = 2.6 * u;
              c.beginPath(); c.moveTo(0, -39 * u); c.lineTo((up ? -5 : 1) * u, -11 * u); c.stroke();
              c.lineWidth = 4.6 * u;
              c.beginPath(); c.moveTo((up ? -5 : 1) * u, -11.5 * u); c.lineTo((up ? -5.3 : 1) * u, -9.5 * u); c.stroke();
            }
          }
        });
      });
      if (!back) xs.forEach(function (x) { stand(g, x + 50, 572, 92); });
    };
  }
  function conductor(m) {
    return function (g) {
      fill(g, '#4a3826', 96, 566, 110, 22);
      person(g, {
        x: 150, y: 566, h: 318, skin: SKIN[4], hair: HAIR[0], style: 'bob', top: '#202126', bottom: '#202126', long: true, trousers: true,
        look: 0.9, mouth: m === 2 ? 'grin' : 'smile', arms: m === 2 ? [[60, 150], [112, 150]] : m === 1 ? [[40, 100], [70, 110]] : [[-8, -2], [10, 8]],
        hold: function (c, u, hands) {
          if (!m) return;
          c.strokeStyle = '#fffdf2'; c.lineWidth = 0.9 * u;
          c.beginPath(); c.moveTo(hands[1][0], hands[1][1]); c.lineTo(hands[1][0] + 12 * u, hands[1][1] - 9 * u); c.stroke();
        }
      });
      stand(g, 226, 580, 110);
    };
  }
  // The audience from behind, or someone's view when they came late.
  function heads(blocked) {
    return function (g) {
      const r = rng(12);
      for (let x = -40; x < 1060; x += 88) {
        const s = 40 + r() * 6, y = 638 + r() * 12;
        ball(g, '#17161a', x, y, s);
        fill(g, '#3a3c44', x - 52, y + 30, 104, 90);
      }
      if (!blocked) return;
      [[250, 330, 118], [590, 300, 128], [850, 420, 104]].forEach(function (b) {
        g.fillStyle = '#17161a'; g.beginPath(); g.ellipse(b[0], b[1], b[2] * 0.8, b[2], 0, 0, 7); g.fill();
        g.fillStyle = '#3a3c44'; g.beginPath(); g.ellipse(b[0], b[1] + b[2] * 2.5, b[2] * 1.7, b[2] * 1.7, 0, 0, 7); g.fill();
      });
      fill(g, '#17161a', 400, 60, 74, 130);
      fill(g, '#7f9fd0', 406, 68, 62, 112);
    };
  }
  // White, red, blue, and light from behind: [screen and floor, performers, floor of the spot]
  const STAGE_LIGHTS = [
    [[0.34, 0.33, 0.36], [1.1, 1.02, 0.94]],
    [[0.62, 0.04, 0.05], [1.5, 0.1, 0.09]],
    [[0.04, 0.1, 0.72], [0.12, 0.3, 1.6]],
    [[1.7, 1.05, 0.5], [0.008, 0.006, 0.007]]
  ];

  // Things that go wrong at a performance
  function nearHeads(g) { // sharp heads in the next row
    [[270, 520, 62], [455, 535, 58], [640, 512, 66], [790, 530, 60]].forEach(function (b) {
      ball(g, '#17161a', b[0], b[1], b[2]);
      fill(g, '#4a4d58', b[0] - 78, b[1] + 46, 156, 160);
    });
  }
  function stripes(g) { // flickering light recorded by the silent shutter
    for (let y = -40; y < 760; y += 84) fill(g, fade(g, y, y + 46, ['rgba(0,0,0,0)', 'rgba(0,0,0,.62)', 'rgba(0,0,0,0)']), -70, y, 1140, 46);
  }
  function brightScreen(g) { // a camera screen at full brightness in a dark hall
    fill(g, '#17181b', 430, 505, 150, 104);
    fill(g, '#e9f2ff', 438, 513, 134, 88);
    fill(g, '#9db4d6', 448, 545, 114, 46);
  }

  /* ---------- trips ---------- */

  // An invented old town hall with a clock tower, centred on x.
  function landmark(x, sunBehind) {
    return function (g) {
      fill(g, sunBehind ? fade(g, -60, 480, ['#b9d3ea', '#f3f1e6', '#fff8e4']) : fade(g, -60, 480, ['#4f93d6', '#a5cdec', '#e2eef2']), -70, -60, 1140, 560);
      if (sunBehind) {
        const s = g.createRadialGradient(x + 210, 110, 10, x + 210, 110, 300);
        s.addColorStop(0, '#ffffff'); s.addColorStop(0.15, '#fffbe6'); s.addColorStop(1, 'rgba(255,248,225,0)');
        g.fillStyle = s; g.fillRect(-70, -60, 1140, 560);
      } else {
        [[130, 70, 34], [172, 58, 44], [220, 72, 32], [730, 110, 30], [772, 98, 40], [820, 112, 28]].forEach(function (c) { ball(g, '#f4f8fa', c[0], c[1], c[2]); });
      }
      const r = rng(44);
      for (let i = 0; i < 60; i++) ball(g, ['#4d7d43', '#3e6b3a', '#5f9150'][i % 3], -60 + r() * 1140, 452 - r() * 40, 18 + r() * 22);
      // main building
      fill(g, '#ecd9a0', x - 230, 290, 460, 190);
      shape(g, '#b8563f', [[x - 246, 292], [x - 205, 250], [x + 205, 250], [x + 246, 292]]);
      for (let k = -4; k <= 4; k++) {
        if (!k) continue;
        fill(g, '#fffaf0', x + k * 48 - 14, 312, 28, 56); fill(g, '#56707d', x + k * 48 - 10, 316, 20, 48);
        fill(g, '#fffaf0', x + k * 48 - 16, 398, 32, 82); fill(g, '#6f5a43', x + k * 48 - 12, 404, 24, 76);
      }
      fill(g, '#fffaf0', x - 234, 380, 468, 8);
      // tower
      fill(g, '#f3e2ae', x - 40, 122, 80, 358);
      fill(g, '#dcc78b', x + 22, 122, 18, 358);
      [[118, 12], [226, 8], [300, 8]].forEach(function (b) { fill(g, '#fffaf0', x - 48, b[0], 96, b[1]); });
      shape(g, '#b8563f', [[x - 46, 118], [x, 42], [x + 46, 118]]);
      fill(g, '#8c6a2f', x - 1.5, 14, 3, 32);
      ball(g, '#3a3a3a', x, 176, 33); ball(g, '#fffdf5', x, 176, 29);
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6;
        fill(g, '#222', x + Math.sin(a) * 23 - 1.6, 176 - Math.cos(a) * 23 - 1.6, 3.2, 3.2);
      }
      g.strokeStyle = '#222'; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, 176); g.lineTo(x - 12, 164); g.moveTo(x, 176); g.lineTo(x + 8, 155); g.stroke();
      fill(g, '#56707d', x - 12, 244, 24, 46);
      fill(g, '#6f5a43', x - 20, 412, 40, 68);
      // the square, with people far away
      fill(g, fade(g, 478, 700, ['#cfc6b4', '#b7ab95']), -70, 478, 1140, 260);
      for (let y = 492, d = 12; y < 720; y += d, d *= 1.3) fill(g, 'rgba(90,80,60,.16)', -70, y, 1140, 1.5);
      for (let i = 0; i < 14; i++) {
        person(g, { x: -20 + i * 80 + r() * 40, y: 492 + r() * 10, h: 50 + r() * 6, skin: SKIN[i % 6], hair: HAIR[i % 4],
          top: ['#c96f4a', '#6b8aa8', '#d9cfae', '#7f9a68', '#a8788f'][i % 5], bottom: '#4a4d57', trousers: true, look: r() > 0.5 ? 0.8 : -0.8, legs: [[-14, -10], [14, 4]] });
      }
    };
  }

  // Light on the group by where they stand: sun behind, full sun, patchy shade, open shade.
  const ON_FACES = [[0.2, 0.19, 0.2], [1.22, 1.14, 1], [0.5, 0.52, 0.5], [0.98, 0.98, 1]];
  function tripStudent(n, extra) {
    return student(n, Object.assign({
      top: ['#f5f5f2', '#24467c', '#f5f5f2', '#2a2c33', '#24467c'][n % 5], bottom: n % 3 ? '#243a6e' : '#3b3f49',
      trousers: n % 3 === 0, skirt: false, tie: null
    }, extra));
  }
  function tripRow(st, back) {
    const close = st.v === 0, k = close ? 1.62 : 1, mid = st.v === 2 ? 590 : 500;
    const n = back ? 7 : 6, gap = (back ? 60 : 64) * k, y = close ? (back ? 628 : 712) : (back ? 578 : 600), h = (back ? 232 : 262) * k;
    return function (g) {
      const face = st.b === 1 ? { eyes: 'squint', mouth: 'flat' } : { mouth: 'grin' };
      for (let i = 0; i < n; i++) {
        const id = (back ? 0 : 7) + i;
        const o = tripStudent(id, Object.assign({ x: mid + (i - (n - 1) / 2) * gap, y: y, h: h * (1 + ((id * 37) % 7 - 3) * 0.009) }, face));
        if (!back) Object.assign(o, { sit: true, front: true, arms: [[-12, 36], [12, -36]] });
        if (back && i === 0) Object.assign(o, TEACHER, { jacket: false, tie: null, long: false, top: '#5d3a52', style: 'bob' });
        if (st.m === 1 && [1, 2, 4].includes(i)) Object.assign(o, { look: i === 2 ? -0.9 : 0.9, mouth: 'open', eyes: 'open' });
        person(g, o);
      }
      if (st.b === 2) { // spots of sun through leaves, only where there are people
        const r = rng(back ? 21 : 22);
        g.save();
        g.globalCompositeOperation = 'source-atop';
        for (let i = 0; i < 60; i++) {
          g.fillStyle = 'rgba(255,255,236,.62)';
          g.beginPath(); g.ellipse(mid + (r() - 0.5) * 460 * k, y - r() * h, (5 + r() * 12) * k, (4 + r() * 9) * k, r() * 3, 0, 7); g.fill();
        }
        g.restore();
      }
    };
  }
  function overhead(b) {
    return function (g) {
      if (b === 2) {
        const r = rng(9);
        for (let i = 0; i < 150; i++) ball(g, ['#3f6f35', '#5b9147', '#2f5a2b', '#86b561'][i % 4], -70 + r() * 1140, -60 + Math.pow(r(), 1.7) * 130, 10 + r() * 20);
      } else { // the edge of a covered walkway
        fill(g, '#75705f', -70, -60, 1140, 74);
        fill(g, '#938c77', -70, 8, 1140, 9);
      }
    };
  }
  const PASSER = [
    { x: 560, look: 0.8, top: '#c96f4a', style: 'short', hair: '#3a2a20', skin: SKIN[4] },
    { x: 850, look: -0.8, top: '#7f9a68', style: 'bob', hair: '#1f1a1a', skin: SKIN[2] }
  ];
  function passers(list) {
    return function (g) {
      list.forEach(function (n) {
        person(g, Object.assign({ y: 800, h: 620, bottom: '#5b5f6b', trousers: true, mouth: 'flat', legs: [[-18, -14], [18, 6]], arms: [[-22, -6], [22, 36]] }, PASSER[n]));
      });
    };
  }
  function scattered(near) {
    return function (g) {
      const r = rng(near ? 5 : 6);
      for (let i = 0; i < 6; i++) {
        const side = r() > 0.5 ? 1 : -1, phone = i % 3 === 1;
        person(g, tripStudent((near ? 7 : 0) + i, {
          x: 90 + i * 165 + (near ? 60 : 0) + (r() - 0.5) * 70, y: near ? 618 : 560, h: near ? 262 : 205, look: phone ? 0 : side * 0.9,
          eyes: phone ? 'down' : 'open', mouth: phone ? 'flat' : 'open', arms: phone ? [[-12, 70], [12, -70]] : [[-10, -4], [34, 110 * side]], front: phone,
          hold: phone ? function (c, u, hands) { fill(c, '#dcebff', -3 * u, hands[1][1] - 7 * u, 6 * u, 10 * u); } : null
        }));
      }
    };
  }

  /* ---------- hands-on activities ---------- */

  function workroom(high) {
    return function (g) {
      fill(g, '#dfe3df', -70, -60, 1140, 800);
      const up = high ? -190 : 0; // looking down, the far wall moves up out of the picture
      fill(g, '#f7fbfd', 40, 10 + up, 270, 230);
      fill(g, '#cfe3ea', 50, 20 + up, 250, 210);
      [[90, 190, 44], [160, 200, 50], [240, 186, 46]].forEach(function (t) { ball(g, '#8fb487', t[0], t[1] + up, t[2] * 0.7); });
      fill(g, '#f7fbfd', 170, 10 + up, 8, 230); fill(g, '#f7fbfd', 40, 120 + up, 270, 7);
      fill(g, '#a98355', 420, 40 + up, 560, 250);
      const r = rng(19);
      for (let s = 0; s < 3; s++) {
        fill(g, '#7d5d39', 430, 50 + s * 80 + up, 540, 70);
        for (let x = 436; x < 960;) {
          const w = 8 + r() * 12, h = 44 + r() * 20;
          if (r() > 0.14) fill(g, ['#c9563c', '#3f6f9e', '#d7a93c', '#5f8f5a', '#e6e0d0', '#8a5f8f'][Math.floor(r() * 6)], x, 120 + s * 80 - h + up, w, h);
          x += w + 1.5;
        }
      }
      fill(g, '#b9b4a6', -70, 330 + up, 1140, 500);
      [[330, 0], [610, 5], [700, 8]].forEach(function (p) {
        person(g, student(p[1], { x: p[0], y: 470 + up, h: 250, top: p[1] ? '#24467c' : '#f5f5f2', tie: null, look: p[1] ? -0.6 : 0.6, mouth: 'smile' }));
      });
      fill(g, '#caa36a', 280, 372 + up, 480, 26);
    };
  }

  // Three students round the far side of the table: x, size, which face, shirt.
  const SEATS = [
    { x: 185, u: 7.2, at: 1.5, id: 1, top: '#f5f5f2' },
    { x: 500, u: 6.4, at: 1.9, id: 0, top: '#24467c' },
    { x: 800, u: 5.6, at: 2.4, id: 3, top: '#c8323c' }
  ];
  // What each face does: posing, heads down, sharing a joke, stiff
  const FACES = [
    [[0, 'open', 'grin'], [0, 'open', 'grin'], [0, 'open', 'grin']],
    [[0, 'down', 'flat'], [0, 'down', 'flat'], [0, 'down', 'flat']],
    [[0.85, 'open', 'grin'], [-0.8, 'open', 'grin'], [-0.35, 'down', 'smile']],
    [[0, 'open', 'flat'], [0, 'open', 'flat'], [0, 'open', 'flat']]
  ];
  function seat(n, high) { // size, hip, elbow and hand heights
    const s = SEATS[n], u = s.u * (high ? 0.86 : 1), head = high ? 150 : 215, hip = head + 44 * u;
    return { x: s.x, u: u, head: head, hip: hip, elbow: hip - 16.3 * u, hand: (high ? [462, 436, 410] : [548, 518, 486])[n] };
  }
  function maker(n, m, high) {
    const s = seat(n, high), f = FACES[m][n];
    return function (g) {
      const o = student(SEATS[n].id, {
        x: s.x, y: s.hip + 47 * s.u, h: s.u * 100, top: SEATS[n].top, tie: null, skirt: false, trousers: true,
        arms: [[-12, 0], [12, 0]], forearms: false, look: high ? 0 : f[0], eyes: high ? 'down' : f[1], mouth: high ? 'flat' : f[2]
      });
      person(g, o);
      if (high) { // from above you mostly see hair
        g.fillStyle = o.hair;
        g.beginPath(); g.ellipse(s.x, s.head - 3.4 * s.u, 9 * s.u, 8.8 * s.u, 0, 0, 7); g.fill();
      }
    };
  }
  function lantern(g, x, y, s) {
    fill(g, '#b98a2c', x - s * 0.22, y - s * 1.06, s * 0.44, s * 0.1);
    g.fillStyle = '#dd3b30'; g.beginPath(); g.ellipse(x, y - s * 0.5, s * 0.6, s * 0.5, 0, 0, 7); g.fill();
    g.strokeStyle = '#a82620'; g.lineWidth = s * 0.025;
    [0.2, 0.42].forEach(function (k) { g.beginPath(); g.ellipse(x, y - s * 0.5, s * k, s * 0.5, 0, 0, 7); g.stroke(); });
    fill(g, '#b98a2c', x - s * 0.22, y - s * 0.06, s * 0.44, s * 0.09);
  }
  function paper(g, x, y, w, h, colour, slant) {
    shape(g, colour, [[x - w / 2 + slant, y - h / 2], [x + w / 2 + slant, y - h / 2], [x + w / 2 - slant, y + h / 2], [x - w / 2 - slant, y + h / 2]]);
  }
  function pot(g, x, y, s, colour) {
    fill(g, '#eef0ee', x - s / 2, y - s * 0.7, s, s * 0.7);
    g.fillStyle = '#eef0ee'; g.beginPath(); g.ellipse(x, y, s / 2, s * 0.18, 0, 0, 7); g.fill();
    g.fillStyle = colour; g.beginPath(); g.ellipse(x, y - s * 0.7, s / 2, s * 0.18, 0, 0, 7); g.fill();
  }
  function tabletop(e) {
    return function (g) {
      if (e === 2) {
        fill(g, '#d8b47c', -70, -60, 1140, 800);
        for (let y = -50; y < 740; y += 46) fill(g, 'rgba(120,80,30,.13)', -70, y, 1140, 2);
        paper(g, 300, 250, 200, 140, '#f6d04d', 6); paper(g, 520, 240, 190, 130, '#f7f5ee', -8); paper(g, 730, 260, 190, 140, '#8ec7d8', 8);
        paper(g, 330, 450, 190, 130, '#f7f5ee', -6); paper(g, 690, 455, 200, 140, '#ef8fa8', -10);
        ball(g, '#dd3b30', 510, 385, 86);
        g.strokeStyle = '#a82620'; g.lineWidth = 3;
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(510, 385); g.lineTo(510 + Math.cos(a) * 86, 385 + Math.sin(a) * 86); g.stroke(); }
        ball(g, '#b98a2c', 510, 385, 20);
        [['#2f6fb5', 400, 345], ['#e2b32b', 628, 338], ['#3c9a5f', 618, 430]].forEach(function (p) { ball(g, '#eef0ee', p[1], p[2], 22); ball(g, p[0], p[1], p[2], 17); });
        return;
      }
      const high = e === 0, edge = high ? [392, 346] : [505, 442];
      shape(g, '#d8b47c', [[-70, edge[0]], [1070, edge[1]], [1070, 740], [-70, 740]]);
      shape(g, '#e6c692', [[-70, edge[0]], [1070, edge[1]], [1070, edge[1] + 6], [-70, edge[0] + 8]]);
      const flat = high ? 1 : 0.42;
      SEATS.forEach(function (s, n) {
        const p = seat(n, high);
        paper(g, p.x, p.hand + 22 * flat + 8, 26 * p.u, 13 * p.u * flat, ['#f6d04d', '#f7f5ee', '#8ec7d8'][n], 16);
      });
      const y = high ? 560 : 590;
      paper(g, 420, y + 30, 190, 84 * flat, '#ef8fa8', 20);
      pot(g, 330, y - 10, 40, '#2f6fb5'); pot(g, 650, y - 24, 36, '#3c9a5f'); pot(g, 705, y, 38, '#e2b32b');
      lantern(g, 880, y + 26, high ? 120 : 150);
    };
  }
  function tool(g, n, x, y, u) {
    g.lineCap = 'round';
    if (n === 0) { // brush
      g.strokeStyle = '#8a5a2c'; g.lineWidth = 1.2 * u; g.beginPath(); g.moveTo(x - 4 * u, y - 11 * u); g.lineTo(x + 2 * u, y + 2 * u); g.stroke();
      g.strokeStyle = '#2f6fb5'; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(x + 2 * u, y + 2 * u); g.lineTo(x + 3 * u, y + 4.4 * u); g.stroke();
    } else if (n === 1) { // scissors
      g.strokeStyle = '#aeb6bb'; g.lineWidth = 1.1 * u;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 9 * u, y + 1.5 * u); g.moveTo(x, y); g.lineTo(x - 9 * u, y - 2 * u); g.stroke();
      g.strokeStyle = '#d5402f'; g.lineWidth = 1.2 * u; g.beginPath(); g.arc(x + 2.4 * u, y - 1.6 * u, 1.8 * u, 0, 7); g.stroke();
    } else { // a strip of paper
      paper(g, x - 4 * u, y, 13 * u, 4 * u, '#f6d04d', 3);
    }
  }
  function hands(e, busy) {
    return function (g) {
      function forearm(a, b, u, skin) {
        g.strokeStyle = skin; g.lineCap = 'round'; g.lineWidth = 4 * u;
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
        ball(g, skin, b[0], b[1], 3 * u);
        g.lineWidth = 1.5 * u;
        [-1.4, 0.2, 1.8].forEach(function (k) { g.beginPath(); g.moveTo(b[0] + k * u, b[1]); g.lineTo(b[0] + k * 1.2 * u, b[1] + 4.4 * u); g.stroke(); });
      }
      if (e === 2) { // seen from straight above, reaching in from both sides
        [[250, 310, 0, 1], [470, 520, 1, 1], [800, 745, 4, 1], [270, 335, 2, -1], [770, 690, 3, -1]].forEach(function (h, n) {
          const down = h[3] > 0, skin = SKIN[(h[2] * 5 + 1) % 6], end = [h[1], down ? 222 : 490];
          g.save();
          if (!down) { g.translate(0, 712); g.scale(1, -1); end[1] = 222; }
          g.strokeStyle = ['#f5f5f2', '#24467c', '#c8323c', '#f5f5f2', '#24467c'][n]; g.lineWidth = 74; g.lineCap = 'round';
          g.beginPath(); g.moveTo(h[0], -80); g.lineTo(h[0], 20); g.stroke();
          forearm([h[0], 40], end, 8.5, skin);
          if (busy) tool(g, n % 3, end[0], end[1] + 26, 8.5);
          g.restore();
        });
        return;
      }
      const high = e === 0;
      SEATS.forEach(function (s, n) {
        const p = seat(n, high), skin = SKIN[(s.id * 5 + 1) % 6], gap = busy ? 4 : 8;
        forearm([p.x - 11.6 * p.u, p.elbow], [p.x - gap * p.u, p.hand], p.u, skin);
        forearm([p.x + 11.6 * p.u, p.elbow], [p.x + gap * p.u, p.hand - (busy ? 2 * p.u : 0)], p.u, skin);
        if (busy) tool(g, n, p.x + gap * p.u, p.hand, p.u);
      });
    };
  }
  function clutter(e) {
    return function (g) {
      function bottle(x, y, s) {
        fill(g, 'rgba(190,220,235,.9)', x - s * 0.17, y - s * 0.78, s * 0.34, s * 0.78);
        shape(g, 'rgba(190,220,235,.9)', [[x - s * 0.17, y - s * 0.77], [x - s * 0.07, y - s * 0.92], [x + s * 0.07, y - s * 0.92], [x + s * 0.17, y - s * 0.77]]);
        fill(g, '#2f6fd0', x - s * 0.08, y - s, s * 0.16, s * 0.1);
        fill(g, '#e7f1f6', x - s * 0.17, y - s * 0.55, s * 0.34, s * 0.2);
      }
      function phone(x, y, w, h) { shape(g, '#17181c', [[x - w / 2 + 8, y - h / 2], [x + w / 2 + 8, y - h / 2], [x + w / 2 - 8, y + h / 2], [x - w / 2 - 8, y + h / 2]]); }
      if (e === 2) {
        ball(g, '#cfe4ee', 180, 560, 34); ball(g, '#2f6fd0', 180, 560, 17); ball(g, '#cfe4ee', 860, 130, 34); ball(g, '#2f6fd0', 860, 130, 17);
        phone(840, 560, 70, 130); phone(170, 130, 66, 120);
        [[420, 590], [600, 585], [890, 330]].forEach(function (p) { ball(g, '#f3f3f0', p[0], p[1], 24); ball(g, '#fbfbf8', p[0] + 18, p[1] - 8, 17); });
        return;
      }
      const high = e === 0;
      bottle(545, 655, high ? 190 : 480);
      bottle(268, 640, high ? 170 : 400);
      shape(g, '#e9ddc9', high ? [[700, 520], [840, 500], [860, 640], [690, 650]] : [[690, 400], [840, 385], [860, 655], [680, 660]]); // a paper bag
      fill(g, '#d5402f', 735, high ? 570 : 505, 70, high ? 24 : 46);
      phone(410, 640, 100, high ? 60 : 24);
      ball(g, '#f3f3f0', 130, 625, 30); ball(g, '#fbfbf8', 158, 618, 22);
    };
  }

  /* ---------- the list ---------- */

  const VENUES = {
    sports: {
      lens: 85, aim: [0.5, 1 / 3],
      focusAt: function (st) { return st.j === 0 ? 14 : 8; }, // AF-S stays where the runner was
      viewAt: function (act, m) { return act === 'faults' && m === 1 ? [0.52, 0.24, 0.62] : null; }, // framed too tight
      layers: function (st) {
        const fault = st.act === 'faults' ? ['small', 'feet', 'half', 'front'][st.m] : st.mood === 'missed' ? 'half' : '';
        const m = st.mood === 'cheer' ? 3 : fault ? 2 : st.m, back = st.t === 0; // sun behind the runners: faces two stops darker
        const run = fault === 'small' ? moved(runners(m), 330, 300, 0.42) : fault === 'half' ? moved(runners(1), 465, 0, 1) : runners(m);
        const follow = st.q === 1 && m !== 3;
        // following the runner swings the camera, so everything else sweeps past
        function seen(at, own) { return follow ? own - 6 * at / 8 : own; }
        return [
          { key: 'far', at: 60, paint: sportsFar, speed: seen(60, 0) },
          { key: 'crowd', at: 16, paint: sportsCrowd, speed: seen(16, 0.2), tint: back ? [0.6, 0.58, 0.54] : undefined },
          { key: 'run' + m + fault, at: 8, paint: run, speed: m === 3 ? 0.6 : follow ? 0.35 : 6, tint: back ? [0.25, 0.25, 0.25] : undefined }
        ].concat(fault === 'front' ? { key: 'in front', at: 2.5, paint: inFront } : []);
      }
    },
    assembly: {
      lens: 35, focus: 10, aim: [0.57, 0.315], tint: [1.12, 0.98, 0.74],
      layers: function (st) {
        return [
          { key: 'stage', at: 13, paint: assemblyStage, area: [-0.06, -0.05, 1.12, 0.78, 2600], spot: [0.54, 0.3, 0.42, 0.35] },
          { key: 'speaker' + st.m, at: 10, paint: speaker(st.m), area: [0.5, 0.2, 0.2, 0.22, 6500], speed: 0.25,
            tint: st.t === 0 && st.mood !== 'lit' ? [0.25, 0.25, 0.26] : [1, 1, 1] }, // rostrum light off: two stops darker
          { key: 'audience', at: 3, paint: audience, speed: 0.04, tint: [0.36, 0.33, 0.3] }
        ];
      }
    },
    campfire: {
      lens: 35, focus: 4, aim: [0.5, 1 / 3],
      layers: function (st) {
        return [
          { key: 'night', at: 20, paint: nightWood, tint: [1.1, 0.8, 0.6], spot: [0.5, 0.62, 0.45, 0.3] },
          { key: 'campers' + st.m, at: 4, paint: campers(st.m), speed: 0.3, tint: [1.5, 0.72, 0.26], spot: [0.5, 0.5, 0.42, 0.22] },
          { key: 'fire', at: 3, paint: fire, speed: 0.5, glow: 5 }
        ];
      }
    },
    prize: {
      // the dark curtain fools the meter, so a level reading is a stop too bright
      // with the focus box between the two people, the camera focuses on the curtain
      lens: 50, focusAt: function (st) { return st.j === 0 ? 8 : 5; }, aim: [0.5, 0.29], tint: [1.06, 1, 0.9], bias: 1,
      layers: function (st) {
        const fault = st.act === 'faults' ? ['high', 'shut', 'away', 'blocked'][st.m] : st.mood;
        const pose = ['high', 'shut', 'away'].includes(fault) ? fault : fault ? 2 : st.m;
        return [
          { key: 'stage', at: 8, paint: prizeStage, tint: [0.4, 0.38, 0.4], spot: [0.5, 0.3, 0.5, 0.5] },
          { key: 'prize' + pose, at: 5, paint: prize(pose), area: [-0.06, -0.05, 1.12, 0.78, 2600], speed: fault ? 0.12 : [0.9, 0.5, 0.12, 0.9][st.m] }
        ].concat(fault === 'blocked' ? { key: 'standing guest', at: 2.6, paint: standingGuest, tint: [0.16, 0.16, 0.18] } : [], fault === 'blocked' ? { key: 'phone screen', at: 2.6, paint: phoneScreen } : []);
      }
    },
    performance: {
      lens: 50, aim: [0.5, 0.3],
      focusAt: function (st) { return st.act === 'faults' && st.m === 2 ? 2.5 : 8; },
      viewAt: function (act, m) { return act === 'faults' && m === 1 ? [0.5, 0.25, 0.62] : null; }, // framed too tight
      layers: function (st) {
        const fault = st.act === 'faults' ? ['stripes', 'cut', 'heads', 'late'][st.m] : '', m = fault === 'late' ? 1 : fault ? 2 : st.m;
        const spot = st.t === 2; // a spotlight on the dancers: two stops brighter, with a dark stage behind
        const light = STAGE_LIGHTS[st.l].map(function (c, n) { return c.map(function (v) { return spot ? v * (n ? 4 : 0.5) : v; }); });
        const band = st.act === 'band', blocked = st.mood === 'blocked';
        const list = [{ key: 'stage', at: 12, paint: showStage, tint: light[0], spot: [0.5, 0.36, 0.46, 0.45] }];
        if (band) {
          list.push({ key: 'brass' + st.m, at: 9.5, paint: bandRow(st.m, true), tint: light[1], speed: [0.3, 0.15, 0.3][st.m] },
            { key: 'winds' + st.m, at: 8, paint: bandRow(st.m, false), tint: light[1], speed: [0.3, 0.15, 0.3][st.m] },
            { key: 'conductor' + st.m, at: 7.5, paint: conductor(st.m), tint: light[1], speed: [0.1, 0.5, 0.9][st.m] });
        } else {
          list.push({ key: 'dance' + m, at: 8, paint: dancers(m), area: FULL.slice(0, 4).concat(2600), tint: light[1], speed: [3, 2.2, 0.25, 0.1][m] });
        }
        if (fault === 'stripes') list.push({ key: 'stripes', at: 8, paint: stripes });
        if (fault === 'heads') list.push({ key: 'near heads', at: 2.5, paint: nearHeads, tint: [0.3, 0.3, 0.34] });
        if (st.mood === 'glow') list.push({ key: 'screen', at: 4, paint: brightScreen });
        return list.concat({ key: 'heads' + blocked, at: blocked ? 2 : 4, paint: heads(blocked), tint: [0.12, 0.12, 0.14] });
      }
    },
    trip: {
      // lens for the artwork; the group is nearer when you stand too close
      lens: 35, aim: [0.5, 1 / 3], focusAt: function (st) { return st.v === 0 ? 4.2 : 7; },
      layers: function (st) {
        const mood = st.mood, behind = st.b === 0, x = st.v === 2 ? 250 : 500, at = st.v === 0 ? 4.2 : 7;
        const list = [{ key: 'landmark' + x + behind, at: 60, paint: landmark(x, behind), tint: st.b === 3 ? [1.12, 1.12, 1.1] : [1, 1, 1] }];
        const shot = Object.assign({}, st, mood ? { m: 2 } : {}), key = [shot.v, shot.b, shot.m].join('-');
        if (mood === 'scatter') {
          list.push({ key: 'far group', at: 9, paint: scattered(false), speed: 0.5 }, { key: 'near group', at: 7, paint: scattered(true), speed: 0.5 });
        } else {
          [true, false].forEach(function (back) {
            list.push({ key: (back ? 'back' : 'front') + key, at: back ? at + 0.6 : at, paint: tripRow(shot, back),
              area: FULL.slice(0, 4).concat(2500), tint: ON_FACES[st.b], speed: 0.06 });
          });
        }
        if (!mood && st.b >= 2) list.push({ key: 'over' + st.b, at: 5, paint: overhead(st.b), tint: st.b === 2 ? [0.7, 0.7, 0.6] : [0.4, 0.4, 0.4] });
        const walkers = mood === 'path' ? [0, 1] : mood === 'walker' || (!mood && st.m === 0) ? [0] : [];
        if (walkers.length) list.push({ key: 'passers' + walkers.join(''), at: 2.6, paint: passers(walkers), speed: 1.4 });
        return list;
      }
    },
    table: {
      lens: 35, focus: 1.9, aim: [0.5, 1 / 3], tint: [1.03, 1, 0.95],
      layers: function (st) {
        const moods = { pose: 0, heads: 1, sharing: 2, stiff: 3 };
        const m = st.mood ? moods[st.mood] : st.m, e = st.e, high = e === 0, busy = m === 1 || m === 2, list = [];
        if (e !== 2) {
          list.push({ key: 'room' + high, at: 6, paint: workroom(high) });
          [2, 1, 0].forEach(function (n) {
            list.push({ key: 'maker' + [n, high ? 'high' : m], at: SEATS[n].at, paint: maker(n, m, high), speed: 0.04 });
          });
        }
        list.push({ key: 'table' + e, at: e === 2 ? 1.9 : 1.75, paint: tabletop(e) });
        list.push({ key: 'hands' + [e, busy], at: 1.8, paint: hands(e, busy), speed: busy ? 0.55 : 0.05 });
        if (!st.u) list.push({ key: 'clutter' + e, at: e === 2 ? 1.8 : 1.3, paint: clutter(e) });
        return list;
      }
    },
    group: {
      lens: 35, rows: [4, 4.8, 5.6], aim: [0.5, 1 / 3], tint: [1.08, 1, 0.84],
      viewAt: function (act, m) { return act === 'faults' && m === 0 ? [0.5, 0.32, 0.64] : null; }, // framed too tight
      layers: function (st) {
        const fault = st.act === 'faults' ? ['cut', 'phones', 'bags', 'apart'][st.m] : '';
        const dark = st.t === 0; // bright windows behind, so the faces are two stops darker
        const list = [dark ? { key: 'windows', at: 10, paint: hallWindows, tint: [1, 1, 1] } : { key: 'wall', at: 10, paint: hallWall }];
        if (st.g === 1 && !st.mood) return list.concat([{ key: 'line', at: 8, paint: longLine, speed: 0.06 }]);
        const loose = st.mood ? ['chat', 'cross', 'attention'].includes(st.mood) : st.g === 0;
        const mood = st.mood || (loose ? 'chat' : ['phones', 'apart'].includes(fault) ? fault : 'ready'), shot = st.mood || fault ? 3 : st.m;
        const people = ['back', 'mid', 'front'].map(function (name, n) {
          return {
            key: name + mood + (loose ? '' : shot), at: 5.6 - n * 0.8, speed: 0.06,
            area: [0.02, 0.1, 0.96, 0.56, 2500], paint: loose ? crowd(name, mood) : row(name, mood, shot),
            tint: dark ? [0.25, 0.25, 0.25] : undefined
          };
        });
        return list.concat(people, fault === 'bags' ? { key: 'bags', at: 3.7, paint: bags } : []);
      }
    }
  };

  // Distance the camera is focused at, in metres.
  function focusOf(id, st) {
    const v = VENUES[id];
    if (v.focusAt) return v.focusAt(st);
    return v.rows ? v.rows[0] + st.o * 0.8 : v.focus;
  }

  window.PhotoVenues = { VENUES: VENUES, FULL: FULL, focusOf: focusOf };
})();
