/* Know your kit: find the controls, set the camera for a job, choose a lens, fix a problem,
 * then do it all on the real camera. The facts and questions are in gear.js. */
(function () {
  'use strict';

  const { MODES, MODE_QUIZ, CONTROLS, DRILL, LENSES, JOBS, LENS_QUIZ, FIXES, CHECKS } = PhotoGear;
  const { el, read, write } = PhotoPage;
  const $ = function (id) { return document.getElementById(id); };
  const APERTURES = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16'];
  const SHUTTERS = ['1000', '500', '250', '125', '60', '30', '15', '8', '4', '2'];
  const ISOS = [100, 200, 400, 800, 1600, 3200, 6400, 12800];

  const saved = Object.assign({ find: 0, mode: 0, set: [], lens: 0, fix: 0, times: {}, checks: [] }, read('photo-lab-kit', {}));
  function save() { write('photo-lab-kit', saved); }

  function html(tag, text, cls) { return el(tag, { class: cls || '', innerHTML: text }); }
  function go(text, next, plain) { return el('button', { type: 'button', class: plain ? 'big plain' : 'big', onclick: next }, text); }
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function bodies() {
    return el('div', { class: 'bodies' }, [['From above', PhotoCamera.top()], ['From behind', PhotoCamera.back()], ['From the front', PhotoCamera.front()]].map(function (v) {
      return el('figure', {}, [el('div', { innerHTML: v[1] }), el('figcaption', {}, v[0])]);
    }));
  }
  function mark(box, names, cls) {
    box.querySelectorAll('.hot').forEach(function (g) { g.classList.toggle(cls, names.includes(g.dataset.c)); });
  }
  function nearest(box, x, y) { // a fingertip is wider than these buttons, so a near miss counts
    let best = null, least = Infinity;
    box.querySelectorAll('.hot').forEach(function (g) {
      const r = g.getBoundingClientRect();
      const gap = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      const d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y);
      if (gap < 24 && d < least) { least = d; best = g; }
    });
    return best;
  }
  function onPress(box, act) {
    box.addEventListener('click', function (e) {
      const g = e.target.closest('.hot') || nearest(box, e.clientX, e.clientY);
      if (g) act(g.dataset.c);
    });
    box.addEventListener('keydown', function (e) {
      const g = e.target.closest('.hot');
      if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); act(g.dataset.c); }
    });
  }
  function bring(node) { // phones: keep the words and the answer in view
    const r = node.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) node.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- find the controls ---------- */
  function find() {
    const cameras = bodies(), told = el('div', { class: 'told', role: 'status' });
    function explain(c) {
      const k = CONTROLS[c];
      mark(cameras, [c], 'on');
      told.replaceChildren(el('h3', {}, k.name), el('p', { class: 'left' }, k.where), html('p', k.does), html('p', '<b>At an event:</b> ' + k.when));
    }
    told.append(html('p', 'Press any part of the camera to see what it does. Start with the two dials, then ISO, Fn1 and Fn2. Those five do most of the work at every event.'));
    onPress(cameras, explain);
    $('find').replaceChildren(
      el('h2', {}, 'Find the controls'),
      el('p', { class: 'lead' }, 'When you know where everything is, you can watch the event and not the camera. This is your club’s Nikon Z5 II.'),
      told, cameras,
      el('div', { class: 'after' }, [go('Test me: ten situations', drill), el('span', { class: 'left' }, saved.find ? 'Your best: ' + saved.find + ' of 10' : '')])
    );
  }

  function drill() {
    const list = shuffle(DRILL).slice(0, 10), missed = [];
    let n = 0, right = 0, tries = 0, over = false;
    const cameras = bodies(), count = el('p', { class: 'left' }), ask = el('p', { class: 'ask' }), reply = el('p', { class: 'reply', role: 'status' });
    const next = go('Next', function () { n++; if (n < list.length) pose(); else finish(); });
    const told = el('div', { class: 'told' }, [count, ask, reply, next]);
    function pose() {
      tries = 0; over = false; next.hidden = true;
      count.textContent = (n + 1) + ' of ' + list.length + '. Press the control you need.';
      ask.textContent = list[n][0];
      reply.textContent = ''; reply.className = 'reply';
      mark(cameras, [], 'on'); mark(cameras, [], 'no');
      bring(told);
    }
    onPress(cameras, function (c) {
      if (over) return;
      const ok = list[n][1].includes(c);
      tries++;
      if (ok || tries === 2) {
        over = true;
        if (ok && tries === 1) right++; else missed.push(list[n]);
        mark(cameras, [ok ? c : list[n][1][0]], 'on');
        mark(cameras, ok ? [] : [c], 'no');
        const best = CONTROLS[list[n][1][0]];
        reply.className = 'reply ' + (ok ? 'good' : 'poor');
        reply.textContent = (ok ? 'Yes. ' : 'It’s the ' + best.name + ', ' + best.where + '. ') + list[n][2];
        next.hidden = false;
        next.textContent = n === list.length - 1 ? 'See how I did' : 'Next';
      } else {
        mark(cameras, [c], 'no');
        reply.className = 'reply poor';
        reply.textContent = 'That’s the ' + CONTROLS[c].name + '. One more try.';
      }
      bring(told);
    });
    function finish() {
      saved.find = Math.max(saved.find, right); save();
      $('find').replaceChildren(
        el('h2', {}, right === 10 ? 'Ten out of ten' : right + ' of 10 at the first try'),
        el('p', { class: 'lead' }, right >= 9 ? 'You know where things are. Now do the same on the real camera without looking down.' : 'The ones below are worth finding on the real camera before you try again.'),
        el('ul', { class: 'missed' }, missed.map(function (m) { const k = CONTROLS[m[1][0]]; return el('li', {}, [el('b', {}, k.name + ', ' + k.where + '. '), m[0]]); })),
        go('Ten more', drill), go('Look around the camera', find, true)
      );
      scrollTo(0, 0);
    }
    $('find').replaceChildren(el('h2', {}, 'Which control?'), told, cameras);
    pose();
    scrollTo(0, 0);
  }

  /* ---------- the working camera ---------- */
  const WB = [['Auto', 1.6], ['Direct sunlight', 2], ['Cloudy', 2.6], ['Shade', 4], ['Incandescent', 0], ['Colour temperature', 2]];
  const KELVIN = [3000, 4000, 5000, 6500];
  const FOCUS = ['AF-A', 'AF-S', 'AF-C', 'MF'];
  const AREA = ['Single-point', 'Dynamic-area', 'Wide-area (S)', 'Wide-area (L)', '3D-tracking', 'Auto-area'];
  const RELEASE = ['Single', 'Continuous L', 'Continuous H', 'Continuous H (extended)', 'Self-timer'];
  const FRESH = { mode: 'AUTO', s: 3, a: 4, iso: 0, auto: true, wb: 'Auto', k: 5000, focus: 'AF-A', area: 'Auto-area', release: 0 };
  const HOLDS = { iso: 'ISO', fn1: 'Fn1', fn2: 'Fn2', release: 'Release' };

  // What the camera works out for itself. Returns the settings actually used, and how far off level they are.
  function expose(cam, lux) {
    const r = { s: cam.s, a: cam.a, iso: cam.iso };
    const ev = function () { return -r.a + r.s + r.iso - 4 + lux; };
    const fit = function (key, dir, lo, hi) { r[key] = Math.max(lo, Math.min(hi, r[key] - dir * ev())); };
    const all = cam.mode === 'AUTO' || cam.mode === 'P' || cam.mode[0] === 'U', auto = cam.auto || cam.mode === 'AUTO';
    if (auto) r.iso = 0;
    if (all) { r.a = 4; r.s = 3; fit('a', -1, 2, 7); if (!auto) fit('s', 1, 0, 9); }
    if (cam.mode === 'A') { fit('s', 1, 0, auto ? 3 : 9); }
    if (cam.mode === 'S') fit('a', -1, 2, 7);
    if (auto) fit('iso', 1, 0, 7);
    r.ev = ev();
    return r;
  }

  // What a dial does now: [list, current, setter, name]
  function dial(cam, held, front) {
    const step = function (key, list, name) { return { list: list, at: list.indexOf(cam[key]), set: function (v) { cam[key] = v; }, name: name }; };
    const marks = function (key, lo, hi, name, say) {
      const list = []; for (let v = lo; v <= hi; v++) list.push(v);
      return Object.assign(step(key, list, name), { say: say });
    };
    if (cam.mode === 'AUTO' && held !== 'release') return 'In AUTO the camera decides this. Turn the mode dial to M first.';
    if (held === 'iso') return front ? Object.assign(step('auto', [false, true], 'Auto ISO'), { say: function (v) { return v ? 'on' : 'off'; } }) : marks('iso', 0, 7, 'ISO', function (v) { return ISOS[v]; });
    if (held === 'fn1') return !front ? step('wb', WB.map(function (w) { return w[0]; }), 'White balance')
      : cam.wb === 'Colour temperature' ? Object.assign(step('k', KELVIN, 'Colour temperature'), { say: function (v) { return v + ' K'; } }) : 'Nothing to change here. Choose colour temperature with the back dial first.';
    if (held === 'fn2') return front ? step('area', AREA, 'Focus area') : step('focus', FOCUS, 'Focus mode');
    if (held === 'release') return front ? 'The front dial sets the burst speed on the real camera. Use the back dial here.' : marks('release', 0, 4, 'Release mode', function (v) { return RELEASE[v]; });
    if (cam.mode[0] === 'U') return cam.mode + ' is empty here, so it works like P. Turn the mode dial to the mode you need.';
    if (front) return 'AM'.includes(cam.mode) ? marks('a', 2, 7, 'Aperture', function (v) { return 'f/' + APERTURES[v]; }) : 'In ' + cam.mode + ' the camera chooses the aperture.';
    return 'SM'.includes(cam.mode) ? marks('s', 0, 8, 'Shutter speed', function (v) { return '1/' + SHUTTERS[v]; }) : 'In ' + cam.mode + ' the camera chooses the shutter speed.';
  }

  function goalsOf(job) {
    const t = job.t, g = [];
    function add(text, ok, how, parts) { g.push({ text: text, ok: ok, how: how, parts: parts }); }
    add('Mode dial on ' + t.mode, function (c) { return c.mode === t.mode; }, 'Turn the <b>mode dial</b> on top to ' + t.mode + '.', ['mode']);
    if (t.s !== undefined) add('Shutter speed 1/' + SHUTTERS[t.s], function (c) { return c.s === t.s; }, 'Hold nothing. Turn the <b>back dial</b>.', ['main']);
    add('Aperture f/' + APERTURES[t.a], function (c) { return c.a === t.a; }, 'Hold nothing. Turn the <b>front dial</b>.', ['sub']);
    if (t.auto) add('Auto ISO on', function (c) { return c.auto; }, 'Hold <b>ISO</b> and turn the <b>front dial</b>.', ['iso', 'sub']);
    else add('ISO ' + ISOS[t.iso] + ', Auto ISO off', function (c) { return !c.auto && c.iso === t.iso; }, 'Hold <b>ISO</b>. The <b>front dial</b> switches Auto ISO off, and the <b>back dial</b> sets the number.', ['iso', 'main', 'sub']);
    if (t.wb) add('White balance: ' + (t.k ? t.k + ' K' : t.wb.toLowerCase()), function (c) { return c.wb === t.wb && (!t.k || c.k === t.k); },
      'Hold <b>Fn1</b> and turn the <b>back dial</b> to ' + t.wb.toLowerCase() + '.' + (t.k ? ' Then turn the <b>front dial</b> to ' + t.k + ' K.' : ''), t.k ? ['fn1', 'main', 'sub'] : ['fn1', 'main']);
    add(t.focus === 'AF-C' ? 'AF-C, to follow movement' : 'AF-S, for people staying still', function (c) { return c.focus === t.focus; }, 'Hold <b>Fn2</b> and turn the <b>back dial</b> to ' + t.focus + '.', ['fn2', 'main']);
    if (t.area) add('Focus area: ' + t.area.toLowerCase(), function (c) { return c.area === t.area; }, 'Hold <b>Fn2</b> and turn the <b>front dial</b>.', ['fn2', 'sub']);
    if (t.release !== undefined) add(t.release ? 'Fast burst: Continuous H' : 'Single shots', function (c) { return t.release ? c.release === 2 || c.release === 3 : !c.release; },
      'Hold the <b>release mode button</b> on the back, top left, and turn the <b>back dial</b>.', ['release', 'main']);
    return g;
  }

  let scene = null, redraw = null;
  const finder = el('canvas', { class: 'finder', role: 'img', 'aria-label': 'Simulated photo through your camera' });

  function shoot(job, cam, mm) {
    if (!scene) return null;
    const r = expose(cam, job.lux), wb = cam.mode === 'AUTO' ? 'Auto' : cam.wb;
    const w = wb === 'Colour temperature' ? KELVIN.indexOf(cam.k) : WB.find(function (x) { return x[0] === wb; })[1];
    scene.render({
      a: r.a, s: r.s, i: r.iso, ev: r.ev, focal: mm || job.scene[1], distance: 0, focus: 0, frame: null, light: null, windy: false, handheld: !job.tripod,
      view: [0.5, 1 / 3, 1], venue: { id: job.scene[0], w: w, st: Object.assign({ m: 0, g: 2, q: 0, l: 0, o: 1, b: 3, v: 2, e: 1, u: 1 }, job.scene[2]) }
    });
    return r;
  }
  function ready() { // the photo canvas is shared by two tabs, so it starts when it is first on the page
    if (scene || !finder.isConnected) return;
    try { scene = PhotoScene.create(finder); } catch (e) { console.error(e); }
    if (!scene) finder.replaceWith(el('p', { class: 'left' }, 'No picture: WebGL 2 is switched off in this browser. The controls still work.'));
    else new ResizeObserver(function () { if (redraw) redraw(); }).observe(finder);
  }

  function setup(id) {
    const job = JOBS.find(function (j) { return j.id === id; }) || JOBS[0];
    const before = JOBS.find(function (j) { return j.id === job.after; });
    const cam = Object.assign({}, FRESH, before ? before.t : {});
    const goals = goalsOf(job);
    let held = null, done = false;

    const cameras = bodies(), status = el('p', { class: 'reply', role: 'status' }), screen = el('div', { class: 'screen' }), meter = el('p', { class: 'left' });
    const list = el('ul', { class: 'goals' }), end = el('div', { class: 'end', role: 'status' });

    const modes = el('div', { class: 'keys', role: 'group', 'aria-label': 'Mode dial' }, PhotoCamera.MODES.slice(0, 5).map(function (m) {
      return el('button', { type: 'button', onclick: function () { turnMode(m); } }, m);
    }));
    const holds = el('div', { class: 'keys', role: 'group', 'aria-label': 'Buttons to hold' }, Object.keys(HOLDS).map(function (h) {
      return el('button', { type: 'button', onclick: function () { hold(h); } }, HOLDS[h]);
    }));
    function wheel(name, front) {
      return el('div', { class: 'wheel' }, [
        el('button', { type: 'button', 'aria-label': name + ', turn left', onclick: function () { turn(front, -1); } }, '◀'),
        el('span', {}, name),
        el('button', { type: 'button', 'aria-label': name + ', turn right', onclick: function () { turn(front, 1); } }, '▶')
      ]);
    }
    function say(text, cls) { status.className = 'reply ' + (cls || ''); status.innerHTML = text; }
    function turnMode(m) {
      cam.mode = m; held = null;
      say(m === 'AUTO' ? 'AUTO. The camera decides nearly everything.' : 'Mode dial on ' + m + '.');
      update();
    }
    function hold(h) {
      held = held === h ? null : h;
      say(held ? 'Holding <b>' + HOLDS[h] + '</b>. Now turn a dial.' : 'You let go of ' + HOLDS[h] + '.');
      update();
    }
    function turn(front, by) {
      const d = dial(cam, held, front);
      if (typeof d === 'string') { say(d, 'poor'); return; }
      const to = Math.max(0, Math.min(d.list.length - 1, d.at + by)), v = d.list[to];
      if (to === d.at) say(d.name + ': that’s the end. Turn the other way.');
      else { d.set(v); say((held ? 'Holding ' + HOLDS[held] + ', ' : '') + (front ? 'front dial: ' : 'back dial: ') + d.name.toLowerCase() + ' <b>' + (d.say ? d.say(v) : v) + '</b>'); }
      update();
    }
    function update() {
      const r = expose(cam, job.lux);
      redraw = function () { shoot(job, cam); };
      redraw();
      mark(cameras, held ? [held] : [], 'on');
      mark(cameras, [], 'tip');
      cameras.querySelector('.k-turn').style.transform = 'rotate(' + PhotoCamera.MODES.indexOf(cam.mode) * 45 + 'deg)';
      modes.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === cam.mode)); });
      holds.querySelectorAll('button').forEach(function (b, n) { b.setAttribute('aria-pressed', String(Object.keys(HOLDS)[n] === held)); });
      const auto = cam.auto || cam.mode === 'AUTO', full = cam.mode === 'AUTO';
      screen.replaceChildren.apply(screen, [
        ['Mode', cam.mode], ['Shutter', '1/' + SHUTTERS[r.s]], ['Aperture', 'f/' + APERTURES[r.a]], [auto ? 'ISO AUTO' : 'ISO', ISOS[r.iso]],
        ['White balance', full ? 'Auto' : cam.wb === 'Colour temperature' ? cam.k + ' K' : cam.wb], ['Focus', full ? 'AF-A' : cam.focus], ['Area', full ? 'Auto-area' : cam.area], ['Release', RELEASE[cam.release]]
      ].map(function (p) { return el('span', {}, [el('small', {}, p[0]), String(p[1])]); }));
      const off = r.ev;
      meter.textContent = 'Light meter: ' + (off ? (off > 0 ? '+' : '−') + Math.abs(off) + (Math.abs(off) === 1 ? ' stop' : ' stops') : '0') +
        (job.level === off && off ? '. Right for this dark curtain.' : off > (job.level || 0) ? '. Too bright.' : off < (job.level || 0) ? '. Too dark.' : '. Level.');
      let all = true;
      goals.forEach(function (g, n) { const ok = g.ok(cam); all = all && ok; list.children[n].classList.toggle('ok', ok); list.children[n].querySelector('.sr').textContent = ok ? ' (done)' : ''; });
      if (all && !done) {
        if (!saved.set.includes(job.id)) saved.set.push(job.id);
        save(); drawJobs();
        const after = JOBS[JOBS.indexOf(job) + 1];
        end.replaceChildren(el('p', { class: 'done' }, 'Camera ready. ' + job.learn), el('p', {}, 'Now pick up the real camera and do the same thing again.'),
          after ? el('a', { class: 'big', href: '#set-' + after.id }, 'Next: ' + after.title) : el('a', { class: 'big', href: '#check' }, 'Try it on the real camera'));
      }
      done = all;
      if (!all) end.replaceChildren();
    }
    goals.forEach(function (g) {
      list.append(el('li', {}, [g.text, el('span', { class: 'sr' }), ' ', el('button', { type: 'button', class: 'how', 'aria-label': 'How: ' + g.text, onclick: function () {
        say(g.how); mark(cameras, g.parts, 'tip'); bring(status);
      } }, 'How?')]));
    });
    onPress(cameras, function (c) {
      if (HOLDS[c]) hold(c);
      else if (c === 'main') turn(false, 1);
      else if (c === 'sub') turn(true, 1);
      else if (c === 'mode') turnMode(PhotoCamera.MODES[(PhotoCamera.MODES.indexOf(cam.mode) + 1) % 8]);
      else say('<b>' + CONTROLS[c].name + '.</b> ' + CONTROLS[c].does + ' You don’t need it for this job.');
    });

    const jobs = el('div', { class: 'jobs', role: 'group', 'aria-label': 'Choose an assignment' });
    function drawJobs() {
      jobs.replaceChildren.apply(jobs, JOBS.map(function (j) {
        return el('a', Object.assign({ href: '#set-' + j.id }, j === job ? { 'aria-current': 'true' } : {}), j.title + (saved.set.includes(j.id) ? ' ✓' : ''));
      }));
    }
    drawJobs();
    const L = LENSES[job.lens];
    $('set').replaceChildren(
      el('h2', {}, 'Set the camera for the job'),
      el('p', { class: 'lead' }, 'Club cameras are shared, so you always start with somebody else’s settings. Change what’s wrong, the way you would on the real camera: hold a button, turn a dial.'),
      jobs,
      el('div', { class: 'bench' }, [
        el('div', { class: 'seen' }, [finder, screen, meter,
          el('div', { class: 'grip' }, [
            el('div', {}, [el('p', {}, 'Mode dial'), modes]), el('div', {}, [el('p', {}, 'Hold a button (press again to let go)'), holds]),
            el('div', { class: 'wheels' }, [wheel('Front dial', true), wheel('Back dial', false)])
          ]), status]),
        el('div', { class: 'task' }, [el('h3', {}, job.title), el('p', {}, job.brief), el('p', { class: 'fit' }, [el('b', {}, 'Why ' + job.t.mode + ': '), job.why]), el('p', { class: 'fit' }, [el('b', {}, 'Lens: '), L.short + ' at about ' + job.mm + ' mm. ' + job.other]), list, end])
      ]),
      el('p', { class: 'left below' }, 'You can press the buttons on these drawings too. Pressing a dial turns it one step.'), cameras,
      el('p', { class: 'left' }, 'Here one step is a whole stop. The real camera moves in thirds, so you need three clicks for each step. Lists may be in a different order on the camera.')
    );
    ready();
    update();
  }

  /* ---------- lenses ---------- */
  const THIRDS = [100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000, 5000, 6400, 8000, 10000, 12800, 16000];
  function nearestStop(v) { return THIRDS.reduce(function (a, b) { return Math.abs(Math.log(b / v)) < Math.abs(Math.log(a / v)) ? b : a; }); }

  function quiz(box, items, n, right, done) { // items: { q, options: [{ text, good, why }] }
    if (n === items.length) { done(right); return; }
    const it = items[n], reply = el('p', { class: 'reply', role: 'status' });
    let first = true;
    const next = go(n === items.length - 1 ? 'See how I did' : 'Next', function () { quiz(box, items, n + 1, right, done); bring(box); });
    next.hidden = true;
    const list = el('div', { class: 'choices' }, it.options.map(function (o) {
      return el('button', { type: 'button', onclick: function (e) {
        list.querySelectorAll('button').forEach(function (b) { b.className = ''; });
        e.currentTarget.className = o.good ? 'good' : 'poor';
        reply.className = 'reply ' + (o.good ? 'good' : 'poor');
        reply.textContent = (o.good ? 'Yes. ' : 'Try another. ') + o.why;
        if (o.good) { if (first) right++; next.hidden = false; list.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); }
        first = false;
      } }, o.text);
    }));
    box.replaceChildren(el('p', { class: 'left' }, (n + 1) + ' of ' + items.length), el('p', { class: 'ask' }, it.q), list, reply, next);
  }

  function lenses() {
    let id = '50-400', mm = 50;
    const hall = { scene: ['assembly', 35, { m: 2 }], lux: 0 };
    const facts = el('p', { class: 'ask', role: 'status' }), slider = el('input', { type: 'range', 'aria-label': 'Zoom ring', step: 1 }), note = el('p', {});
    const pick = el('div', { class: 'keys', role: 'group', 'aria-label': 'Lens' }, Object.keys(LENSES).map(function (k) {
      return el('button', { type: 'button', onclick: function () { id = k; fit(); } }, LENSES[k].short);
    }));
    function fit() {
      const r = LENSES[id].range;
      slider.min = r[0]; slider.max = r[1];
      mm = Math.max(r[0], Math.min(r[1], mm));
      slider.value = mm;
      pick.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === LENSES[id].short)); });
      update();
    }
    function update() {
      const N = LENSES[id].open(mm), S = nearestStop(Math.max(125, mm)), iso = nearestStop(800 * Math.pow(N / 2.8, 2) * S / 125);
      redraw = function () {
        if (scene) scene.render({ a: 2 * Math.log2(N / 1.4), s: Math.log2(1000 / S), i: Math.log2(iso / 100), ev: 0, focal: mm, distance: 0, focus: 0, frame: null, light: null, windy: false, handheld: false,
          view: [0.5, 1 / 3, 1], venue: { id: 'assembly', w: 1, st: { m: 2 }, view: aim(mm) } });
      };
      redraw();
      facts.textContent = mm + ' mm   f/' + N + '   1/' + S + '   ISO ' + iso;
      slider.setAttribute('aria-valuetext', facts.textContent);
      note.textContent = N === 2.8 ? (mm < 100 ? 'f/2.8 all the way. ' : 'Still f/2.8 at this zoom. ') + (iso <= 1000 ? 'The ISO stays low, so the picture is clean.' : 'A longer zoom shows more hand shake, so the shutter is faster and the ISO goes up a little.')
        : 'The widest this lens opens here is about f/' + N + '. ' + (iso >= 4000 ? 'Indoors, that means a high ISO and a grainy face. On a sunny field you would still be at ISO 200 or less at this shutter speed.' : 'It already lets in less light than your other two lenses.');
    }
    // The photographer turns towards the speaker while zooming in.
    function aim(f) {
      const home = PhotoVenues.VENUES.assembly.aim, t = Math.min(1, Math.max(0, Math.log(f / 50) / Math.log(3)));
      return [home[0] + (FACE[0] - home[0]) * t, home[1] + (FACE[1] - home[1]) * t, 1];
    }
    const FACE = [0.6, 0.265];
    slider.addEventListener('input', function () { mm = +slider.value; update(); });

    const cards = el('div', { class: 'lenses' }, Object.keys(LENSES).map(function (k) {
      const L = LENSES[k];
      return el('section', {}, [el('h3', {}, L.name), el('div', { innerHTML: PhotoCamera.lens(k) }), el('p', { class: 'job-of' }, L.job), el('p', {}, L.use),
        el('ul', {}, L.know.map(function (t) { return html('li', t); })), el('p', { class: 'left' }, 'Weight ' + L.weight + '. Focuses from ' + L.closest + '.')]);
    }));
    const box = el('div', { class: 'told quiz' });
    function start() {
      quiz(box, shuffle(LENS_QUIZ).map(function (q) {
        return { q: q.q, options: Object.keys(LENSES).map(function (k) { return { text: LENSES[k].name, good: k === q.good, why: k === q.good ? q.why : q.no[k] }; }) };
      }), 0, 0, function (right) {
        saved.lens = Math.max(saved.lens, right); save();
        box.replaceChildren(el('p', { class: 'ask' }, right + ' of ' + LENS_QUIZ.length + ' at the first try'),
          el('p', {}, right === LENS_QUIZ.length ? 'You can pack the bag. Tell your teacher which lens you’d take to the next event, and why.' : 'Two questions settle most of them: how far away are the people, and how dark is it?'), go('Try again', start, true));
      });
    }
    start();
    $('lens').replaceChildren(
      el('h2', {}, 'Choose a lens'),
      el('p', { class: 'lead' }, 'Ask two questions. How far away are the people? How dark is it? Distance tells you how long the lens must be. Darkness tells you whether you need f/2.8.'),
      cards,
      el('p', { class: 'swap' }, 'The rings swap places. On the 35-100, the zoom ring is next to the camera. On the other two it is at the front. Practise on each lens until your hand knows.'),
      el('h2', {}, 'What zoom costs you in the hall'),
      el('p', {}, 'You are ten metres from the speaker. Zoom each lens and watch the aperture and the ISO.'),
      el('div', { class: 'bench' }, [el('div', { class: 'seen' }, [finder]), el('div', { class: 'task' }, [el('p', {}, 'Lens'), pick, el('label', { class: 'zoom' }, ['Zoom ring', slider]), facts, note])]),
      el('h2', {}, 'Which lens would you take?'), box
    );
    ready();
    fit();
  }

  /* ---------- choose a mode ---------- */
  function settingsOf(job) { return goalsOf(job).slice(1).map(function (g) { return g.text; }).join('. ') + '.'; }

  function modes() {
    let mode = 'M';
    const names = Object.keys(MODES), drawing = el('div', { class: 'dial-view', innerHTML: PhotoCamera.top() }), told = el('div', { class: 'told', role: 'status' });
    const keys = el('div', { class: 'keys', role: 'group', 'aria-label': 'Mode dial' }, names.map(function (m) {
      return el('button', { type: 'button', onclick: function () { pick(m); } }, m);
    }));
    function pick(m) {
      mode = m;
      const k = MODES[m], job = k.job && JOBS.find(function (j) { return j.id === k.job; });
      drawing.querySelector('.k-turn').style.transform = 'rotate(' + PhotoCamera.MODES.indexOf(m) * 45 + 'deg)';
      mark(drawing, ['mode'], 'tip');
      keys.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === m)); });
      told.replaceChildren(el('h3', {}, k.name), el('p', {}, k.line + '.'),
        el('div', { class: 'who' }, ['Shutter speed', 'Aperture', 'ISO'].map(function (n, i) { return el('span', { class: k.sets[i][0] === 'Y' ? 'you' : '' }, [el('small', {}, n), k.sets[i]]); })),
        html('p', job ? '<b>Save this:</b> Mode ' + job.t.mode + '. ' + settingsOf(job) : '<b>Use it:</b> ' + k.use),
        html('p', job ? '<b>Be careful:</b> Empty until somebody saves settings here, and an empty one works like P. Each camera has its own. Always take a test shot.' : '<b>Be careful:</b> ' + k.careful));
    }
    onPress(drawing, function (c) { if (c === 'mode') pick(PhotoCamera.MODES[(PhotoCamera.MODES.indexOf(mode) + 1) % 8]); });

    const box = el('div', { class: 'told quiz' });
    function start() {
      quiz(box, shuffle(MODE_QUIZ).map(function (f) {
        return { q: f.q, options: shuffle(f.a.map(function (a, n) { return { text: a[0], good: n === 0, why: a[1] }; })) };
      }), 0, 0, function (right) {
        saved.mode = Math.max(saved.mode, right); save();
        box.replaceChildren(el('p', { class: 'ask' }, right + ' of ' + MODE_QUIZ.length + ' at the first try'),
          el('p', {}, right === MODE_QUIZ.length ? 'You know who should decide: you or the camera. Now set the whole camera.' : 'Come back to one question: will the light change while I shoot?'),
          el('a', { class: 'big', href: '#set' }, 'Set the camera'), ' ', go('Try again', start, true));
      });
    }
    start();
    function order(title, text) { return el('li', {}, [el('b', {}, title + ' '), text]); }
    $('mode').replaceChildren(
      el('h2', {}, 'Choose a mode'),
      el('p', { class: 'lead' }, 'The mode dial answers one question: who decides, you or the camera? No mode is for professionals and no mode is cheating. Pick the one that suits the light and the action.'),
      el('div', { class: 'bench' }, [el('div', {}, [drawing, keys]), told]),
      el('h2', {}, 'Not sure? Ask in this order'),
      el('ol', { class: 'order' }, [
        order('Has the team saved a setup for this event?', 'Use U1, U2 or U3, then take a test shot.'),
        order('Will the light stay the same?', 'Use M. Most events in the hall are like this.'),
        order('Light changing, people moving fast?', 'Use S with Auto ISO. When you are used to that, use M with Auto ISO, so you can keep f/2.8 too.'),
        order('Light changing, people fairly still?', 'Use A with Auto ISO.'),
        order('No time to think?', 'Use P, get the picture, then go back to the top of this list.')
      ]),
      html('p', '<b>New to the camera?</b> Learn A first, on a trip or in class. Then S at sports day. Then M at assembly, where nothing changes and you have time.'),
      el('h2', {}, 'For each assignment'),
      el('div', { class: 'scroll', tabIndex: 0, role: 'region', 'aria-label': 'Modes for each assignment' }, el('table', { class: 'plain-table' }, [
        el('thead', {}, el('tr', {}, ['Assignment', 'Mode', 'Why', 'Also'].map(function (t) { return el('th', {}, t); }))),
        el('tbody', {}, JOBS.map(function (j) { return el('tr', {}, [el('td', {}, el('a', { href: '#set-' + j.id }, j.title)), el('td', { class: 'big-mode' }, j.t.mode), el('td', {}, j.why), el('td', {}, j.instead)]); }))
      ])),
      el('h2', {}, 'Save U1, U2 and U3'),
      el('p', {}, 'One person, a team leader or a teacher, should do this on every club camera, so U1 means the same thing on all of them. Write it on a label in the camera bag.'),
      el('ol', { class: 'order' }, [
        html('li', 'Set the camera completely for the event: mode, shutter, aperture, ISO, white balance, focus and burst.'),
        html('li', 'Take a test shot in the real place, in the real light.'),
        html('li', 'Press MENU and open the setup menu. Choose <b>Save user settings</b>, then <b>Save to U1</b>, then <b>Save settings</b>.'),
        html('li', 'Turn the dial to another mode, then to U1. Check that everything came back.')
      ]),
      el('p', {}, 'You can still change settings while you are on U1. The saved version stays as it was until somebody saves again.'),
      el('h2', {}, 'Which mode would you use?'), box
    );
    pick('M');
  }

  /* ---------- fix a problem ---------- */
  function fixes() {
    const box = el('div', { class: 'told quiz' });
    function start() {
      quiz(box, shuffle(FIXES).map(function (f) {
        return { q: f.q, options: shuffle(f.a.map(function (a, n) { return { text: a[0], good: n === 0, why: a[1] }; })) };
      }), 0, 0, function (right) {
        saved.fix = Math.max(saved.fix, right); save();
        box.replaceChildren(el('p', { class: 'ask' }, right + ' of ' + FIXES.length + ' fixed at the first try'),
          el('p', {}, 'On the day, stay calm and go in this order: lever on photo, mode on M, card, battery, focus switch, focus mode. Then take a test shot.'), go('Try again', start, true));
      });
    }
    start();
    $('fix').replaceChildren(el('h2', {}, 'Something’s wrong. What do you do first?'),
      el('p', { class: 'lead' }, 'Everyone’s camera misbehaves one day, usually in front of the principal. If you have met the problem before, it takes five seconds.'), box);
  }

  /* ---------- the real camera ---------- */
  function check() {
    let job = null, t0 = 0, timer = 0, show = false;
    const clock = el('p', { class: 'clock' }, '0:00'), card = el('div', { class: 'told' });
    function time(s) { return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); }
    function draw(used) {
      const best = job && saved.times[job.id], running = !!timer;
      card.replaceChildren.apply(card, !job ? [el('p', {}, 'Two people, one camera. The photographer gets an assignment and sets the real camera. The partner holds this screen, keeps the answers hidden, then checks every setting.'), go('Give me an assignment', deal)]
        : [el('p', { class: 'ask' }, job.title), el('p', {}, job.brief.split('. ')[0] + '. Choose the lens, set the camera and take a test shot.'), clock,
          running ? go('Done', stop) : go(used === undefined ? 'Start' : 'Another assignment', used === undefined ? begin : deal),
          go(show ? 'Hide the answers' : 'Partner: show the answers', function () { show = !show; draw(used); }, true),
          used === undefined ? '' : el('p', { role: 'status' }, time(used) + (best === used ? '. That’s your best for ' + job.title.toLowerCase() + ' so far.' : '. Your best is ' + time(best) + '.') + ' It only counts if every setting is right.'),
          show ? el('ul', { class: 'answers' }, [el('li', {}, 'Lens: ' + LENSES[job.lens].short)].concat(goalsOf(job).map(function (g) { return html('li', '<b>' + g.text + '.</b> ' + g.how); }))) : '']);
    }
    function deal() {
      const left = JOBS.filter(function (j) { return j !== job; });
      job = left[Math.floor(Math.random() * left.length)]; show = false; clock.textContent = '0:00'; draw();
    }
    function begin() {
      t0 = performance.now();
      timer = setInterval(function () { clock.textContent = time((performance.now() - t0) / 1000); }, 200);
      draw();
    }
    function stop() {
      const used = Math.max(1, Math.floor((performance.now() - t0) / 1000));
      clearInterval(timer); timer = 0;
      clock.textContent = time(used);
      if (!saved.times[job.id] || used < saved.times[job.id]) { saved.times[job.id] = used; save(); }
      draw(used);
    }
    draw();
    let n = 0;
    const groups = CHECKS.map(function (g) {
      return el('fieldset', {}, [el('legend', {}, g.title)].concat(g.items.map(function (t) {
        const k = n++;
        return el('label', { class: 'tickbox' }, [el('input', { type: 'checkbox', checked: saved.checks.includes(k), onchange: function (e) {
          saved.checks = saved.checks.filter(function (x) { return x !== k; }).concat(e.target.checked ? k : []); save();
        } }), el('span', {}, t)]);
      })));
    });
    $('check').replaceChildren(
      el('h2', {}, 'Now with the real camera'),
      el('p', { class: 'lead' }, 'The screen teaches you where things are. Only the real camera teaches your hands. Ten minutes with a partner, twice a week, is enough.'),
      el('h2', { class: 'minor' }, 'Against the clock'), card,
      el('h2', { class: 'minor' }, 'Show your partner'),
      el('p', {}, 'Tick a line when your partner has seen you do it.'),
      el('div', { class: 'planned' }, groups),
      el('h2', { class: 'minor' }, 'Save the team’s settings'),
      html('p', 'A team leader can store three setups on the mode dial, so everyone starts from the same place. <a href="#mode">See what to save and how</a>.'),
      go('Print the kit card', function () { window.print(); }), el('span', { class: 'left' }, 'One page for the camera bag.')
    );
  }

  /* ---------- the printed card ---------- */
  function sheet() {
    function table(head, rows) { return el('table', {}, [el('thead', {}, el('tr', {}, head.map(function (h) { return el('th', {}, h); }))), el('tbody', {}, rows.map(function (r) { return el('tr', {}, r.map(function (c) { return el('td', {}, String(c)); })); }))]); }
    $('sheet').replaceChildren(
      el('h2', {}, 'Kit card: Nikon Z5 II'),
      table(['I want to change', 'Hold', 'Turn'], [
        ['Shutter speed (M, S)', 'nothing', 'Back dial'], ['Aperture (M, A)', 'nothing', 'Front dial'], ['ISO number', 'ISO', 'Back dial'], ['Auto ISO on or off', 'ISO', 'Front dial'],
        ['White balance', 'Fn1', 'Back dial (front dial for the colour temperature)'], ['Focus mode: AF-S still, AF-C moving', 'Fn2', 'Back dial'], ['Focus area', 'Fn2', 'Front dial'], ['Single, burst, self-timer', 'Release mode, back left', 'Back dial']]),
      table(['Assignment', 'Lens', 'Mode', 'Shutter', 'Aperture', 'ISO', 'Focus', 'Also'], JOBS.map(function (j) {
        const t = j.t;
        return [j.title, j.lens, t.mode, t.s === undefined ? 'camera' : '1/' + SHUTTERS[t.s], 'f/' + APERTURES[t.a], t.auto ? 'Auto' : ISOS[t.iso], t.focus,
          [t.release ? 'burst' : '', t.k ? 'WB ' + t.k + ' K' : t.wb && t.wb !== 'Auto' ? 'WB ' + t.wb.toLowerCase() : '', j.tripod ? 'tripod' : '', t.area && !j.tripod ? 'one focus box on a face' : ''].filter(Boolean).join(', ')];
      })),
      el('p', {}, [el('b', {}, 'Mode dial: '), 'Same light: M. Light changing: S for action, A for people who are still. No time: P. U1 ______________  U2 ______________  U3 ______________']),
      el('p', {}, 'These are starting points. Take a test shot, zoom in on the eyes, then adjust the ISO. Dark face at the rostrum: raise the ISO for the face and let the screen turn white.'),
      table(['Lens', 'For', 'Remember'], Object.keys(LENSES).map(function (k) {
        return [LENSES[k].name, LENSES[k].job, { '35-100': 'Zoom ring is next to the camera', '70-180': 'Zoom ring at the front. Lock it at 70 to carry', '50-400': 'Zoom ring at the front. About f/6.3 from 150 mm up. Check the AF/MF switch' }[k]];
      })),
      el('p', {}, [el('b', {}, 'Before you leave the room: '), '☐ battery and spare   ☐ card formatted   ☐ glass clean   ☐ lever on photo   ☐ mode dial   ☐ white balance   ☐ single or burst   ☐ test shot'])
    );
  }

  /* ---------- tabs ---------- */
  const PAGES = { find: find, mode: modes, set: setup, lens: lenses, fix: fixes, check: check };
  const open = {};
  function route(first) {
    const m = location.hash.match(/^#(find|mode|set|lens|fix|check)(?:-([a-z]+))?$/), page = m ? m[1] : 'find', job = m && m[2];
    Object.keys(PAGES).forEach(function (p) { $(p).hidden = p !== page; });
    document.querySelectorAll('.tabs a').forEach(function (a) {
      if (a.hash === '#' + page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    // the two tabs with a photo share one canvas, so they are drawn each time they open
    if (page === 'set' || page === 'lens' || !open[page]) { redraw = null; PAGES[page](job); }
    open[page] = true;
    if (!first) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', function () { route(false); });
  sheet();
  route(true);
  window.PhotoKit = { expose: expose, dial: dial, goalsOf: goalsOf, FRESH: FRESH }; // for checking
})();
