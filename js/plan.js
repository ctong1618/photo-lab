/* Plan an event: a practice event, then a planner that prints a picture shot list. */
(function () {
  'use strict';

  const { SHOTS, SPOTS, EVENT } = PhotoShots;
  const $ = function (id) { return document.getElementById(id); };

  // Build an element. Text always goes in as text, never as HTML.
  function el(tag, props, children) {
    const e = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k === 'class') e.className = props[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), props[k]);
      else if (k in e && k !== 'list') e[k] = props[k];
      else e.setAttribute(k, props[k]);
    });
    [].concat(children === undefined ? [] : children).forEach(function (c) { if (c !== null) e.append(c); });
    return e;
  }

  /* ---------- pictures, drawn by the same simulated camera ---------- */
  let scene = null;
  try { scene = PhotoScene.create($('darkroom')); } catch (e) { console.error(e); }
  const prints = {};
  const queue = [];
  function develop(spec) {
    const st = Object.assign({ m: 0, g: 2, q: 0, l: 0, o: 1, b: 3, v: 2, e: 1, u: 1 }, spec[2]);
    const dance = spec[0] === 'performance' && st.act !== 'band';
    scene.render({
      a: spec[0] === 'group' || spec[0] === 'trip' ? 5 : 2, s: spec[3] || (spec[0] === 'sports' ? 0 : dance ? 1 : 3), i: 2,
      ev: spec[0] === 'prize' ? -1 : 0, focal: spec[1], distance: 0, focus: 0, frame: null, light: null, windy: false, handheld: false,
      view: [0.5, 1 / 3, 1], venue: { id: spec[0], w: spec[0] === 'assembly' ? 1 : 2, st: st }
    });
    return $('darkroom').toDataURL('image/jpeg', 0.85);
  }
  function work() {
    // Draw one new picture at a time, on a timer so it also works in a hidden tab; repeats of finished ones cost nothing.
    for (let drawn = false; queue.length; queue.shift()) {
      const key = JSON.stringify(queue[0][1]);
      if (!prints[key]) {
        if (drawn) { setTimeout(work, 0); return; }
        prints[key] = develop(queue[0][1]);
        drawn = true;
      }
      queue[0][0].src = prints[key];
    }
  }
  function picture(spec, alt) {
    if (!spec || !scene) return el('div', { class: 'blank' }, spec ? 'No picture: WebGL 2 is off' : 'Sketch here');
    const img = el('img', { alt: alt || '', width: 600, height: 400 });
    const ready = prints[JSON.stringify(spec)];
    if (ready) img.src = ready;
    else { queue.push([img, spec]); if (queue.length === 1) setTimeout(work, 0); }
    return img;
  }
  function shot(id) { return SHOTS.find(function (s) { return s.id === id; }); }

  function read(key, other) {
    try { return JSON.parse(localStorage.getItem(key)) || other; } catch (e) { return other; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }

  /* ---------- practise ---------- */
  let answers = EVENT.items.map(function () { return {}; }), peeks = 0;

  function show(children) {
    const box = $('practise');
    box.replaceChildren.apply(box, children);
    window.scrollTo(0, 0);
  }
  function sheetOf(cards) { return el('div', { class: 'contact' }, cards); }
  function card(spec, title, note, good) {
    return el('figure', { class: good === undefined ? '' : good ? 'good' : 'poor' }, [picture(spec, title), el('figcaption', {}, [el('b', {}, title), note])]);
  }
  function go(text, next, plain) { return el('button', { type: 'button', class: plain ? 'big plain' : 'big', onclick: next }, text); }

  function practiceStart() {
    show([
      el('h2', {}, 'You walked in without a plan'),
      el('p', { class: 'lead' }, 'You had the programme but didn’t read it. You followed your friends and pressed the button when something looked nice. This is what you brought back.'),
      sheetOf(EVENT.items.map(function (i, n) { return card(n === 4 ? i.late : n === 3 ? i.late : i.lost, i.time + ' ' + i.title, i.noPlan, false); })),
      el('p', { class: 'score' }, 'Six moments. No photo the school can use. None of them will happen again.'),
      el('p', {}, 'Nothing was wrong with the camera. You found out what was happening after it had happened. Go back and do it properly.'),
      go('Read the programme', practiceRead)
    ]);
  }

  function programme() {
    return el('div', {}, [
      el('p', { class: 'notes' }, [el('b', {}, 'Notes: '), EVENT.notes]),
      el('ol', { class: 'programme' }, EVENT.items.map(function (i) {
        return el('li', {}, [el('span', { class: 'time' }, i.time), el('div', {}, [el('b', {}, i.title), ' (' + i.who + ')', el('p', {}, i.script)])]);
      }))
    ]);
  }

  function practiceRead() {
    show([
      el('h2', {}, EVENT.name),
      el('p', { class: 'lead' }, 'Read one item. Close your eyes and see it: who is there, where they look, what their hands do. Decide where you would stand. Then read the next one.'),
      programme(),
      el('p', {}, 'The script closes when you continue, and you’ll plan from memory.'),
      go('I can see all six. Close the script', function () { practicePlan(); })
    ]);
  }

  function choice(name, options, current, pick) {
    return el('div', { class: 'options' }, options.map(function (o) {
      return el('label', {}, [el('input', { type: 'radio', name: name, checked: current === o[0], onchange: function () { pick(o[0]); } }), el('span', {}, o[1])]);
    }));
  }

  function practicePlan(fix) {
    const script = el('div', { class: 'script', hidden: true }, programme());
    const button = go('Check the script', function () {
      script.hidden = !script.hidden;
      if (!script.hidden) peeks++;
      button.textContent = script.hidden ? 'Check the script' : 'Close the script';
      button.setAttribute('aria-expanded', String(!script.hidden));
    }, true);
    const start = go('Start the event', practiceRun);
    const left = el('p', { class: 'left', role: 'status' });
    function count() {
      const todo = answers.filter(function (a) { return !a.spot || a.cue === undefined; }).length;
      start.disabled = todo > 0;
      left.textContent = todo ? todo + (todo === 1 ? ' item' : ' items') + ' still to plan' : 'Every item has a plan.';
    }
    const items = EVENT.items.map(function (i, n) {
      const a = answers[n];
      return el('fieldset', { class: fix && !won(n) ? 'fix' : '' }, [
        el('legend', {}, i.time + ' ' + i.title + (fix ? won(n) ? ' (worked)' : ' (missed)' : '')),
        el('p', {}, 'Where do you stand?'),
        choice('spot' + n, Object.keys(SPOTS).map(function (s) { return [s, SPOTS[s]]; }), a.spot, function (v) { a.spot = v; count(); }),
        el('p', {}, 'When do you press?'),
        choice('cue' + n, i.cues.map(function (c, k) { return [k, c.text]; }), a.cue, function (v) { a.cue = v; count(); })
      ]);
    });
    count();
    show([
      el('h2', {}, fix ? 'Fix your plan' : 'Plan it from memory'),
      el('p', { class: 'lead' }, 'If you’re not sure, check the script. Good photographers check all the time. Guessing is what loses the photo.'),
      button, script, el('div', { class: 'planned' }, items), left, start
    ]);
  }

  function won(n) {
    const i = EVENT.items[n], a = answers[n];
    return a.spot === i.spot && !!(i.cues[a.cue] || {}).good;
  }

  function practiceRun() {
    const got = EVENT.items.filter(function (i, n) { return won(n); }).length, all = got === EVENT.items.length;
    const cards = EVENT.items.map(function (i, n) {
      const a = answers[n], there = a.spot === i.spot;
      const note = won(n) ? 'Got it. ' + SPOTS[i.spot] + ', ready before it happened.'
        : !there ? 'Wrong place (' + SPOTS[a.spot].toLowerCase() + '). ' + i.why.spot : 'Right place, wrong moment. ' + i.why.cue;
      return card(won(n) ? i.good : there ? i.late : i.lost, i.time + ' ' + i.title, note, won(n));
    });
    if (all) {
      const done = read('photo-lab-finished', []);
      if (!done.includes('plan')) write('photo-lab-finished', done.concat('plan'));
    }
    show([
      el('h2', {}, all ? 'Six out of six' : 'You got ' + got + ' of 6'),
      el('p', { class: 'lead' }, all
        ? 'Same event, same camera. The difference is that you knew what was coming' + (peeks ? ', and you checked the script ' + (peeks === 1 ? 'once' : peeks + ' times') + ' to be sure.' : '.')
        : 'On the day there is no second try. In practice there is. See what went wrong, check the script and fix your plan.'),
      sheetOf(cards),
      all ? go('Now plan my real event', function () { location.hash = '#plan'; }) : go('Fix my plan', function () { practicePlan(true); }),
      all ? go('Practise again', function () { answers = EVENT.items.map(function () { return {}; }); peeks = 0; practiceStart(); }, true) : null
    ].filter(Boolean));
  }

  /* ---------- my event ---------- */
  const BLANK = { name: '', date: '', who: '', items: [] };
  let plan = Object.assign({}, BLANK, read('photo-lab-plan', {}));
  if (!Array.isArray(plan.items)) plan.items = [];

  // "8.30 am - 9.00 am  Welcome speech" becomes a time and a title.
  function parse(text) {
    return text.split(/\r?\n/).map(function (line) {
      line = line.replace(/[\t|]+/g, ' ').replace(/^\s*(?:[-•*]|\d{1,2}[.)]\s)\s*/, '').trim();
      // 12 noon, 8.30 am, 0830hrs, 0830; but not "100 m race" or "2026 awards"
      const clock = '(?:12\\s*noon\\b|(?!202\\d\\s+[a-z])(?:[01]?\\d|2[0-3])(?:[:.][0-5]\\d\\s*(?:[ap]\\.?m\\.?)?|[0-5]\\d\\s*(?:h(?:rs?)?\\b|[ap]\\.?m\\.?)|\\s*[ap]\\.?m\\b\\.?|[0-5]\\d(?=\\s*(?:[-–—]|to\\b|\\s))(?!\\s*k?m\\b)))';
      const m = line.match(new RegExp('^(' + clock + ')(?:\\s*(?:[-–—]|to)\\s*' + clock + ')?[\\s:–—-]*(.*)$', 'i'));
      return m ? { time: m[1].trim(), title: m[2].trim() } : { time: '', title: line };
    }).filter(function (i) { return i.title; });
  }
  function fresh(i) { return { time: i.time, title: i.title, cue: '', spot: '', shots: [], must: false, skip: false, seen: false }; }
  function missing(i) {
    if (i.skip) return [];
    return [i.cue.trim() ? null : 'what will happen', i.shots.length ? null : 'a picture', i.spot.trim() ? null : 'where to stand'].filter(Boolean);
  }
  function shooting() { return plan.items.filter(function (i) { return !i.skip; }); }

  const saved = el('p', { class: 'left', role: 'status' });
  let redraw; // the sheet is kept ready, so printing from the browser's menu works too
  function save() {
    saved.textContent = write('photo-lab-plan', plan) ? '' : 'This browser isn’t saving your plan. Print it before you close the page.';
    status();
    clearTimeout(redraw);
    redraw = setTimeout(drawSheet, 300);
  }
  const bar = el('div', { class: 'status' });
  function status() {
    const list = shooting(), ready = list.filter(function (i) { return !missing(i).length; }).length;
    const musts = list.filter(function (i) { return i.must; }).length, full = list.length && ready === list.length && musts;
    bar.replaceChildren(
      el('b', { role: 'status' }, !list.length ? 'No items yet' : full ? 'Ready to show your teacher' : ready + ' of ' + list.length + ' items planned' + (ready === list.length && !musts ? '. Star at least one must-have' : '')),
      el('button', { type: 'button', disabled: !ready, onclick: testMe }, 'Test me'),
      el('button', { type: 'button', class: 'primary', disabled: !list.length, onclick: print }, full ? 'Print shot list' : 'Print draft')
    );
    bar.classList.toggle('full', !!full);
  }

  function field(label, value, change, props) {
    return el('label', { class: 'field' }, [label, el('input', Object.assign({ type: 'text', value: value, oninput: function (e) { change(e.target.value); save(); } }, props))]);
  }

  function itemCard(i, n) {
    const box = el('section', { class: 'item' });
    const need = el('p', { class: 'need' });
    const pictures = el('div', { class: 'pictures' });
    function refresh() {
      const m = missing(i);
      need.textContent = i.skip ? 'No photos here. Use this time to change your battery and move to the next place.' : m.length ? 'Still needed: ' + m.join(', ') + '.' : 'Planned.';
      need.classList.toggle('ok', !m.length);
      box.classList.toggle('skipped', i.skip);
    }
    function drawPictures() {
      pictures.replaceChildren.apply(pictures, i.shots.map(function (id) { return el('figure', {}, [picture(shot(id).scene, shot(id).name), el('figcaption', {}, shot(id).name)]); })
        .concat(el('button', { type: 'button', class: 'add', onclick: function () { pickShots(i, function () { drawPictures(); refresh(); save(); }); } }, i.shots.length ? 'Change pictures' : 'Choose pictures')));
    }
    function tick(label, key) {
      return el('label', { class: 'tickbox' }, [el('input', { type: 'checkbox', checked: i[key], onchange: function (e) { i[key] = e.target.checked; refresh(); save(); } }), label]);
    }
    function change(key) { return function (v) { i[key] = v; refresh(); }; }
    drawPictures();
    refresh();
    box.append(
      el('div', { class: 'item-head' }, [
        field('Time', i.time, change('time'), { class: 'short' }),
        field('Item', i.title, change('title')),
        el('button', { type: 'button', class: 'remove', 'aria-label': 'Remove ' + i.title, onclick: function () {
          if (missing(i).length < 3 && !confirm('Remove “' + i.title + '” and its plan?')) return;
          plan.items.splice(n, 1); save(); drawPlan();
        } }, 'Remove')
      ]),
      el('div', { class: 'ticks' }, [tick('Must-have', 'must'), tick('Seen at rehearsal', 'seen'), tick('No photo needed', 'skip')]),
      el('div', { class: 'details' }, [
        pictures,
        el('div', {}, [
          field('What will I see? Read the script for the exact moment', i.cue, change('cue'), { placeholder: 'e.g. Guest and winner face the front with the trophy' }),
          field('Where will I stand?', i.spot, change('spot'), { placeholder: 'e.g. Centre aisle, kneeling', 'list': 'places' })
        ])
      ]),
      need
    );
    box.querySelectorAll('input[list]').forEach(function (x) { x.setAttribute('list', 'places'); });
    return box;
  }

  function drawPlan() {
    const paste = el('textarea', { rows: 6, placeholder: '8.30 am  Arrival of guest\n8.40 am  Welcome speech by Principal\n8.50 am  Lion dance\n9.00 am  Prize presentation' });
    const add = function () {
      const found = parse(paste.value);
      if (!found.length) { paste.focus(); return; }
      plan.items = plan.items.concat(found.map(fresh));
      save();
      drawPlan();
    };
    const places = Object.keys(SPOTS).map(function (s) { return SPOTS[s]; }).concat(['Side of stage', 'Backstage', 'Balcony', 'Finish line', 'Main entrance']);
    const parts = [
      el('h2', {}, 'Plan my event'),
      el('p', { class: 'lead' }, 'Paste the programme. Then, with the script beside you, give every item a moment, a picture and a place to stand. No blanks.'),
      el('div', { class: 'about' }, [
        field('Event', plan.name, function (v) { plan.name = v; }),
        field('Date', plan.date, function (v) { plan.date = v; }),
        field('Photographer', plan.who, function (v) { plan.who = v; })
      ]),
      el('label', { class: 'field' }, [plan.items.length ? 'Add more items, one on each line' : 'Programme, one item on each line', paste]),
      el('div', { class: 'row' }, [
        go(plan.items.length ? 'Add these items' : 'Make my list', add, plan.items.length > 0),
        plan.items.length ? go('Start a new plan', function () {
          if (!confirm('Delete this whole plan and start again?')) return;
          plan = Object.assign({}, BLANK, { items: [] }); save(); drawPlan();
        }, true) : null
      ]),
      el('datalist', { id: 'places' }, places.map(function (p) { return el('option', { value: p }); })),
      saved
    ].concat(plan.items.map(itemCard), plan.items.length ? [bar] : []);
    status();
    const box = $('plan');
    box.replaceChildren.apply(box, parts);
  }

  function pickShots(i, done) {
    const box = $('pick');
    box.replaceChildren(
      el('h2', {}, i.title),
      el('p', {}, 'Which pictures must you bring back? Choose one to three.'),
      el('div', { class: 'library' }, SHOTS.map(function (s) {
        const b = el('button', { type: 'button', 'aria-pressed': String(i.shots.includes(s.id)), onclick: function () {
          if (i.shots.includes(s.id)) i.shots = i.shots.filter(function (x) { return x !== s.id; });
          else if (i.shots.length < 3) i.shots.push(s.id);
          b.setAttribute('aria-pressed', String(i.shots.includes(s.id)));
          done();
        } }, [picture(s.scene, ''), el('span', {}, s.name)]);
        return b;
      })),
      el('div', { class: 'card-buttons' }, el('button', { type: 'button', class: 'primary', onclick: function () { box.close(); } }, 'Done'))
    );
    box.showModal();
  }

  /* ---------- test me: say it before you see it ---------- */
  function testMe() {
    const list = shooting().filter(function (i) { return !missing(i).length; }), box = $('test'), forgot = [];
    function ask(n) {
      if (n === list.length) {
        box.replaceChildren(
          el('h2', {}, forgot.length ? forgot.length + ' to learn again' : 'You know the whole event'),
          el('p', {}, forgot.length ? 'Read these in the script, close your eyes and picture them: ' + forgot.join('; ') + '.' : 'Now tell your teacher the first shot, the must-have shot, and where you go in between.'),
          el('div', { class: 'card-buttons' }, [
            forgot.length ? el('button', { type: 'button', onclick: function () { forgot.length = 0; ask(0); } }, 'Test me again') : null,
            el('button', { type: 'button', class: 'primary', onclick: function () { box.close(); } }, 'Close')
          ])
        );
        return;
      }
      const i = list[n];
      const answer = el('div', { hidden: true }, [
        el('div', { class: 'pictures' }, i.shots.map(function (id) { return picture(shot(id).scene, shot(id).name); })),
        el('p', {}, [el('b', {}, 'See: '), i.cue]), el('p', {}, [el('b', {}, 'Stand: '), i.spot])
      ]);
      const next = function (knew) { return function () { if (!knew) forgot.push(i.title); ask(n + 1); }; };
      const buttons = el('div', { class: 'card-buttons' }, el('button', { type: 'button', class: 'primary', onclick: function () {
        answer.hidden = false;
        buttons.replaceChildren(el('button', { type: 'button', onclick: next(false) }, 'Not yet'), el('button', { type: 'button', class: 'primary', onclick: next(true) }, 'I knew it'));
      } }, 'Show my plan'));
      box.replaceChildren(
        el('p', { class: 'left' }, (n + 1) + ' of ' + list.length),
        el('h2', {}, (i.time + ' ' + i.title).trim()),
        el('p', {}, 'Say it aloud: what will you see, where do you stand, and what picture do you take?'),
        answer, buttons
      );
    }
    ask(0);
    box.showModal();
  }

  /* ---------- the printed sheet ---------- */
  function drawSheet() {
    const list = shooting(), open = list.filter(function (i) { return missing(i).length; }).length;
    const ready = list.length && !open && list.some(function (i) { return i.must; });
    const rows = plan.items.map(function (i, n) {
      const after = plan.items.slice(n + 1).find(function (x) { return !x.skip && x.spot; });
      const move = after && after.spot.trim().toLowerCase() !== i.spot.trim().toLowerCase() ? after.spot : '';
      if (i.skip) return el('tr', { class: 'rest' }, [el('td', {}, i.time), el('td', { colSpan: 3 }, i.title + ': no photo. Change battery.' + (after ? ' Go to: ' + after.spot : ''))]);
      return el('tr', {}, [
        el('td', {}, [el('b', {}, i.time), el('div', {}, i.title), i.must ? el('div', { class: 'star' }, '★ Must-have') : null]),
        el('td', { class: 'pictures' }, i.shots.length ? i.shots.map(function (id) {
          return el('figure', {}, [picture(shot(id).scene, shot(id).name), el('figcaption', {}, [el('b', {}, shot(id).name), el('br'), shot(id).settings])]);
        }) : 'NOT PLANNED'),
        el('td', {}, [
          el('p', {}, [el('b', {}, 'See: '), i.cue || 'NOT PLANNED']), el('p', {}, [el('b', {}, 'Stand: '), i.spot || 'NOT PLANNED']),
          move ? el('p', {}, [el('b', {}, 'Then go to: '), move]) : null
        ]),
        el('td', { class: 'boxes' }, [el('p', {}, (i.seen ? '☑' : '☐') + ' Rehearsed'), el('p', {}, '☐ Test shot'), el('p', {}, '☐ Got it')])
      ]);
    });
    $('sheet').replaceChildren(
      el('h2', {}, plan.name || 'Shot list'),
      el('p', {}, [plan.date, plan.who ? 'Photographer: ' + plan.who : 'Photographer: ______________'].filter(Boolean).join('    ')),
      ready ? '' : el('p', { class: 'draft' }, 'DRAFT: ' + (open ? open + ' not planned yet' : 'no must-have shot chosen')),
      el('table', {}, [el('thead', {}, el('tr', {}, ['Item', 'Picture', 'What and where', 'Tick'].map(function (t) { return el('th', {}, t); }))), el('tbody', {}, rows)]),
      el('p', { class: 'sign' }, 'Before collecting a camera, tell your teacher without looking: your first shot, your must-have shot, and where you go in between.   Checked by: ______________')
    );
  }
  async function print() {
    clearTimeout(redraw);
    drawSheet();
    while (queue.length) await new Promise(function (r) { setTimeout(r, 20); });
    await Promise.all(Array.from($('sheet').querySelectorAll('img')).map(function (i) { return i.decode().catch(function () {}); }));
    window.print();
  }

  /* ---------- tabs ---------- */
  function open() {
    const mine = location.hash === '#plan';
    $('practise').hidden = mine;
    $('plan').hidden = !mine;
    document.querySelectorAll('.tabs a').forEach(function (a) {
      if ((a.hash === '#plan') === mine) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', open);
  practiceStart();
  drawPlan();
  drawSheet();
  open();
  window.PhotoPlan = { parse: parse };
})();
