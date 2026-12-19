/* Start here: six stages for a new member, and the reflex game.
 * To add a scene to the game, add it to SCENES. Its right answers must give the exposure in `level`. */
(function () {
  'use strict';

  const { JOBS } = PhotoGear;
  const { el, read, write } = PhotoPage;
  const $ = function (id) { return document.getElementById(id); };
  const saved = Object.assign({ at: 'play', done: [], rounds: 0, last: null }, read('photo-lab-start', {}));
  function save() { write('photo-lab-start', saved); }
  function go(text, next, plain) { return el('button', { type: 'button', class: plain ? 'big plain' : 'big', onclick: next }, text); }
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* ---------- one simulated camera, moved to whichever stage needs it ---------- */
  const canvas = el('canvas', { class: 'finder', role: 'img' });
  let scene = null, redraw = null;
  function camera() {
    if (scene === null) {
      try { scene = PhotoScene.create(canvas) || false; } catch (e) { console.error(e); scene = false; }
      if (scene) new ResizeObserver(function () { if (redraw && canvas.isConnected) redraw(); }).observe(canvas);
    }
    return scene ? canvas : el('p', { class: 'left' }, 'No picture: WebGL 2 is switched off in this browser.');
  }
  // shot: { scene: [venue, mm, state], a, s, i, ev }
  function draw(shot) {
    redraw = function () {
      if (!scene) return;
      scene.render({
        a: shot.a, s: shot.s, i: shot.i, ev: shot.ev, focal: shot.scene[1], distance: 0, focus: 0, frame: null, light: null, windy: false, handheld: !!shot.handheld,
        view: [0.5, 1 / 3, 1], venue: { id: shot.scene[0], w: shot.scene[0] === 'assembly' ? 1 : 2, st: Object.assign({ m: 0, g: 2, q: 0, l: 0, o: 1, b: 3, v: 2, e: 1, u: 1, t: 1, j: 1 }, shot.scene[2]) }
      });
    };
    if (canvas.isConnected) redraw();
  }

  /* ---------- 1. play ---------- */
  const IDEAS = ['Something red', 'A shadow you like', 'Hands doing something', 'Your best friend laughing', 'The oldest thing in the room', 'Something very close', 'Light coming through a window', 'Somebody who is concentrating', 'A shape that repeats', 'The view from the floor', 'Something nobody else has noticed', 'A quiet corner'];
  function play() {
    let pile = shuffle(IDEAS);
    const idea = el('p', { class: 'idea', role: 'status' }, pile.pop());
    return [
      el('p', { class: 'lead' }, 'Take ten pictures of things you like. That’s all.'),
      el('p', {}, 'Ask a leader to set the camera for you: mode P, Auto ISO on. Forget the settings today. Ask people before you photograph them.'),
      el('div', { class: 'card' }, [el('p', { class: 'left' }, 'Need an idea?'), idea, go('Another idea', function () { if (!pile.length) pile = shuffle(IDEAS); idea.textContent = pile.pop(); }, true)]),
      el('p', {}, 'Then choose your favourite and tell somebody why you like it. “I just do” is a good answer.')
    ];
  }

  /* ---------- 2. notice ---------- */
  const TOYS = [
    { name: 'Freeze', ask: 'Slide it. When do you feel the speed, and when does time stop?', ends: ['Slow', 'Fast'],
      marks: [5, 4, 3, 2, 1, 0], shot: function (v) { return { scene: ['sports', 85, { m: 1 }], a: 2, s: v, i: 1, ev: 0 }; },
      say: ['All speed. You can’t tell who it is.', 'A rush of colour.', 'Fast, and starting to be somebody.', 'You can see the effort.', 'Nearly still.', 'Time has stopped. Nobody at the track saw this.'],
      called: function (v) { return 'shutter speed. This is 1/' + [1000, 500, 250, 125, 60, 30][v]; }, real: 'On the real camera, choose mode S, turn the back dial and photograph a friend jumping.' },
    { name: 'Quiet', ask: 'Slide it. When does the crowd stop shouting?', ends: ['Everything', 'Just one person'],
      marks: [7, 6, 5, 4, 3, 2], shot: function (v) { return { scene: ['sports', 135, { m: 2 }], a: v, s: 0, i: 1, ev: 0 }; },
      say: ['So much to look at.', 'The crowd is still loud.', 'It’s beginning to settle.', 'Your eye knows where to go.', 'The crowd is only colour now.', 'Quiet. Just the runner.'],
      called: function (v) { return 'aperture. This is f/' + { 2: '2.8', 3: '4', 4: '5.6', 5: '8', 6: '11', 7: '16' }[v]; }, real: 'On the real camera, choose mode A, turn the front dial and photograph a friend with something far behind them.' },
    { name: 'Light', ask: 'The same friends, standing in four places. Where do you like them best?', ends: ['Sun behind', 'Open shade'],
      marks: [0, 1, 2, 3], shot: function (v) { return { scene: ['trip', 35, { m: 2, b: v, v: 2 }], a: 5, s: 2, i: 1, ev: 0 }; },
      say: ['A lovely sky, but where are their faces?', 'Bright, and everyone is squinting.', 'Patches of sun across their faces.', 'Soft and easy. You can see how they feel.'],
      called: function (v) { return 'light. Here they have ' + ['the sun behind them', 'the sun in their eyes', 'patchy shade', 'open shade'][v]; }, real: 'No camera needed. Walk round a friend and watch the light move across their face.' }
  ];
  function notice() {
    const tabs = el('div', { class: 'keys', role: 'group', 'aria-label': 'Three things to notice' });
    const ask = el('p', { class: 'ask' }), say = el('p', { class: 'feeling', role: 'status' }), called = el('p', { class: 'left' }), real = el('p', {});
    const slider = el('input', { type: 'range', min: 0, step: 1 }), ends = el('div', { class: 'ends', 'aria-hidden': 'true' });
    let toy = TOYS[0];
    function show() {
      const n = +slider.value, v = toy.marks[n];
      draw(toy.shot(v));
      say.textContent = toy.say[n];
      slider.setAttribute('aria-valuetext', toy.say[n]);
      canvas.setAttribute('aria-label', toy.name + ': ' + toy.say[n]);
      called.textContent = 'Photographers call this ' + toy.called(v) + '.';
    }
    function pick(t) {
      toy = t;
      tabs.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === t.name)); });
      slider.max = t.marks.length - 1; slider.value = 0;
      slider.setAttribute('aria-label', t.ask);
      ask.textContent = t.ask; real.textContent = t.real;
      ends.replaceChildren(el('span', {}, t.ends[0]), el('span', {}, t.ends[1]));
      show();
    }
    TOYS.forEach(function (t) { tabs.append(el('button', { type: 'button', onclick: function () { pick(t); } }, t.name)); });
    slider.addEventListener('input', show);
    const parts = [
      el('p', { class: 'lead' }, 'Change one thing at a time, and notice how the picture feels.'),
      tabs,
      el('div', { class: 'duo' }, [el('div', {}, [camera(), slider, ends]), el('div', {}, [ask, say, called, real,
        el('p', {}, 'There isn’t one right answer. Stop where you like it best, and say why.')])])
    ];
    pick(toy);
    return parts;
  }

  /* ---------- 3. reflex ---------- */
  const SPEEDS = [['Running', '1/1000', 0], ['Dancing', '1/500', 1], ['Shaking hands', '1/250', 2], ['Keeping still', '1/125', 3]];
  const DEPTHS = [['One or two', 'f/2.8', 2], ['A group', 'f/5.6', 4]];
  const LIGHTS = [['Daylight', 'ISO 100', 0], ['Bright stage', 'ISO 800', 3], ['Dim hall', 'ISO 3200', 5]];
  const SCENES = [
    { id: 'sports', call: 'Sports day! They’re at the line!', scene: ['sports', 110, { m: 2 }], lux: 6, s: 0, a: 2, i: 0, feel: 'You can almost hear the crowd.' },
    { id: 'prizes', call: 'Prize giving! Here’s the next winner!', scene: ['prize', 85, { m: 2 }], lux: 0, level: -1, s: 2, a: 2, i: 3, feel: 'Their family will keep this one.' },
    { id: 'groups', call: 'Group photo! Three rows, in the dim hall!', scene: ['group', 35, { m: 3 }], lux: 0, s: 3, a: 4, i: 5, feel: 'Everyone is there, and everyone belongs.' },
    { id: 'assembly', call: 'Assembly! The speaker is looking up!', scene: ['assembly', 135, { m: 2 }], lux: 0, s: 3, a: 2, i: 3, feel: 'This is somebody worth listening to.' },
    { id: 'performances', call: 'The dance! The hall is dim, and they’re about to leap!', scene: ['performance', 50, { m: 2 }], lux: 0, s: 1, a: 2, i: 5, feel: 'You held the music still.' },
    { id: 'trips', call: 'Class trip! Everyone’s together!', scene: ['trip', 35, { m: 2, b: 3, v: 2 }], lux: 5, s: 3, a: 4, i: 0, feel: 'Years from now, they’ll remember who was there.' }
  ];
  function exposure(sc, pick) { return -pick.a + pick.s + pick.i - 4 + sc.lux; }
  // One thing to change, the one you would notice first. Empty when the photo is right.
  function advice(sc, pick) {
    if (pick.i < sc.i) return 'It’s darker here than you thought. Give the camera more help.';
    if (pick.i > sc.i) return 'There’s already plenty of light here. Use less help.';
    if (pick.s > sc.s) return 'They’re quicker than that. Go faster.';
    if (pick.s < sc.s) return 'Nobody is moving that fast, so you lost light. Slow down a little.';
    if (pick.a < sc.a) return 'Some faces are nearer and some are further away. Think of the whole group.';
    if (pick.a > sc.a) return 'You only need one or two people. Let the background go, and let more light in.';
    return '';
  }

  function game(box) {
    const round = saved.rounds ? shuffle(SCENES).slice(0, 3) : SCENES.slice(0, 3);
    let n = 0, firsts = 0;
    function scenePage() {
      const sc = round[n], pick = {};
      let presses = 0;
      const call = el('p', { class: 'call', tabIndex: -1 }, sc.call), word = el('p', { class: 'feeling', role: 'status' }, 'What do you feel? Set it, then press.');
      const press = el('button', { type: 'button', class: 'release', disabled: true, onclick: shoot }, 'Take it');
      const frame = el('div', { class: 'frame' }, [camera()]), after = el('div', { class: 'after' });
      function row(name, key, list) {
        return el('div', { class: 'choice', role: 'group', 'aria-label': name }, [el('p', {}, name), el('div', { class: list.length === 4 ? 'keys four' : 'keys' }, list.map(function (c) {
          return el('button', { type: 'button', 'aria-pressed': 'false', onclick: function (e) {
            const mine = e.currentTarget;
            pick[key] = c[2];
            mine.parentNode.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === mine)); });
            press.disabled = !('s' in pick && 'a' in pick && 'i' in pick);
          } }, [c[0], el('small', {}, c[1])]);
        }))]);
      }
      const rows = [row('How fast?', 's', SPEEDS), row('Who?', 'a', DEPTHS), row('How dark?', 'i', LIGHTS)];
      function shoot() {
        presses++;
        const tip = advice(sc, pick);
        frame.classList.remove('click'); void frame.offsetWidth; frame.classList.add('click');
        draw({ scene: sc.scene, s: pick.s, a: pick.a, i: pick.i, ev: exposure(sc, pick), handheld: true });
        canvas.setAttribute('aria-label', 'Your photo. ' + (tip || sc.feel));
        word.textContent = tip ? 'Nearly. ' + tip : sc.feel;
        word.classList.toggle('yes', !tip);
        if (frame.getBoundingClientRect().top < 0) frame.scrollIntoView(); // on a phone the photo is above the buttons
        if (tip) { press.textContent = 'Take it again'; return; }
        if (presses === 1) firsts++;
        rows.forEach(function (r) { r.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); });
        press.hidden = true;
        const next = go(n === 2 ? 'Finish' : 'Next scene', function () { n++; if (n < 3) scenePage(); else end(); });
        after.replaceChildren(next);
        next.focus({ preventScroll: true });
      }
      box.replaceChildren(el('div', { class: 'duo' }, [
        el('div', {}, [frame, word, after]),
        el('div', {}, [el('p', { class: 'left' }, 'Scene ' + (n + 1) + ' of 3'), call].concat(rows, press))
      ]));
      draw({ scene: sc.scene, s: 0, a: 5, i: 0, ev: sc.level || 0 }); // what your eyes see, before you take the photo
      canvas.setAttribute('aria-label', 'What you see. ' + sc.call);
      if (n) {
        call.focus({ preventScroll: true });
        if (box.getBoundingClientRect().top < 0) box.scrollIntoView();
      }
    }
    function end() {
      const before = saved.last;
      saved.last = firsts; saved.rounds++; save();
      const title = el('h3', { tabIndex: -1 }, firsts === 3 ? 'Your hands knew.' : 'Three photos taken.');
      box.replaceChildren(el('div', { class: 'card' }, [title,
        el('p', {}, firsts + ' of 3 came out right at the first press.' + (before === null ? '' : ' Last time it was ' + before + '.')),
        el('p', {}, 'Which of the three would you keep? Why that one?'),
        go('Three more scenes', function () { game(box); }), go('Now the real camera', function () { drill(box); }, true)]));
      title.focus({ preventScroll: true });
    }
    scenePage();
  }

  // For two people and one real camera: one calls, the other sets it.
  function drill(box) {
    let pile = [];
    const call = el('p', { class: 'call big-call', role: 'status' }), list = el('ul', { class: 'answer' });
    const reveal = go('Show the settings', function () { list.hidden = false; reveal.hidden = true; });
    function settings(j) {
      const t = j.t;
      return ['Mode ' + t.mode, 's' in t ? '1/' + [1000, 500, 250, 125, 60, 30][t.s] : 'Check the shutter is 1/125 or faster', 'f/' + { 2: '2.8', 3: '4', 4: '5.6', 5: '8' }[t.a],
        t.auto ? 'Auto ISO on' : 'ISO ' + [100, 200, 400, 800, 1600, 3200][t.iso] + ', Auto ISO off', t.focus === 'AF-C' ? 'AF-C, to follow movement' : 'AF-S, for people keeping still'];
    }
    function next() {
      if (!pile.length) pile = shuffle(JOBS);
      const j = pile.pop();
      call.textContent = '“' + j.title + '!”';
      list.replaceChildren.apply(list, settings(j).map(function (s) { return el('li', {}, s); }));
      list.hidden = true; reveal.hidden = false;
    }
    next();
    box.replaceChildren(el('div', { class: 'card' }, [
      el('p', {}, 'Work in pairs, for five minutes at every meeting. One person calls the scene. The other sets the real camera, then shows it.'),
      call, list, reveal, go('Next call', next, true),
      el('p', {}, 'Go slowly until it’s right every time. Speed comes by itself. When it feels easy, try it without looking at the buttons.')
    ]), go('Back to the game', function () { game(box); }, true));
  }
  function reflex() {
    const box = el('div', { class: 'game' });
    game(box);
    return [el('p', { class: 'lead' }, 'Look at the scene. Answer three questions with your fingers. Nobody is timing you.'), box];
  }

  /* ---------- 4. belong ---------- */
  const ONE = {
    sports: ['One face, just after the finish line', '“Well run! Can I take one of you two together?”', 'Start pressing before they reach the line.'],
    assembly: ['The speaker looking up, with a bright face', '“Could we have the podium light on, please?”', 'Zoom in on the face after your first photo.'],
    campfire: ['Two friends, lit by the fire', '“Stay just like that. It looks great.”', 'Breathe out, then press gently.'],
    prizes: ['One winner, eyes open, certificate at the chest', '“This way please! And one more.”', 'Put the focus box on a face.'],
    performances: ['One performer at the top of a move', '“Where may I stand so I’m not in anyone’s way?”', 'Fold the screen in before the lights go down.'],
    groups: ['One group with every face showing', '“If you can’t see my camera, I can’t see you.”', 'Take three. Somebody always blinks.'],
    trips: ['A friend enjoying the place, not posing', '“Shall we stand in the shade over there?”', 'Find the light first, then the people.'],
    activities: ['Busy hands and a face that’s concentrating', '“Don’t mind me, just carry on.”', 'Kneel down to table height.']
  };
  function belong() {
    const card = el('div', { class: 'card', role: 'status' }), keys = el('div', { class: 'keys', role: 'group', 'aria-label': 'Choose your event' }, JOBS.map(function (j) {
      return el('button', { type: 'button', onclick: function () { pick(j); } }, j.title);
    }));
    function pick(j) {
      keys.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === j.title)); });
      const o = ONE[j.id];
      card.replaceChildren(el('p', { class: 'left' }, 'Your one picture'), el('p', { class: 'idea' }, o[0]),
        el('p', {}, [el('b', {}, 'Say: '), o[1]]), el('p', {}, [el('b', {}, 'Remember: '), o[2]]),
        el('p', {}, el('a', { href: 'index.html#/' + j.id + '/1' }, 'More help with this event')));
    }
    pick(JOBS[0]);
    return [
      el('p', { class: 'lead' }, 'Go to a real event with a buddy. Bring back one picture.'),
      el('p', {}, 'Agree with a senior that they’ll take the must-have photos. Then you can’t spoil the event, so you’re free to look, try and miss.'),
      el('p', { class: 'ask' }, 'Where are you going?'), keys, card
    ];
  }

  /* ---------- 5. own it, 6. feel it ---------- */
  function own() {
    return [
      el('p', { class: 'lead' }, 'Take charge of one part of an event, such as the dance or the last race.'),
      el('p', {}, 'Read the programme, decide where you’ll stand, and choose your must-have picture before you go. Then put the plan in your pocket and watch.'),
      el('p', {}, el('a', { class: 'big', href: 'plan.html' }, 'Plan my part')),
      el('h3', {}, 'Afterwards, sit together and ask'),
      el('ol', { class: 'asks' }, ['What do you feel when you look at this picture?', 'What would you change?', 'Which picture did you miss, and what did it teach you?'].map(function (q) { return el('li', {}, q); })),
      el('p', {}, 'Everyone shares a miss, teachers and seniors too. Every photographer has plenty.')
    ];
  }
  function feel() {
    return [
      el('p', { class: 'lead' }, 'Photograph somebody you love, and give them the picture.'),
      el('p', {}, 'Choose the moment first. Let your hands find the settings. If you’re thinking about numbers, put the camera down, look at the person, and start again.'),
      el('h3', {}, 'Then pass it on'),
      el('p', {}, 'Take a new member through stage 1. Set the camera for them, send them out for ten pictures, and ask which one they like.'),
      el('div', { class: 'card' }, [el('p', { class: 'idea' }, 'This is yours now.'),
        el('p', {}, 'Cameras will change. Noticing light, waiting for a moment and putting people at ease won’t. You’ll use them with a phone, at a family wedding, at work, and on ordinary days you’ll be glad you kept.')])
    ];
  }

  /* ---------- the path ---------- */
  const STAGES = [
    { id: 'play', name: 'Play', feeling: '“I can do this.”', make: play },
    { id: 'notice', name: 'Notice', feeling: '“I made that happen.”', make: notice },
    { id: 'reflex', name: 'Reflex', feeling: '“My hands know.”', make: reflex },
    { id: 'belong', name: 'Belong', feeling: '“I’m part of the team.”', make: belong },
    { id: 'own', name: 'Own it', feeling: '“They trust me.”', make: own },
    { id: 'feel', name: 'Feel it', feeling: '“This is how I see.”', make: feel }
  ];
  function drawPath(stage) {
    $('path').replaceChildren.apply($('path'), STAGES.map(function (s, n) {
      const did = saved.done.includes(s.id);
      return el('li', {}, el('a', Object.assign({ href: '#' + s.id, class: did ? 'did' : '' }, s === stage ? { 'aria-current': 'step' } : {}),
        [el('span', { 'aria-hidden': 'true' }, did ? '✓' : String(n + 1)), s.name, did ? el('span', { class: 'sr' }, ' (done)') : null]));
    }));
  }
  function open(first) {
    const id = location.hash.slice(1) || saved.at, n = Math.max(0, STAGES.findIndex(function (s) { return s.id === id; })), stage = STAGES[n], next = STAGES[n + 1];
    saved.at = stage.id; save();
    redraw = null;
    drawPath(stage);
    document.body.classList.toggle('under-way', n > 0);
    const finish = go(next ? 'I did this. Next: ' + next.name : 'I did this', function () {
      if (!saved.done.includes(stage.id)) saved.done.push(stage.id);
      save();
      if (next) location.hash = next.id; else { drawPath(stage); finish.textContent = 'Well done.'; }
    });
    $('stage').replaceChildren.apply($('stage'), [el('h2', {}, [stage.name + ' ', el('small', {}, stage.feeling)])].concat(stage.make(), el('div', { class: 'on' }, finish)));
    if (redraw) redraw();
    if (!first) {
      $('stage').focus({ preventScroll: true });
      if ($('path').getBoundingClientRect().top < 0) $('path').scrollIntoView();
    }
    document.title = stage.name + ' · Photo Lab';
  }
  window.addEventListener('hashchange', function () { open(false); });
  open(true);

  window.PhotoStart = { SCENES: SCENES, SPEEDS: SPEEDS, DEPTHS: DEPTHS, LIGHTS: LIGHTS, exposure: exposure, advice: advice }; // for checking
})();
