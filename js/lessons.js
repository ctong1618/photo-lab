/* Lesson content. To add a lesson, add an entry here.
 *
 * Settings a, s and i are stop indices into APERTURES, SHUTTERS and ISOS, so
 * moving any of them by one always changes the exposure by exactly one stop.
 * Settings f and d are indices into FOCALS and DISTANCES. They are paired: with
 * f and d equal, the pinwheel always looks the same size.
 *
 * Setting p is an index into FOCUSES. It only counts where the focus ring is
 * shown; everywhere else the camera focuses on the pinwheel.
 *
 * Settings z, h, c and w are sun direction, sun height, cloud and white balance.
 * They only count in a lesson with light: true, where the sun replaces the dusk.
 *
 * Settings x and y (the pinwheel's place in the frame), k (step sideways) and
 * r (tilt) only count in a lesson with frame: true.
 *
 * lesson.rings  the three rings to show (default a, s, i); a step can override
 * step.set      starting settings { a, s, i, f, d, p }; f, d and p default to 50 mm, 1.5 m, 1.5 m
 * step.keep     true if you walk to match when the focal length changes
 * step.use      which rings the learner can turn
 * step.auto     rings the camera moves, in order, to keep the exposure level
 * step.view     optional crop [centre x, centre y, scale] in picture widths
 * step.goals    optional list of { text, ok(state) } for a challenge
 */
