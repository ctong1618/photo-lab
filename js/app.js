(function () {
  'use strict';

  const { LESSONS, APERTURES, SHUTTERS, ISOS, FOCALS, DISTANCES, FOCUSES, SUN_DIRECTIONS, SUN_HEIGHTS, CLOUDS, BALANCES, PLACES, SIDESTEPS, TILTS, focal, distance, focus, ev } = PhotoLessons;
  const $ = function (id) { return document.getElementById(id); };
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  function signed(v) { return v > 0 ? '+' + v : v < 0 ? '−' + -v : '0'; }
  function plain(v) { return v; }
  const RINGS = { // shown in this order; names and marks can depend on the lesson
    q: { name: 'Camera', values: ['Still', 'Follow'], say: plain, pitch: 84 },
    g: { name: 'Arrangement', values: ['Crowd', 'One line', 'Rows'], say: plain, pitch: 88 },
    m: {
      get name() { return lesson.momentName || 'Moment'; },
      get values() { return step.moments || lesson.moments || ['']; }, say: plain, pitch: 116
    },
    b: { name: 'They stand in', values: ['Sun behind', 'Full sun', 'Patchy shade', 'Open shade'], say: plain, pitch: 116 },
    v: { name: 'You stand', values: ['Too close', 'Step back', 'Back and left'], say: plain, pitch: 116 },
    e: { name: 'Camera height', values: ['Standing', 'Table height', 'From above'], say: plain, pitch: 116 },
    u: { name: 'The table', values: ['Cluttered', 'Tidied'], say: plain, pitch: 110 },
    n: { name: 'Camera measures', values: ['Whole picture', 'The face'], say: plain, pitch: 122 },
    j: {
      get name() { return lesson.focusModes ? 'Focus mode' : 'Focus box'; },
      get values() { return lesson.focusModes || ['Between them', 'On a face']; }, say: plain, pitch: 122
    },
    l: { name: 'Stage light', values: ['White', 'Red', 'Blue', 'From behind'], say: plain, pitch: 112 },
    o: { name: 'Focus on', values: ['Front row', 'Middle', 'Back row'], say: plain, pitch: 92 },
    f: { name: 'Focal length', values: FOCALS.map(String), say: function (v) { return v + ' mm'; } },
    d: { name: 'Distance', values: DISTANCES.map(function (v) { return (v < 2 ? +v.toFixed(1) : Math.floor(v * 2) / 2) + ' m'; }), say: function (v) { return v; } },
    p: { name: 'Focus', values: FOCUSES.map(function (v) { return v + ' m'; }), say: function (v) { return v; } },
    z: { name: 'Sun direction', values: SUN_DIRECTIONS, say: function (v) { return v; } },
    h: { name: 'Sun height', values: SUN_HEIGHTS.map(function (v) { return v + '°'; }), say: function (v) { return v; } },
    c: { name: 'Cloud', values: CLOUDS, say: function (v) { return v; } },
    w: { name: 'White balance', values: BALANCES.map(String), say: function (v) { return v + ' kelvin'; } },
    x: { name: 'Pinwheel across', values: PLACES, say: function (v) { return v + ' of the way across'; } },
    y: { name: 'Pinwheel down', values: PLACES, say: function (v) { return v + ' of the way down'; } },
    k: { name: 'Step sideways', values: SIDESTEPS.map(function (v) { return signed(v * 100); }), say: function (v) { return v + ' centimetres'; } },
    r: { name: 'Tilt', values: TILTS.map(function (v) { return signed(v) + '°'; }), say: function (v) { return v; } },
    a: { name: 'Aperture', values: APERTURES.map(String), say: function (v) { return 'f/' + v; } },
    s: { name: 'Shutter speed', values: SHUTTERS.map(function (v) { return '1/' + v; }), say: function (v) { return v + ' second'; } },
    i: { name: 'ISO', values: ISOS.map(String), say: function (v) { return 'ISO ' + v; } }
  };

  let lesson = LESSONS[0], stepNo = 0, step = lesson.steps[0];
  const START = { a: 2, s: 4, i: 2, f: 2, d: 2, p: 2, z: 0, h: 2, c: 0, w: 2, x: 2, y: 2, k: 2, r: 2, m: 0, g: 2, o: 1, q: 0, l: 0, b: 3, v: 2, e: 1, u: 1, n: 0, t: 1, j: 1, sun: 0, lux: 0, mood: '' };
  const state = Object.assign({}, START); // chosen settings, whole marks
  const shown = Object.assign({ view: [0.5, 1 / 3, 1] }, START); // eased towards state
  let diagram = null, diagramKind = null;

  /* ---------- progress, kept on this computer ---------- */
  let finished = [];
  try { finished = JSON.parse(localStorage.getItem('photo-lab-finished')) || []; } catch (e) { /* storage unavailable */ }
  function finish(id) {
    if (finished.includes(id)) return;
    finished.push(id);
    try { localStorage.setItem('photo-lab-finished', JSON.stringify(finished)); } catch (e) { /* storage unavailable */ }
    drawLessons();
  }

  /* ---------- drawing ---------- */
  let scene = null;
  try { scene = PhotoScene.create($('photo')); } catch (e) { console.error(e); }
  if (!scene) { $('no-webgl').hidden = false; $('photo').hidden = true; }

  function visible() { return step.rings || lesson.rings || ['a', 's', 'i']; }
  function flag(name) { return step[name] === undefined ? lesson[name] : step[name]; }

  function draw() {
    if (scene) {
      scene.render({
        a: shown.a, s: shown.s, i: shown.i, ev: ev(shown),
        focal: focal(shown), distance: distance(shown) * 1000,
        focus: (visible().includes('p') ? focus(shown) : distance(shown)) * 1000,
        venue: lesson.venue ? {
          id: lesson.venue, w: shown.w, view: shown.view,
          st: { m: state.m, g: state.g, q: state.q, l: state.l, b: state.b, v: state.v, e: state.e, u: state.u, t: state.t, j: state.j, o: shown.o, mood: state.mood, act: step.act }
        } : null,
        frame: lesson.frame ? PhotoFrame.frame(shown) : null,
        light: lesson.light ? shown : null,
        windy: flag('windy'), handheld: flag('handheld'), view: shown.view
      });
    }
    if (diagram) diagram.update(shown);
  }

  function viewOf() {
    const venue = lesson.venue ? PhotoVenues.VENUES[lesson.venue] : { aim: [0.5, 1 / 3] };
    return step.view || (venue.viewAt && venue.viewAt(step.act, state.m)) || [venue.aim[0], venue.aim[1], 1];
  }

  let raf = 0;
  function settle() {
    const goal = viewOf();
    const from = Object.assign({}, shown, { view: shown.view.slice() });
    const far = Math.max(Math.abs(shown.f - state.f), Math.abs(shown.d - state.d));
    const t0 = performance.now(), length = still.matches ? 0 : 320 + 230 * far; // long zooms take longer
    cancelAnimationFrame(raf);
    (function tick(now) {
      const t = length ? Math.min(1, Math.max(0, (now - t0) / length)) : 1;
      const k = 1 - Math.pow(1 - t, 3);
      Object.keys(RINGS).concat('lux').forEach(function (r) { shown[r] = t === 1 ? state[r] : from[r] + (state[r] - from[r]) * k; });
      shown.view = goal.map(function (g, n) { return t === 1 ? g : from.view[n] + (g - from.view[n]) * k; });
      draw();
      if (t < 1) raf = requestAnimationFrame(tick);
    })(t0);
  }

  /* ---------- settings ---------- */
  function range(r) { return (lesson.limits && lesson.limits[r]) || [0, RINGS[r].values.length - 1]; }
  function clamp(r, v) { return Math.max(range(r)[0], Math.min(range(r)[1], v)); }

  // What the meter says. The face can be two stops darker (t: 0) or brighter (t: 2) than the rest.
  function reading() { return ev(state) + (state.n ? (state.t - 1) * 2 : 0); }

  function turn(r, value) {
    value = clamp(r, value);
    if (value === state[r] || !step.use.includes(r)) return;
    state[r] = value;
    if (r === 'f' && step.keep) state.d = value;
    (step.auto || []).forEach(function (other) {
      const off = reading() - (step.level || 0);
      state[other] = clamp(other, state[other] + (other === 'a' ? off : -off));
    });
    refresh();
  }

  function refresh() {
    const off = reading();
    Object.keys(RINGS).forEach(function (r) { rings[r].show(state[r]); });

    const shownOff = Math.max(-3, Math.min(3, off));
    needle.style.left = pos(shownOff) + '%';
    const m = $('meter');
    m.classList.toggle('level', off === 0);
    // the meter isn't right about the faces here, so report what it says and no more
    const fooled = state.t !== 1 || !!(lesson.venue && PhotoVenues.VENUES[lesson.venue].bias);
    const words = fooled ? 'meter reads ' + signed(off) : off === 0 ? 'level exposure' : Math.abs(off) + (Math.abs(off) === 1 ? ' stop' : ' stops') + (off > 0 ? ' too bright' : ' too dark');
    m.setAttribute('aria-label', 'Light meter: ' + words);
    const subject = lesson.venue ? lesson.title + ' (' + flag('place') + (lesson.moments ? ', ' + RINGS.m.values[state.m].toLowerCase() : '') + ')'
      : 'a ' + (lesson.light ? 'garden gnome in daylight' : 'pinwheel on a street at dusk');
    $('photo').setAttribute('aria-label', 'Simulated photo of ' + subject + ', taken with a ' +
      FOCALS[state.f] + ' mm lens' + (lesson.venue ? '' : ' from ' + RINGS.d.values[state.d]) +
      (visible().includes('p') ? ', focused at ' + RINGS.p.values[state.p] + ',' : '') + ' at f/' + APERTURES[state.a] +
      ', 1/' + SHUTTERS[state.s] + ' second, ISO ' + ISOS[state.i] + ': ' + words);
    $('conditions').textContent = [off === 0 && !fooled ? 'Exposure level' : words.charAt(0).toUpperCase() + words.slice(1)].concat(
      lesson.venue ? [flag('place')].concat(flag('handheld') ? 'handheld' : [])
        : [flag('windy') ? 'windy' : 'no wind', flag('handheld') ? 'handheld' : 'on a tripod']
    ).concat(['a', 's', 'i'].filter(function (r) { return !visible().includes(r); }).map(function (r) {
      return r === 's' ? RINGS.s.values[state.s] : RINGS[r].say(RINGS[r].values[state[r]]);
    })).join(', ');

    if (step.goals) {
      let all = true;
      step.goals.forEach(function (g, n) {
        const ok = g.ok(state);
        all = all && ok;
        const li = $('text').querySelectorAll('.goals li')[n];
        li.classList.toggle('ok', ok);
        li.querySelector('span').textContent = ok ? ' (done)' : '';
      });
      const note = $('text').querySelector('.done');
      const msg = all ? step.done : '';
      if (note.textContent !== msg) note.textContent = msg;
      if (all && !step.practice) finish(lesson.id);
    }
    settle();
  }

  /* ---------- rings ---------- */
  function makeRing(r) {
    const def = RINGS[r], PITCH = def.pitch || 58; // px between engraved marks
    const box = document.createElement('div');
    box.innerHTML = '<div class="ring-head"><span id="ring-' + r + '">' + '</span><small></small></div>' +
      '<div class="ring" role="slider" aria-labelledby="ring-' + r + '"><div class="strip"></div></div>';
    $('rings').appendChild(box);
    const ring = box.querySelector('.ring'), strip = box.querySelector('.strip');
    let marks = [];
    function engrave() {
      box.querySelector('span').textContent = def.name;
      strip.textContent = '';
      marks = def.values.map(function (v, n) {
        const b = document.createElement('b');
        b.textContent = v;
        b.style.cssText = 'left:' + n * PITCH + 'px;width:' + PITCH + 'px;margin-left:' + -PITCH / 2 + 'px';
        if (n < range(r)[0] || n > range(r)[1]) b.className = 'out';
        strip.appendChild(b);
        return b;
      });
      ring.setAttribute('aria-valuemin', range(r)[0]);
      ring.setAttribute('aria-valuemax', range(r)[1]);
    }

    let drag = null;
    function slide(px, animate) {
      strip.style.transition = animate && !still.matches ? 'transform .25s ease-out' : 'none';
      strip.style.transform = 'translateX(' + px + 'px)';
    }
    ring.addEventListener('pointerdown', function (e) {
      if (!step.use.includes(r) || e.button) return;
      drag = { x: e.clientX, from: state[r], moved: false };
      ring.setPointerCapture(e.pointerId);
      ring.classList.add('dragging');
    });
    ring.addEventListener('pointermove', function (e) {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) drag.moved = true;
      if (!drag.moved) return;
      const at = Math.max(range(r)[0] - 0.3, Math.min(range(r)[1] + 0.3, drag.from - dx / PITCH));
      turn(r, Math.round(at));
      slide(-at * PITCH, false);
    });
    function release(e) {
      if (!drag) return;
      const d = drag;
      drag = null;
      ring.classList.remove('dragging');
      if (!d.moved && e.type === 'pointerup') { // a click picks the number under the pointer
        const box = ring.getBoundingClientRect();
        turn(r, d.from + Math.round((e.clientX - box.left - box.width / 2) / PITCH));
      }
      slide(-state[r] * PITCH, true);
    }
    ring.addEventListener('pointerup', release);
    ring.addEventListener('pointercancel', release);
    ring.addEventListener('keydown', function (e) {
      const last = def.values.length - 1;
      const to = {
        ArrowRight: state[r] + 1, ArrowUp: state[r] + 1, ArrowLeft: state[r] - 1, ArrowDown: state[r] - 1,
        Home: 0, End: last
      }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      turn(r, to);
    });

    return {
      mode: function () {
        box.hidden = !visible().includes(r);
        engrave();
        const on = step.use.includes(r);
        ring.setAttribute('aria-disabled', String(!on));
        ring.tabIndex = on ? 0 : -1;
        box.querySelector('small').textContent = on ? 'Drag to turn' : (step.auto || []).includes(r) ? 'Set by camera'
          : r === 'd' && step.keep ? 'You walk to match' : 'Fixed';
      },
      show: function (n) {
        marks.forEach(function (m, k) { m.classList.toggle('on', k === n); });
        ring.setAttribute('aria-valuenow', n);
        ring.setAttribute('aria-valuetext', def.say(def.values[n] || ''));
        if (!drag) slide(-n * PITCH, true);
      }
    };
  }
  const rings = {};
  Object.keys(RINGS).forEach(function (r) { rings[r] = makeRing(r); });

  /* ---------- dragging the photo, in the composition lesson ---------- */
  const photo = document.querySelector('.photo');
  let hold = null;
  function movable() { return lesson.frame && (step.use.includes('x') || step.use.includes('y')); }
  photo.addEventListener('pointerdown', function (e) {
    if (!movable() || e.button) return;
    hold = { x: e.clientX, y: e.clientY, fromX: state.x, fromY: state.y };
    photo.setPointerCapture(e.pointerId);
    photo.classList.add('dragging');
  });
  photo.addEventListener('pointermove', function (e) {
    if (!hold) return;
    const size = photo.getBoundingClientRect(); // one mark is a sixth of the frame
    turn('x', Math.round(hold.fromX + (e.clientX - hold.x) / size.width * 6));
    turn('y', Math.round(hold.fromY + (e.clientY - hold.y) / size.height * 6));
  });
  ['pointerup', 'pointercancel'].forEach(function (n) {
    photo.addEventListener(n, function () { hold = null; photo.classList.remove('dragging'); });
  });

  /* ---------- meter ---------- */
  function pos(v) { return 50 + v * 15; }
  for (let v = -3; v <= 3; v++) {
    const s = document.createElement('span');
    s.textContent = v > 0 ? '+' + v : v < 0 ? '−' + -v : '0';
    s.style.left = pos(v) + '%';
    if (!v) s.className = 'zero';
    $('meter').appendChild(s);
  }
  const needle = document.createElement('i');
  $('meter').appendChild(needle);

  /* ---------- navigation ---------- */
  function link(l, n) { return '#/' + l.id + '/' + (n + 1); }

  function drawLessons() {
    $('lessons').innerHTML = [['assignments', 'Assignments'], ['skills', 'Camera skills']].map(function (g) {
      return '<div class="lesson-group" role="group" aria-label="' + g[1] + '"><span>' + g[1] + '</span>' +
        LESSONS.filter(function (l) { return l.group === g[0]; }).map(function (l) {
          return '<a href="' + link(l, 0) + '"' + (l === lesson ? ' aria-current="page"' : '') + '>' + l.title +
            (finished.includes(l.id) ? '<span class="tick" role="img" aria-label="finished">✓</span>' : '') + '</a>';
        }).join('') + '</div>';
    }).join('');
    const here = $('lessons').querySelector('[aria-current]'), strip = here.parentNode;
    strip.scrollLeft = here.offsetLeft - strip.clientWidth / 2 + here.offsetWidth / 2;
  }

  function neighbour(dir) {
    const l = LESSONS.indexOf(lesson);
    if (lesson.steps[stepNo + dir]) return [lesson, stepNo + dir];
    const other = LESSONS[l + dir];
    return other ? [other, dir > 0 ? 0 : other.steps.length - 1] : null;
  }

  function go(dir) {
    const to = neighbour(dir);
    if (to) location.hash = link(to[0], to[1]);
  }

  /* ---------- practice steps: choosing and saying the words ---------- */
  function addPractice() {
    const box = $('text');
    if (step.choices) {
      const list = document.createElement('div');
      list.className = 'choices';
      const reply = document.createElement('p');
      reply.className = 'reply';
      reply.setAttribute('role', 'status');
      step.choices.forEach(function (c) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = c.say;
        b.addEventListener('click', function () {
          list.querySelectorAll('button').forEach(function (x) { x.className = ''; x.setAttribute('aria-pressed', 'false'); });
          b.className = c.good ? 'good' : 'poor';
          b.setAttribute('aria-pressed', 'true');
          reply.className = 'reply ' + b.className;
          reply.textContent = (c.good ? 'That works. ' : 'Try another. ') + c.why;
          state.mood = c.mood;
          settle();
        });
        list.appendChild(b);
      });
      box.append(list, reply);
    }
    if (step.script) {
      const cue = document.createElement('ol');
      cue.className = 'cue';
      step.script.forEach(function (s) { const li = document.createElement('li'); li.textContent = s; cue.appendChild(li); });
      const checks = document.createElement('div');
      checks.className = 'checks';
      const done = document.createElement('p');
      done.className = 'done';
      done.setAttribute('role', 'status');
      step.checks.forEach(function (c) {
        const label = document.createElement('label'), tick = document.createElement('input');
        tick.type = 'checkbox';
        label.append(tick, c);
        checks.appendChild(label);
      });
      checks.addEventListener('change', function () {
        const all = !checks.querySelector('input:not(:checked)');
        done.textContent = all ? step.done : '';
        if (all && !step.practice) finish(lesson.id);
      });
      box.append(cue, checks, done);
    }
  }

  /* ---------- pocket card ---------- */
  function showCard() {
    const c = lesson.card, talk = lesson.id === 'charge';
    const job = PhotoGear.JOBS.find(function (j) { return j.id === lesson.id; });
    function part(title, items) {
      return '<section><h3>' + title + '</h3><ul>' + items.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></section>';
    }
    $('card-body').innerHTML = '<h2>' + lesson.title + '</h2><div class="card-parts">' + part('Before you go', c.before.concat('Check the school’s list of students who must not appear in photos')) +
      part(talk ? 'How to stand and speak' : 'Starting settings', c.settings) + part(talk ? 'The order' : 'Photos to get', c.shots) +
      part('What to say', c.say) + (job ? part('On your Nikon', ['Mode dial: ' + job.t.mode + '. ' + job.instead, 'Lens: ' + PhotoGear.LENSES[job.lens].short + '. ' + job.other,
        'Back dial: shutter. Front dial: aperture', 'Hold ISO, Fn1 (white balance) or Fn2 (focus), then turn a dial', 'Hold the release mode button, back left, for single or burst']) : '') + '</div>';
    $('card').showModal();
  }
  $('card-open').addEventListener('click', showCard);
  $('card-print').addEventListener('click', function () { window.print(); });
  $('card-close').addEventListener('click', function () { $('card').close(); });

  /* ---------- how to do this step on the club's own camera (gear.js) ---------- */
  function drawKit() {
    const { JOBS, LENSES, RING_HELP } = PhotoGear;
    const job = JOBS.find(function (j) { return j.id === lesson.id; });
    const lines = step.use.map(function (r) { return RING_HELP[r === 'j' && lesson.focusModes ? 'af' : r]; })
      .filter(function (t, n, all) { return t && all.indexOf(t) === n; });
    $('kit').hidden = !lines.length;
    $('kit').innerHTML = '<h3>On your Nikon</h3>' + lines.map(function (t) { return '<p>' + t + '</p>'; }).join('') +
      (job ? '<p>Mode: <b>' + job.t.mode + '</b>. ' + job.why + ' <a href="kit.html#mode">Which mode?</a></p><p>Lens: <b>' + LENSES[job.lens].short + '</b>. ' + job.other + '</p><a href="kit.html#set-' + job.id + '">Practise setting the camera for this</a>' : '<a href="kit.html">Find these on the camera</a>');
  }

  function open(first) {
    const m = location.hash.match(/^#\/([a-z]+)\/(\d+)$/);
    const found = m && LESSONS.find(function (l) { return l.id === m[1]; });
    const changed = first || (found || LESSONS[0]) !== lesson;
    lesson = found || LESSONS[0];
    stepNo = found ? Math.max(0, Math.min(lesson.steps.length - 1, m[2] - 1)) : 0;
    step = lesson.steps[stepNo];
    Object.assign(state, START, { sun: lesson.light ? 1 : 0, lux: lesson.lux || 0, mood: step.mood || '',
      f: lesson.venue ? FOCALS.indexOf(PhotoVenues.VENUES[lesson.venue].lens) : START.f }, step.set);
    if (changed) Object.assign(shown, state, { view: viewOf() }); // cut, don't fade, between scenes

    const kind = step.diagram || lesson.diagram || '';
    if (kind !== diagramKind) {
      if (diagram && diagram.stop) diagram.stop();
      diagram = kind ? PhotoDiagrams[kind]($('diagram')) : null;
      diagramKind = kind;
      $('diagram').hidden = !kind;
    }
    if (changed) drawLessons();
    const practice = !!(step.choices || step.script);
    step.use = step.use || [];
    document.querySelector('.under').hidden = $('rings').hidden = practice;
    document.body.classList.toggle('practice', practice);
    $('card-open').hidden = !lesson.card;
    document.title = step.title + ' · Photo Lab';
    $('steps').innerHTML = lesson.steps.map(function (s, n) {
      return '<button type="button" data-n="' + n + '" title="' + s.title + '" aria-label="Step ' + (n + 1) + ': ' + s.title + '"' +
        (n === stepNo ? ' aria-current="step"' : '') + '>' + (n + 1) + '</button>';
    }).join('');
    $('text').innerHTML = '<h2>' + step.title + '</h2>' + step.body + (step.goals
      ? '<ul class="goals">' + step.goals.map(function (g) { return '<li>' + g.text + '<span></span></li>'; }).join('') + '</ul><p class="done" role="status"></p>'
      : '');
    addPractice();
    drawKit();
    $('back').disabled = !neighbour(-1);
    const next = neighbour(1);
    $('next').disabled = !next;
    $('next').textContent = !next ? 'Last step' : next[0] === lesson ? 'Next' : 'Next: ' + next[0].title;
    $('thirds').hidden = !lesson.frame || !scene;
    $('square').hidden = !step.square || !scene;
    photo.classList.toggle('movable', !!movable());
    photo.style.touchAction = !movable() ? '' : step.use.includes('y') ? 'none' : 'pan-y';
    Object.keys(rings).forEach(function (r) { rings[r].mode(); });
    $('rings').classList.toggle('many', visible().length > 3);
    refresh();
    if (!first) {
      $('text').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  $('steps').addEventListener('click', function (e) {
    const b = e.target.closest('button');
    if (!b) return;
    if (+b.dataset.n === stepNo) open(false); // the current step again: reset its settings
    else location.hash = link(lesson, +b.dataset.n);
  });
  $('back').addEventListener('click', function () { go(-1); });
  $('next').addEventListener('click', function () { go(1); });
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('[role=slider], input, dialog')) return;
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  });
  window.addEventListener('hashchange', function () {
    // already on this step: keep the settings the learner has chosen
    if (location.hash !== link(lesson, stepNo)) open(false);
  });
  new ResizeObserver(draw).observe($('photo'));
  open(true);
})();