(function () {
  'use strict';

  const APERTURES = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16];
  const SHUTTERS = [1000, 500, 250, 125, 60, 30, 15, 8, 4, 2]; // 1/x second
  const ISOS = [100, 200, 400, 800, 1600, 3200, 6400, 12800];

  const FOCALS = [24, 35, 50, 85, 135];              // mm
  const DISTANCES = [0.72, 1.05, 1.5, 2.55, 4.05];  // m, rounded on the ring

  const FOCUSES = [0.75, 1, 1.5, 2.5, 4, 6, 15, 40]; // m

  const PLACES = ['1/6', '1/3', '1/2', '2/3', '5/6']; // of the way across or down the frame
  const SIDESTEPS = [-0.5, -0.25, 0, 0.25, 0.5];      // m, right is positive
  const TILTS = [-6, -3, 0, 3, 6];                    // degrees, clockwise is positive
  function placeOf(st) { return [(st.x + 1) / 6, (st.y + 1) / 6]; }
  function sidestep(st) { return (st.k - 2) * 0.25; }
  function tilt(st) { return (st.r - 2) * 3; }

  // Value part-way between two marks, for smooth zooms and walks.
  function between(list, n) {
    const k = Math.min(list.length - 2, Math.floor(n));
    return list[k] * Math.pow(list[k + 1] / list[k], n - k);
  }
  function focal(st) { return between(FOCALS, st.f); }
  function distance(st) { return between(DISTANCES, st.d); }
  function focus(st) { return between(FOCUSES, st.p); }
  function zone(st) { return zoneAt(focal(st), st.a, focus(st), 0.03); }
  // Nearest and furthest distance (m) that look sharp: blur under `limit` mm on the sensor.
  function zoneAt(f, a, metres, limit) {
    const s = metres * 1000, N = 1.4 * Math.pow(2, a / 2);
    const H = f * f / (N * limit) + f;
    return [s * (H - f) / (H + s - 2 * f) / 1000, s >= H ? Infinity : s * (H - f) / (H - s) / 1000];
  }
  function sharp(st, m) { const z = zone(st); return z[0] <= m && m <= z[1]; }
  // Size on the picture compared with 50 mm from 1.5 m.
  function wheelSize(st) { return focal(st) / 50 * 1.5 / distance(st); }
  function houseSize(st) { return focal(st) / 50 * 40 / (distance(st) + 38.5); }

  const SUN_DIRECTIONS = ['Front', '45°', 'Side', '135°', 'Back'];
  const SUN_HEIGHTS = [2, 10, 25, 45, 70];           // degrees above the horizon
  const CLOUDS = ['Clear', 'Haze', 'Thin', 'Full'];  // each costs one stop
  const BALANCES = [3200, 4000, 5200, 6500, 8000];   // kelvin
  const LOW_SUN = [3, 1, 0, 0, 0];                   // stops lost at each sun height

  // Stops over (+) or under (-). At dusk, level is f/2.8, 1/125, ISO 800. Full sun is 8 stops brighter.
  function ev(st) {
    let light = st.lux || 0;
    if (st.sun) {
      const k = Math.min(3, Math.floor(st.h));
      light = 8 - st.c - (LOW_SUN[k] + (LOW_SUN[k + 1] - LOW_SUN[k]) * (st.h - k));
    }
    return -st.a + st.s + st.i - 4 + light;
  }

  const balanced = { text: 'Meter reads 0', ok: function (st) { return ev(st) === 0; } };

  const LESSONS = [
    {
      id: 'aperture',
      title: 'Aperture',
      diagram: 'iris',
      windy: false,
      handheld: false,
      steps: [
        {
          title: 'A hole that changes size',
          body: '<p>Inside the lens is a ring of thin blades. They close in to make a small hole, or pull back to make a large one. That hole is the <b>aperture</b>.</p><p>Turn the aperture ring and watch the blades and the picture together.</p>',
          set: { a: 2, s: 4, i: 2 }, use: ['a']
        },
        {
          title: 'Each click halves the light',
          body: '<p>We have closed the aperture by one click, from f/2.8 to f/4. The hole now has half the area, so half the light gets in. Photographers call that <b>one stop</b>.</p><p>The meter under the picture counts stops. Close one more click and it drops by one again.</p>',
          set: { a: 3, s: 4, i: 2 }, use: ['a']
        },
        {
          title: 'Why the numbers run backwards',
          body: '<p>The f-number is a fraction. On this 50&nbsp;mm lens, f/2 means 50&nbsp;÷&nbsp;2, a hole 25&nbsp;mm wide. At f/16 it is about 3&nbsp;mm.</p><p>So a small number is a big hole. From here on, the camera adjusts the shutter to keep the brightness steady while you turn the ring.</p>',
          set: { a: 1, s: 3, i: 2 }, use: ['a'], auto: ['s', 'i']
        },
        {
          title: 'Wide open, the background melts',
          body: '<p>At f/1.4 only things near the focus distance are sharp. The pinwheel is in focus at 1.5&nbsp;m. The houses, the fence and the flowers in front are not.</p><p>Look at the string lights. Each bulb spreads into a disc the shape of the aperture.</p>',
          set: { a: 0, s: 2, i: 2 }, use: ['a'], auto: ['s', 'i']
        },
        {
          title: 'Stopped down, it all comes back',
          body: '<p>At f/16 light arrives through a narrow hole, so out-of-focus points spread much less. You can count the windows now.</p><p>The zone that looks sharp is called <b>depth of field</b>. Small hole, deep zone.</p>',
          set: { a: 7, s: 9, i: 2 }, use: ['a'], auto: ['s', 'i']
        },
        {
          title: 'The light has to come from somewhere',
          body: '<p>Go from f/1.4 to f/16 and watch the shutter ring. It slides from 1/250 to 1/2 a second, because a small hole needs longer to collect the same light.</p><p>With no wind and a tripod, that costs nothing. The next lesson is about when it does.</p>',
          set: { a: 4, s: 6, i: 2 }, use: ['a'], auto: ['s', 'i']
        },
        {
          title: 'Your turn: show the whole street',
          body: '<p>The camera has stopped helping. Make a picture where the background is clear enough to count the windows, and the exposure is level.</p>',
          set: { a: 1, s: 3, i: 2 }, use: ['a', 's'],
          goals: [{ text: 'Aperture f/11 or smaller', ok: function (st) { return st.a >= 6; } }, balanced],
          done: 'That’s a landscape setting: a small hole, and a long exposure to pay for it.'
        }
      ]
    },
    {
      id: 'shutter',
      title: 'Shutter speed',
      diagram: 'curtains',
      windy: true,
      handheld: false,
      steps: [
        {
          title: 'Two curtains and a gap',
          body: '<p>In front of the sensor sit two curtains. The first opens to let light in. The second follows to shut it out. The time between them is the <b>shutter speed</b>.</p><p>The wind has picked up, and the pinwheel is turning twice a second.</p>',
          set: { a: 2, s: 3, i: 3 }, use: ['s'], auto: ['i', 'a']
        },
        {
          title: 'Fast enough to freeze',
          body: '<p>At 1/1000 of a second the pinwheel turns less than one degree before the shutter closes. It looks as if it is standing still.</p><p>At this speed the curtains are never fully open. A narrow slit travels across the sensor instead.</p>',
          set: { a: 2, s: 0, i: 6 }, use: ['s'], auto: ['i', 'a']
        },
        {
          title: 'Slow enough to smear',
          body: '<p>At 1/15 the paper moves through about 48 degrees while the sensor is watching. Everything it passed through is recorded on one frame.</p><p>That is <b>motion blur</b>. It isn’t always a mistake. It is how a still picture shows speed.</p>',
          set: { a: 2, s: 6, i: 0 }, use: ['s'], auto: ['i', 'a']
        },
        {
          title: 'Double the time, double the light',
          body: '<p>We have switched off the camera’s help. Each click to the right keeps the shutter open twice as long, so the picture gains one stop.</p><p>It is the same stop you met on the aperture ring. That is why one can pay for the other.</p>',
          set: { a: 2, s: 4, i: 3 }, use: ['s']
        },
        {
          title: 'Your hands move too',
          body: '<p>Now you are holding the camera. At 1/8 even the tag and the fence are smeared, because the whole camera drifted.</p><p>A rough guide is to stay at <b>one over the focal length</b> or faster. For this 50&nbsp;mm lens, use about 1/60. Find the point where the tag becomes readable.</p>',
          set: { a: 3, s: 7, i: 0 }, use: ['s'], auto: ['i', 'a'], handheld: true
        },
        {
          title: 'Hold the camera still instead',
          body: '<p>With the camera on a tripod, at 1/4 of a second, the tag is crisp again while the paper becomes rings of colour.</p><p>So blur has two causes. A tripod cures camera shake. Only a faster shutter freezes a moving subject.</p>',
          set: { a: 4, s: 8, i: 0 }, use: ['s'], auto: ['i', 'a']
        },
        {
          title: 'Your turn: stop the wind',
          body: '<p>You are holding the camera, and the light is fading. Freeze the pinwheel and get the exposure level. You can turn all three rings.</p>',
          set: { a: 4, s: 5, i: 3 }, use: ['a', 's', 'i'], handheld: true,
          goals: [{ text: 'Shutter 1/500 or faster', ok: function (st) { return st.s <= 1; } }, balanced],
          done: 'Frozen. You bought that speed with a wider hole, a higher ISO, or both.'
        }
      ]
    },
    {
      id: 'iso',
      title: 'ISO',
      diagram: 'sensor',
      windy: false,
      handheld: false,
      steps: [
        {
          title: 'The sensor counts light',
          body: '<p>The sensor is a grid of tiny wells. While the shutter is open, each one collects specks of light. A fuller well becomes a brighter pixel.</p><p>Aperture and shutter speed decide how much light lands. <b>ISO</b> decides how brightly that count is shown.</p>',
          set: { a: 2, s: 3, i: 3 }, use: ['i']
        },
        {
          title: 'It works like a volume knob',
          body: '<p>This picture is two stops too dark. Raise the ISO two clicks and the meter comes back to 0.</p><p>Check the count under the grid as you do. It doesn’t change. You haven’t collected any more light, only turned up what was there.</p>',
          set: { a: 2, s: 1, i: 3 }, use: ['i']
        },
        {
          title: 'Turn it up and you hear the hiss',
          body: '<p>At ISO 12800 the camera has far less light to work with. Light lands unevenly, so neighbouring wells that should match don’t. Amplifying the picture amplifies that too.</p><p>The speckle is called <b>noise</b>. We have moved in close so you can see it.</p>',
          set: { a: 3, s: 0, i: 7 }, use: ['i'], auto: ['s', 'a'], view: [0.5, 0.44, 0.42]
        },
        {
          title: 'Low ISO, clean picture',
          body: '<p>The same crop at ISO 100. The shutter stayed open much longer, each well filled up, and the small differences no longer matter.</p><p>Go back and forth between 100 and 12800. The brightness stays the same, and only the speckle changes.</p>',
          set: { a: 2, s: 6, i: 0 }, use: ['i'], auto: ['s', 'a'], view: [0.5, 0.44, 0.42]
        },
        {
          title: 'Noise shows most in the dark parts',
          body: '<p>Compare the dark grass and the shadowed ground with the pale fence. Shadows collect the least light, so they turn to speckle first.</p><p>That is also why brightening a dark photo later looks rough. It is better to collect enough light when you take it.</p>',
          set: { a: 3, s: 1, i: 6 }, use: ['i'], auto: ['s', 'a'], view: [0.8, 0.52, 0.38]
        },
        {
          title: 'A noisy photo beats a blurred one',
          body: '<p>The wind is back and you are holding the camera. Lower the ISO and the camera has to slow the shutter. The noise goes, but so does the pinwheel.</p><p>Software can reduce noise later. It can’t do much for a smear. When things move, raise the ISO without guilt.</p>',
          set: { a: 2, s: 0, i: 6 }, use: ['i'], auto: ['s', 'a'], windy: true, handheld: true
        },
        {
          title: 'Your turn: the cleanest frozen shot',
          body: '<p>Freeze the pinwheel, keep the exposure level, and use the lowest ISO that still works. Only one combination meets all three.</p>',
          set: { a: 3, s: 4, i: 3 }, use: ['a', 's', 'i'], windy: true, handheld: true,
          goals: [
            { text: 'Shutter 1/500 or faster', ok: function (st) { return st.s <= 1; } },
            { text: 'Lowest ISO possible', ok: function (st) { return st.i <= 3 && st.s <= 1 && ev(st) === 0; } },
            balanced
          ],
          done: 'f/1.4, 1/500, ISO 800. You opened the hole all the way before turning up the ISO, which is how photographers work in low light.'
        }
      ]
    },
    {
      id: 'focal',
      title: 'Focal length',
      diagram: 'plan',
      rings: ['f', 'd', 'a'],
      windy: false,
      handheld: false,
      steps: [
        {
          title: 'How much fits in the frame',
          body: '<p><b>Focal length</b> is the number in millimetres on a lens. A short one, like 24&nbsp;mm, takes in a wide view. A long one, like 135&nbsp;mm, picks out a narrow slice.</p><p>Turn the ring and watch the cone in the diagram. The camera stays where it is.</p>',
          set: { a: 5, s: 7, i: 2, f: 2, d: 2 }, use: ['f']
        },
        {
          title: 'Zooming only enlarges',
          body: '<p>Compare the pinwheel with the houses behind it as you zoom. They grow and shrink together, so how they compare never changes.</p><p>From one spot, a longer lens shows the same thing you would get by cropping a wide photo.</p>',
          set: { a: 5, s: 7, i: 2, f: 3, d: 2 }, use: ['f']
        },
        {
          title: 'Walking is different',
          body: '<p>Now the lens stays at 50&nbsp;mm and you move. Step closer and the pinwheel grows fast, while the houses hardly change.</p><p>Half the distance makes a thing look twice as big. Going from 1.5&nbsp;m to 0.7&nbsp;m halves your distance to the pinwheel, but makes almost no difference to a street 40&nbsp;metres away.</p>',
          set: { a: 5, s: 7, i: 2, f: 2, d: 2 }, use: ['d']
        },
        {
          title: 'Same pinwheel, different street',
          body: '<p>Put the two together. Each time you zoom in, you also walk back, so the pinwheel stays the same size. Go slowly from 24 to 135.</p><p>The houses swell up behind it. People call this <b>compression</b> and credit the long lens, but it comes from standing further away.</p>',
          set: { a: 5, s: 7, i: 2, f: 4, d: 4 }, use: ['f'], keep: true
        },
        {
          title: 'Long lenses melt the background',
          body: '<p>The aperture is f/2.8 the whole way, yet the string lights turn into much larger discs at 135&nbsp;mm.</p><p>The f-number is a fraction of the focal length. At 24&nbsp;mm, f/2.8 is a hole 9&nbsp;mm wide. At 135&nbsp;mm it is 48&nbsp;mm. That is why portraits are often taken with longer lenses.</p>',
          set: { a: 2, s: 4, i: 2, f: 4, d: 4 }, use: ['f', 'a'], auto: ['s', 'i'], keep: true
        },
        {
          title: 'They magnify your shaky hands',
          body: '<p>You are holding the camera at 1/30. At 24&nbsp;mm you get away with it. At 135&nbsp;mm the same wobble smears the tag.</p><p>This is where <b>one over the focal length</b> comes from: about 1/30 for a 24&nbsp;mm lens, and about 1/125 for this one. Try it.</p>',
          set: { a: 3, s: 5, i: 2, f: 4, d: 4 }, use: ['f', 's'], auto: ['i', 'a'], keep: true, handheld: true, rings: ['f', 'd', 's']
        },
        {
          title: 'Your turn: bring the street closer',
          body: '<p>Make the houses tower behind the pinwheel without letting the pinwheel itself get bigger than it was at 50&nbsp;mm. Now you choose both the lens and where to stand.</p>',
          set: { a: 5, s: 7, i: 2, f: 0, d: 2 }, use: ['f', 'd'],
          goals: [
            { text: 'Pinwheel the size it was at 50 mm, 1.5 m', ok: function (st) { return Math.abs(wheelSize(st) - 1) < 0.1; } },
            { text: 'Houses at least twice as big as they were there', ok: function (st) { return houseSize(st) >= 2; } }
          ],
          done: 'That’s it. Choose where to stand for the perspective you want, then choose the lens that frames it.'
        }
      ]
    },
    {
      id: 'depth',
      title: 'Depth of field',
      diagram: 'zone',
      rings: ['p', 'a', 'f'],
      windy: false,
      handheld: false,
      steps: [
        {
          title: 'A lens focuses at one distance',
          body: '<p>The <b>focus</b> ring sets how far away things have to be to come out sharp. The flowers are 0.75&nbsp;m from you, the pinwheel 1.5&nbsp;m, the fence 6&nbsp;m and the houses 40&nbsp;m.</p><p>Turn the ring from one end to the other and watch each of them take its turn.</p>',
          set: { a: 1, s: 3, i: 2, p: 2 }, use: ['p']
        },
        {
          title: 'Sharp enough is a zone',
          body: '<p>Sharpness fades gradually on both sides of the focus distance. The stretch that still looks sharp is the <b>depth of field</b>, shown as the pale band in the diagram.</p><p>Focused on the pinwheel, the band is about 10&nbsp;cm deep at f/2 and about 90&nbsp;cm at f/16.</p>',
          set: { a: 1, s: 3, i: 2, p: 2 }, use: ['a'], auto: ['s', 'i']
        },
        {
          title: 'Close focus, thin zone',
          body: '<p>The aperture stays at f/8 now. Focus on the flowers and only about 11&nbsp;cm is sharp. Focus at 4&nbsp;m and the zone is more than 3&nbsp;m deep.</p><p>That is why close-ups of insects and flowers are so hard to get sharp all over. The zone also reaches further behind your focus distance than in front of it.</p>',
          set: { a: 5, s: 7, i: 2, p: 0 }, use: ['p']
        },
        {
          title: 'Short lenses are forgiving',
          body: '<p>Stay in the same spot, focused on the pinwheel at f/8, and change the lens. At 24&nbsp;mm the zone is about 3&nbsp;m deep. At 135&nbsp;mm it is about 6&nbsp;cm.</p><p>Phones have very short lenses, so nearly everything they take is sharp. The blur in their portrait modes is mostly added by software.</p>',
          set: { a: 5, s: 7, i: 2, p: 2, f: 0 }, use: ['f']
        },
        {
          title: 'Blur tells people where to look',
          body: '<p>The same spot, the same lens, and two different pictures. Focus at 0.75&nbsp;m and it’s a photo of flowers. Focus at 1.5&nbsp;m and it’s a photo of a pinwheel.</p><p>Eyes go to the sharp part first. Before you press the shutter, decide what that should be.</p>',
          set: { a: 0, s: 2, i: 2, p: 0 }, use: ['p']
        },
        {
          title: 'Don’t waste the zone',
          body: '<p>Here is a 24&nbsp;mm lens at f/11, focused on the houses. They are sharp, but the pinwheel has just missed out, which you would notice in a large print. Much of the zone lies beyond the houses, where there is nothing to see.</p><p>Bring the focus back to 2.5&nbsp;m. Now both are inside it. The closest focus that still keeps the far distance sharp is called the <b>hyperfocal distance</b>.</p>',
          set: { a: 6, s: 8, i: 2, p: 7, f: 0 }, use: ['p']
        },
        {
          title: 'Your turn: everything sharp',
          body: '<p>Get all of it in one picture, from the flowers at your feet to the houses. You have the focus, the aperture and the lens, and the camera will keep the exposure level.</p>',
          set: { a: 2, s: 4, i: 2, p: 2 }, use: ['p', 'a', 'f'], auto: ['s', 'i'],
          goals: [
            { text: 'Flowers sharp (0.75 m)', ok: function (st) { return sharp(st, 0.75); } },
            { text: 'Pinwheel sharp (1.5 m)', ok: function (st) { return sharp(st, 1.5); } },
            { text: 'Houses sharp (40 m)', ok: function (st) { return sharp(st, 40); } }
          ],
          done: 'A short lens, a small hole, and focus on something fairly close. That is the recipe for a landscape with flowers in front.'
        }
      ]
    },
    {
      id: 'light',
      title: 'Light',
      diagram: 'sun',
      light: true,
      rings: ['z', 'h', 'c'],
      windy: false,
      handheld: false,
      steps: [
        {
          title: 'Light comes from somewhere',
          body: '<p>It is daytime now, and a garden gnome has taken the pinwheel’s place, because light shows best on something round with a nose.</p><p>The sun is behind you, so everything it can see, you can see. That is <b>front light</b>: clear, bright and rather flat. Turn the sun around the gnome and watch the shadows appear.</p>',
          set: { a: 4, s: 0, i: 0, z: 0, h: 2 }, use: ['z']
        },
        {
          title: 'Side light shows shape',
          body: '<p>With the sun to one side, the nose throws a shadow, and every strand of beard and stitch of the coat stands out. Shadows are how a flat picture shows depth.</p><p>Full side light can be harsh on a face. Many portraits use something nearer 45°, which keeps the shape and lights both eyes.</p>',
          set: { a: 4, s: 0, i: 0, z: 2, h: 2 }, use: ['z']
        },
        {
          title: 'Back light fools the meter',
          body: '<p>Now the sun is behind the gnome. It draws a bright edge around the hat and beard, but the face has gone dark, even though the meter says 0. The meter only knows the average, and the bright sky is pulling it down.</p><p>Give the picture one or two stops more with the shutter ring. The face comes back and the sky washes out. You choose which one matters.</p>',
          set: { a: 4, s: 1, i: 0, z: 4, h: 1 }, use: ['s', 'z'], rings: ['z', 'h', 's']
        },
        {
          title: 'Low sun is warm, high sun is hard',
          body: '<p>When the sun is low, its light crosses much more air, which scatters the blue away. What is left is gold, and it comes in sideways under the hat. This is the <b>golden hour</b>.</p><p>Now raise the sun to 70°. The colour drains out and the shadows fall straight down the face. That is why midday portraits are difficult.</p>',
          set: { a: 4, s: 1, i: 0, z: 1, h: 1 }, use: ['h'], auto: ['s']
        },
        {
          title: 'Clouds turn the sky into a lamp',
          body: '<p>Shadows have hard edges when the light comes from a small spot, and soft edges when it comes from a large area. Add cloud and watch the nose shadow blur, then disappear.</p><p>Under full cloud the whole sky is the lamp. It is gentle on faces, but there is less of it, so the camera has to slow the shutter by three stops.</p>',
          set: { a: 4, s: 0, i: 0, z: 2, h: 3 }, use: ['c'], auto: ['s']
        },
        {
          title: 'White balance: what counts as white',
          body: '<p>Your eyes adjust to the colour of light without telling you. A camera has to be told, in kelvin. The setting names the light that should come out neutral.</p><p>At 4000 the evening gold is cancelled and the beard looks closer to white. At 6500 it glows warmer than it was. The correct setting isn’t always the best one.</p>',
          set: { a: 4, s: 1, i: 0, z: 1, h: 1 }, use: ['w'], rings: ['z', 'h', 'w']
        },
        {
          title: 'Your turn: a glowing edge',
          body: '<p>Take the classic golden portrait. Put a low, warm sun behind the gnome so its edges light up, and still let people see its face.</p>',
          set: { a: 4, s: 0, i: 0, z: 0, h: 3 }, use: ['z', 'h', 's'], rings: ['z', 'h', 's'],
          goals: [
            { text: 'Sun behind the gnome', ok: function (st) { return st.z === 4; } },
            { text: 'Sun at 10° or lower', ok: function (st) { return st.h <= 1; } },
            { text: 'Face clear: meter at +1 or +2', ok: function (st) { return ev(st) === 1 || ev(st) === 2; } }
          ],
          done: 'Lovely. You overruled the meter on purpose, because you knew which part of the picture mattered.'
        }
      ]
    },
    {
      id: 'composition',
      title: 'Composition',
      diagram: 'sketch',
      frame: true,
      rings: ['x', 'y', 'k'],
      windy: false,
      handheld: false,
      steps: [
        {
          title: 'The middle is a habit',
          body: '<p>Most of us point the camera straight at the thing we like, so it lands in the middle. That can look strong and calm, but it can also look as if nobody chose it.</p><p>The thin lines split the frame into <b>thirds</b>. Move the pinwheel onto one of them, with the ring or by dragging the photo, and see how the street gets a share of the picture.</p>',
          set: { a: 4, s: 6, i: 2, f: 1, x: 2, y: 2 }, use: ['x']
        },
        {
          title: 'Decide what else gets in',
          body: '<p>Every time you aim lower or higher, something enters the frame and something leaves. With the pinwheel high in the frame, the flowers and grass form a natural <b>frame</b> around its stem and give the picture a near, a middle and a far.</p><p>With it low, the sky takes over. Neither is right. Ask which half is more interesting and give it more room.</p>',
          set: { a: 4, s: 6, i: 2, f: 1, x: 1, y: 1 }, use: ['y']
        },
        {
          title: 'Empty space is a choice',
          body: '<p>Here the pinwheel is small, with a lot of evening around it. That emptiness is called <b>negative space</b>, and it makes a picture feel quiet or lonely.</p><p>Now zoom in until the pinwheel fills the frame. The same object feels loud and close. The weak version is usually in between, neither small nor large on purpose.</p>',
          set: { a: 4, s: 6, i: 2, f: 0, x: 3, y: 3 }, use: ['f', 'x'], rings: ['f', 'x', 'y']
        },
        {
          title: 'Check behind your subject',
          body: '<p>The lamp post seems to grow straight out of the pinwheel. You rarely notice this while taking a photo, because your eyes know the post is far away. The camera flattens it all together.</p><p>Moving the frame doesn’t help, because both move together. Moving your feet does. Step sideways and watch them come apart.</p>',
          set: { a: 4, s: 6, i: 2, f: 1, x: 1, y: 2, k: 1 }, use: ['k', 'x']
        },
        {
          title: 'Lines lead the eye',
          body: '<p>People follow lines without meaning to. A path, a fence or a string of lights can carry them to your subject, or straight past it. These are called <b>leading lines</b>.</p><p>From here the path wanders off to one side of the pinwheel. Step sideways until its far end meets the stem.</p>',
          set: { a: 4, s: 6, i: 2, f: 1, x: 1, y: 1, k: 4 }, use: ['k']
        },
        {
          title: 'Level it, or really tilt it',
          body: '<p>The camera is leaning three degrees. It’s a small error, but everyone can feel it, because we know fences and rooftops should be level. Straighten it with the tilt ring.</p><p>A strong tilt can add energy if it is clearly meant. A slight one just looks like a mistake.</p>',
          set: { a: 4, s: 6, i: 2, f: 1, x: 1, y: 1, r: 3 }, use: ['r'], rings: ['x', 'y', 'r']
        },
        {
          title: 'Your turn: put it together',
          body: '<p>Someone has taken this picture in a hurry. Improve it: give the pinwheel a better place in the frame, and find a better place to stand.</p>',
          set: { a: 4, s: 6, i: 2, f: 1, x: 2, y: 3, k: 1 }, use: ['x', 'y', 'k'],
          goals: [
            { text: 'Pinwheel where two thirds lines cross', ok: function (st) { return st.x % 2 === 1 && st.y % 2 === 1; } },
            { text: 'No lamp post behind the pinwheel', ok: function (st) { return st.k === 2 || st.k === 3; } },
            { text: 'Path leads to the pinwheel', ok: function (st) { return st.k === 2; } }
          ],
          done: 'That’s a considered picture. These are starting points, not laws. Once you can see what each one does, break them when you have a reason.'
        }
      ]
    }
  ];

  window.PhotoLessons = { LESSONS: LESSONS, APERTURES: APERTURES, SHUTTERS: SHUTTERS, ISOS: ISOS,
    FOCALS: FOCALS, DISTANCES: DISTANCES, FOCUSES: FOCUSES,
    SUN_DIRECTIONS: SUN_DIRECTIONS, SUN_HEIGHTS: SUN_HEIGHTS, CLOUDS: CLOUDS, BALANCES: BALANCES,
    PLACES: PLACES, SIDESTEPS: SIDESTEPS, TILTS: TILTS, placeOf: placeOf, sidestep: sidestep, tilt: tilt,
    focal: focal, distance: distance, focus: focus, zone: zone, zoneAt: zoneAt, ev: ev
  };
})();
