/* School assignments, shown before the camera skills.
 *
 * To add a type of photo: add its scene to venues.js, then an entry here.
 *
 * venue         scene name in venues.js
 * lux           stops brighter (+) or darker (-) than the evening street scene
 * place         shown beside the light meter
 * moments       names for the Moment ring (m)
 * limits        smallest and largest mark a ring can reach, { ring: [from, to] }
 * card          the printable pocket card: settings, shots, say, before
 *
 * Steps work as in lessons.js, plus:
 * step.diagram  part of the camera to show; leave out for none
 * step.square   true to mark the square that Facebook's photo grid keeps
 * step.practice true if finishing this step shouldn't mark the assignment as finished
 * set.t         0 switches off the rostrum light at assembly, so the face is two stops darker;
 *               2 puts a spotlight on the dancers, so they are two stops brighter;
 *               0 for a group photo puts bright windows behind the group, and on sports day the sun behind the runners
 * step.level    meter reading the camera aims for when it adjusts (default 0)
 * step.mood     how the group in front of you is behaving, or 'blocked' or 'glow' at a performance
 * set.j         0 leaves the focus box on the curtain between two people at prize giving, or the camera on AF-S on sports day
 * focusModes    names for the j ring when it is the focus mode
 * step.act      'faults' for things that go wrong at prize giving, a performance, a group photo or sports day;
 *               'band' to swap the dancers for a band; step.moments: its own Moment names
 * step.choices  things to say: { say, good, mood, why }
 * step.script   lines to read aloud; step.checks: boxes to tick afterwards
 */
(function () {
  'use strict';

  const { LESSONS, ev, focal, zoneAt } = PhotoLessons;
  const level = { text: 'Meter reads 0', ok: function (st) { return ev(st) === 0; } };

  // Sharp enough to print large: half the blur allowed in the depth of field lesson.
  function rowZone(st) { return zoneAt(focal(st), st.a, 4 + st.o * 0.8, 0.015); }
  function rowsSharp(st) { const z = rowZone(st); return z[0] <= 4 && z[1] >= 5.6; }

  const ASSIGNMENTS = [
    {
      id: 'sports', title: 'Sports day', group: 'assignments',
      venue: 'sports', lux: 6, place: 'school field, bright cloud', handheld: true,
      moments: ['Too early', 'Stride', 'Finish', 'Cheering'], focusModes: ['AF-S', 'AF-C'],
      limits: { a: [2, 7], s: [0, 5] },
      rings: ['m', 's', 'a'],
      card: {
        settings: ['Shutter 1/1000 for running and jumping', 'Aperture f/2.8 to f/4, or the widest you have', 'Auto ISO, or ISO 100 to 400 in daylight', 'Continuous focus (AF-C) and burst mode', 'Faces dark? Change sides, or raise the ISO'],
        shots: ['The start, from the side', 'The finish, from just beyond the line', 'Faces: effort, then joy', 'House supporters cheering', 'Teachers and helpers at work', 'One wide view of the whole field'],
        say: ['“Where is it safe for me to stand?”', '“May I squeeze in here for this race?”', '“Well run! Can I get one of you two together?”'],
        before: ['Stay outside the track and throwing areas', 'Stand at the finish with the sun behind you', 'Photograph a friend running past, then zoom in to check', 'Mark three must-have races on your programme', 'Bring a spare battery, an empty card, water and a cap']
      },
      steps: [
        {
          title: 'Freeze the runner',
          body: '<p>You are beside the track at the finish line. At 1/60 the runner is a smear, because a sprinter covers about 10&nbsp;cm in that time.</p><p>Turn the shutter ring until the face and the number are clear. For running, start at <b>1/1000</b>.</p>',
          diagram: 'curtains', set: { m: 1, a: 6, s: 4, i: 0 }, use: ['s'], auto: ['a', 'i']
        },
        {
          title: 'Wait for the moment',
          body: '<p>The settings are the same in all four of these. Only the timing changes.</p><p>Get to the finish before the race starts, aim where the runner <b>will</b> be, and begin your burst two strides early. Then keep shooting. The best picture is often the one just after the line, when friends run in.</p>',
          set: { m: 0, a: 2, s: 0, i: 0 }, use: ['m']
        },
        {
          title: 'Make the runner stand out',
          body: '<p>At f/16 the runner is lost in a busy crowd. Open the aperture to f/2.8 and the crowd softens, so the eye goes straight to the runner.</p><p>Check what is behind the finish line as well. Cheering classmates make a better background than a row of bags.</p>',
          diagram: 'iris', set: { m: 2, a: 7, s: 0, i: 5 }, use: ['a'], auto: ['i', 's']
        },
        {
          title: 'Follow the runner',
          body: '<p>For a picture that feels fast, slow the shutter to 1/60 and swing the camera with the runner. Switch the camera to <b>Follow</b>. The runner stays fairly sharp while the crowd streaks past.</p><p>This is called <b>panning</b>. Expect most tries to fail, so get your safe shots first.</p>',
          diagram: 'curtains', set: { m: 1, a: 6, s: 4, i: 0, q: 0 }, use: ['q', 's'], auto: ['a', 'i'], rings: ['q', 's', 'a']
        },
        {
          title: 'Sharp crowd, soft runner',
          body: '<p>The camera is on <b>AF-S</b>. It focused once, when you half-pressed. Then the runner kept moving, so the crowd is sharp and the face you wanted is soft.</p><p>Turn the ring to <b>AF-C</b>. Now the camera keeps focusing for as long as you hold the button halfway down.</p><p><b>So it doesn’t happen:</b> set AF-C before the first race. Half-press early, keep the runner in the box, then press. Zoom in on the first face to check.</p>',
          set: { m: 2, a: 2, s: 0, i: 0, j: 0, f: 4 }, use: ['j'], rings: ['j', 's', 'a']
        },
        {
          title: 'Bright sun, dark faces',
          body: '<p>The sun is behind the runners, so the side you can see is in shadow. The camera averages the whole bright field, and every face comes out dark.</p><p>Best fix: <b>go to the other side</b>, so the sun is behind <b>you</b>. Ask a teacher where you can cross safely.</p><p>If you have to stay, turn the ring to <b>The face</b>. The ISO goes up two stops and the background turns very bright. A face people can recognise matters more.</p>',
          place: 'school field, sun behind the runners', set: { m: 2, a: 2, s: 0, i: 0, t: 0, n: 0 }, use: ['n'], auto: ['i'], rings: ['n', 's', 'i']
        },
        {
          title: 'Four things that spoil the picture',
          body: '<p>Turn the ring to see each one.</p><ol class="fix-steps"><li><b>Too small.</b> The runner is lost in the field. Zoom in, or move closer to the finish, until the runner fills most of the height.</li><li><b>Feet cut off.</b> Runners stretch and jump. Zoom out a little, and leave space all round.</li><li><b>Half out.</b> You stopped moving when you pressed. Keep turning with the runner, and leave more space <b>in front</b> than behind.</li><li><b>Somebody in front.</b> Parents step up to the rope at the last second. Kneel at the front, or ask early, “May I squeeze in here for this race?”</li></ol>',
          set: { m: 0, a: 2, s: 0, i: 0 }, use: ['m'], act: 'faults',
          moments: ['Too small', 'Feet cut off', 'Half out', 'In front']
        },
        {
          title: 'You missed the finish',
          body: '<p>You pressed too late, and the winner is already leaving your picture. The next race starts in three minutes. What do you do?</p>',
          mood: 'missed', set: { m: 2, a: 2, s: 0, i: 0 },
          choices: [
            { say: '“Excuse me, can you run the last bit again for my photo?”', mood: 'missed', why: 'They’re exhausted, and it would look acted. A finish happens once.' },
            { say: 'Keep the camera up and follow them. “Well run! Can I get one of you two together?”', mood: 'cheer', good: true, why: 'The best faces come just after the line: relief, hugs, friends running in. You missed one second, and the story is still going on.' },
            { say: 'Look down at the screen to see what went wrong.', mood: 'missed', why: 'While you’re looking down, the hugs happen. Look at the screen when the runners have gone.' }
          ]
        },
        {
          title: 'Solve it before the first race',
          body: '<p>Get there 20 minutes early. Nearly every sports day problem can be solved before anybody runs. Read these aloud:</p>',
          practice: true, set: { m: 2, a: 2, s: 0, i: 0 },
          script: ['To the teacher in charge: “Where may I stand, and where must I not go?”', 'To a starter or judge: “Which lane finishes nearest to me, and how long is it between races?”', 'To your partner: “You take the finish. I’ll take the faces and the crowd. We swap after five races.”'],
          checks: ['I can stand at the finish with the sun behind me, outside the track', 'The camera is on 1/1000, AF-C, burst and Auto ISO', 'I photographed a friend running past, then zoomed in: face sharp, feet in, not too dark', 'I marked three must-have races on my programme', 'I have an empty card, a spare battery, water and a cap', 'Between races the camera stays in the shade, never on the grass'],
          done: 'Stay outside the track and the throwing areas at all times, even for a great picture. No photo is worth an accident.'
        },
        {
          title: 'Your turn: the winning photo',
          body: '<p>The editor wants one picture for the front page. Choose the moment and the settings. The camera was used for a portrait, so check the focus mode too.</p>',
          set: { m: 0, a: 5, s: 3, i: 0, j: 0 }, use: ['m', 'j', 's', 'a'], rings: ['m', 'j', 's', 'a'],
          goals: [
            { text: 'A moment worth printing', ok: function (st) { return st.m >= 2; } },
            { text: 'AF-C, so the focus follows the runner', ok: function (st) { return st.j === 1; } },
            { text: 'Action frozen at 1/1000', ok: function (st) { return st.s === 0; } },
            { text: 'Soft background, f/4 or wider', ok: function (st) { return st.a <= 3; } },
            level
          ],
          done: 'That’s a front page. Now find out the runner’s name and class for the caption.'
        }
      ]
    },
    {
      id: 'assembly', title: 'Assembly', group: 'assignments',
      venue: 'assembly', lux: 0, place: 'school hall, stage lights', handheld: true,
      moments: ['Reading', 'Mid-word', 'Looking up'],
      limits: { a: [2, 7], s: [0, 6], f: [1, 4] },
      rings: ['m', 's', 'i'],
      card: {
        settings: ['Aperture f/2.8 to f/4', 'Shutter 1/125 or faster', 'ISO 800 to 3200: raise it until the face looks right, even if the screen turns white', 'White balance about 4000, or the tungsten preset', 'Flash off, shutter sound on silent'],
        shots: ['Speaker looking up, hands moving', 'The whole hall from the back', 'Students listening or laughing', 'Student leaders on duty', 'The screen or banner that names the event'],
        say: ['“Good morning, I’m from the media team. May I stand at the side during your talk?”'],
        before: ['Ask the teacher in charge where you may stand', 'Face test: put a friend at the rostrum with the lights and screen on, and set the ISO for the face', 'Ask for the rostrum light to be on during the speech', 'Move during applause, not during prayers, pledges or silence']
      },
      steps: [
        {
          title: 'The hall is darker than it looks',
          body: '<p>Your eyes adjust to the hall. The camera doesn’t. With outdoor settings, the picture is three stops too dark.</p><p>The aperture is already wide open and the shutter can’t go slower without blur, so raise the <b>ISO</b> until the meter reads 0. A little grain is fine.</p>',
          diagram: 'sensor', set: { m: 2, a: 2, s: 3, i: 0, f: 1, w: 1 }, use: ['i'], rings: ['s', 'a', 'i']
        },
        {
          title: 'Zoomed in, every wobble shows',
          body: '<p>From the back of the hall you need a long lens, and it magnifies your shaking hands. At 1/15 the speaker is soft.</p><p>With a 135&nbsp;mm lens, use <b>1/125 or faster</b>. Tuck in your elbows, lean on a wall and breathe out as you press.</p>',
          diagram: 'curtains', set: { m: 2, a: 2, s: 6, i: 0, f: 4, w: 1 }, use: ['s', 'f'], auto: ['i'], rings: ['f', 's', 'i']
        },
        {
          title: 'Fix the orange',
          body: '<p>Hall lights are often much warmer than daylight, so white shirts come out yellow. Turn the white balance to about <b>4000</b> and the uniforms look white again.</p><p>Your white uniform is the perfect test. If the shirts look yellow or pink on your screen, the faces are wrong too.</p><p>Set it once from a test shot before assembly starts, and every picture will match.</p>',
          set: { m: 2, a: 2, s: 3, i: 3, f: 3, w: 2 }, use: ['w'], rings: ['s', 'i', 'w']
        },
        {
          title: 'Why is the speaker’s face dark?',
          body: '<p>The most common fault at assembly. The stage and the screen are bright, but little light falls on the rostrum. The camera measures the <b>whole picture</b>, finds plenty of light, and leaves the face two stops too dark.</p><p>Turn the ring so it measures <b>the face</b>. The ISO goes up and the speaker appears. The screen turns white, and that’s fine. People look at the face, and the words on the screen can go in the caption.</p><p>Two more causes: the bright screen is right behind the head, or the head is bent over the notes.</p>',
          set: { m: 2, a: 2, s: 3, i: 3, f: 3, w: 1, t: 0 }, use: ['n'], auto: ['i'], rings: ['n', 's', 'i']
        },
        {
          title: 'Fix it during the speech',
          body: '<p>You are in M and the face is dark. Don’t wait for it to get better.</p><ol class="fix-steps"><li>Play back one photo and zoom in on the face.</li><li>Raise the <b>ISO</b> one stop, then shoot and check again. Here you need two stops, so the meter reads +2. Trust the face, not the meter.</li><li>Still dark? Check the aperture is f/2.8. Don’t go slower than 1/125.</li><li>Step sideways until the dark curtain is behind the head, not the screen.</li><li>Shoot when the chin comes up and the light reaches the eyes.</li></ol>',
          practice: true, set: { m: 2, a: 2, s: 3, i: 3, f: 4, w: 1, t: 0 }, use: ['i'], rings: ['s', 'a', 'i'],
          goals: [{ text: 'The face is bright enough', ok: function (st) { return ev(st) === 2; } }],
          done: 'That took six clicks on the real camera. Once the face is right, leave the settings alone.'
        },
        {
          title: 'Ask for light before it starts',
          body: '<p>The best fix isn’t on the camera. Many halls have a light for the rostrum that nobody switched on. Find the person at the lighting desk ten minutes before assembly. What do you say?</p>',
          set: { m: 2, a: 2, s: 3, i: 3, f: 3, w: 1, t: 0 },
          choices: [
            { say: '“Can you make it brighter?”', mood: 'dark', why: 'Brighter where? They may light the curtain or turn up the screen, and the face stays dark. Say which light, and when.' },
            { say: '“Good morning, I’m from the media team. Could we have the rostrum light on during the speech, please? The speaker’s face is dark in our photos.”', mood: 'lit', good: true, why: 'You said who you are, which light, when, and why. The face is now bright at ISO 800, and the audience sees the speaker better too. If there is no such light, ask whether the screen can be dimmed, then raise your ISO.' },
            { say: 'Say nothing, and use a flash from the aisle.', mood: 'dark', why: 'From ten metres a small flash hardly helps, and it distracts the speaker and everyone in front of you.' }
          ]
        },
        {
          title: 'The face test',
          body: '<p>Do this five minutes before every assembly, and the face won’t be dark when it counts. You need a friend at the rostrum. Read these aloud:</p>',
          practice: true, set: { m: 2, a: 2, s: 3, i: 3, f: 4, w: 1 },
          script: ['“Please stand at the rostrum and look at the back of the hall.”', '“Now look down, as if you’re reading.”', '“Thank you. Got it.”'],
          checks: ['The stage lights and the screen are on, exactly as they will be for the speech', 'I’m on M, 1/125 and f/2.8, standing where I’ll shoot from', 'I raised the ISO until my friend’s face looked right, not until the meter read 0', 'I zoomed in on the photo to check the eyes', 'I wrote the ISO down', 'I’ll check the face again on my first photo of the real speaker'],
          done: 'You’ve solved it before it happened. If the lights change during assembly, raise or lower only the ISO.'
        },
        {
          title: 'Catch people at their best',
          body: '<p>Speakers look down, blink and pull odd faces in the middle of words. Nobody wants that picture in the newsletter.</p><p>Watch for the rhythm. People look up at the <b>end of a sentence</b>. Keep the camera at your eye and press then.</p>',
          set: { m: 0, a: 2, s: 3, i: 3, f: 4, w: 1 }, use: ['m']
        },
        {
          title: 'Show the room as well',
          body: '<p>One close picture says who spoke. One wide picture says how many people were there. Publications need both.</p><p>Zoom from 135 back to 35. The rows of heads in front aren’t in the way, they tell the story.</p>',
          set: { m: 2, a: 2, s: 3, i: 3, f: 4, w: 1 }, use: ['f'], rings: ['f', 's', 'i']
        },
        {
          title: 'Your turn: a usable speaker photo',
          body: '<p>You are handheld at 135&nbsp;mm, and today the rostrum light is broken. Get a picture the speaker would be happy to see.</p>',
          set: { m: 0, a: 2, s: 5, i: 0, f: 4, w: 1, t: 0 }, use: ['m', 's', 'i'],
          goals: [
            { text: 'Speaker looking up', ok: function (st) { return st.m === 2; } },
            { text: 'Shutter 1/125 or faster', ok: function (st) { return st.s <= 3; } },
            { text: 'Face bright enough, whatever the meter says', ok: function (st) { return ev(st) === 2; } }
          ],
          done: 'Good. Take five or six like this and pick the best expression later.'
        }
      ]
    },
    {
      id: 'campfire', title: 'Camp and campfire', group: 'assignments',
      venue: 'campfire', lux: -4, place: 'campsite at night', handheld: true,
      moments: ['On phones', 'Waiting', 'Singing'],
      limits: { a: [2, 7], s: [3, 8] },
      rings: ['m', 's', 'i'],
      card: {
        settings: ['By day: use the sports day settings', 'Campfire: f/2.8, 1/30 to 1/60, ISO 3200 to 6400', 'White balance about 5200, to keep the glow', 'Flash off'],
        shots: ['Faces lit by the fire', 'The whole circle from a step back', 'Tents, teamwork and cooking by day', 'Muddy shoes, knots, maps: the small details', 'Teachers joining in'],
        say: ['“Carry on, pretend I’m not here.”', '“Stay where you are. Could you two look towards the singers? Thank you!”'],
        before: ['Keep yourself and your straps well away from the fire', 'Never photograph in or near sleeping, changing or washing areas', 'Keep the camera in a sealed bag when it rains']
      },
      steps: [
        {
          title: 'Let the fire do the lighting',
          body: '<p>Flash would light everyone flat white and kill the mood. The fire is your lamp, but it is weak, so the camera needs help.</p><p>The aperture is at its widest and the shutter is as slow as you dare. Raise the <b>ISO</b> until the faces appear. The flames will be too bright, and that’s fine. Faces matter more.</p>',
          diagram: 'sensor', set: { m: 2, a: 2, s: 5, i: 2 }, use: ['i'], rings: ['s', 'a', 'i']
        },
        {
          title: 'How slow can you go?',
          body: '<p>At 1/4 the ISO is low and the picture is clean, but everyone who sways or sings is blurred. At 1/60 they are sharp, with more grain.</p><p>Around a campfire, <b>1/30 to 1/60</b> is a good compromise. Sit down, rest your elbows on your knees, and shoot between verses when people pause.</p>',
          diagram: 'curtains', set: { m: 2, a: 2, s: 8, i: 2 }, use: ['s'], auto: ['i']
        },
        {
          title: 'Keep the glow',
          body: '<p>Set to 3200, the camera treats firelight as a fault and removes it. The shirts and faces are accurate, but the night feels cold.</p><p>Turn the white balance up to about <b>5200</b> and the warmth returns. This is the opposite of the hall, where you wanted white shirts.</p>',
          set: { m: 2, a: 2, s: 5, i: 5, w: 0 }, use: ['w'], rings: ['s', 'i', 'w']
        },
        {
          title: 'Photograph the friendship',
          body: '<p>People on phones could be anywhere. People waiting look bored. People singing together is what camp was like.</p><p>You don’t need to pose anyone. Sit in the circle for five minutes until they forget the camera, then wait for a chorus or a joke.</p>',
          set: { m: 0, a: 2, s: 5, i: 5 }, use: ['m']
        },
        {
          title: 'Your turn: the camp cover photo',
          body: '<p>The camp report needs a cover. Get a warm, lively campfire with faces you can recognise.</p>',
          set: { m: 1, a: 2, s: 7, i: 2 }, use: ['m', 's', 'i'],
          goals: [
            { text: 'Everyone joining in', ok: function (st) { return st.m === 2; } },
            { text: 'Shutter 1/30 or faster', ok: function (st) { return st.s <= 5; } },
            level
          ],
          done: 'That’s camp. The grain is the price of working in firelight, and readers won’t mind it.'
        }
      ]
    },
    {
      id: 'prizes', title: 'Prize giving', group: 'assignments',
      venue: 'prize', lux: 1, place: 'auditorium, spotlight', handheld: true,
      moments: ['Walk up', 'Handshake', 'Look here', 'Walk off'],
      limits: { a: [2, 7], s: [0, 5], f: [2, 4] },
      rings: ['m', 'f', 's'],
      card: {
        settings: ['Manual mode, so every winner matches', 'Shutter 1/250', 'Aperture f/2.8 to f/4', 'ISO 800 to 1600, from a test shot', 'Meter at about −1 if the curtain is dark', 'Single focus point on a face, never on the gap between them', 'Three pictures of every winner, because people blink'],
        shots: ['Every winner: both faces, the handshake and the certificate', 'The whole stage with the banner', 'Proud parents, teachers and friends', 'All winners together at the end'],
        say: ['“This way please!” with your free hand up beside the lens', '“A little lower, please,” if the certificate hides a face', '“And one more. Thank you, congratulations!”'],
        before: ['Get the name list in order. A friend ticks names and notes any you miss', 'Ask the emcee to wait for your hand to go down before the next name', 'Tape the spot where winners stop and face you', 'Test with a friend on stage under the real lights', 'Stand at the centre aisle and don’t block parents']
      },
      steps: [
        {
          title: 'Know the two seconds that count',
          body: '<p>Every winner does the same thing: walk up, shake hands, pause, walk off. Only one part makes a good picture, when <b>both faces</b> and the <b>certificate</b> point at you.</p><p>It lasts about two seconds, and it may not happen unless you ask. Raise your free hand beside the lens and call, “This way please!”</p>',
          set: { m: 0, a: 2, s: 2, i: 2, f: 2 }, use: ['m']
        },
        {
          title: 'Dark curtain, bright faces',
          body: '<p>The meter says 0, but the faces and the white shirt are too bright. The camera averages the whole picture, and the dark curtain tricks it.</p><p>Make the shutter one click faster so the meter reads <b>−1</b>, and look at the faces again. Then stay in manual mode, so the hundredth winner matches the first.</p>',
          diagram: 'curtains', set: { m: 2, a: 2, s: 2, i: 3, f: 3 }, use: ['s']
        },
        {
          title: 'Frame it for the page',
          body: '<p>At 50&nbsp;mm there is a lot of empty stage. At 135&nbsp;mm you cut people off. At <b>85&nbsp;mm</b> you get both people from the waist up, with the certificate.</p><p>The lines mark the <b>square</b> that the school’s Facebook photo grid shows. Keep both faces and the certificate inside it.</p><p>Leave a little space around them. An editor can crop a loose picture, but nobody can put back a missing elbow.</p>',
          set: { m: 2, a: 2, s: 2, i: 2, f: 4 }, use: ['f'], square: true
        },
        {
          title: 'Hands move faster than you think',
          body: '<p>At 1/30 the stage looks fine, but the handshake is blurred. You often notice only when you get home.</p><p>Use <b>1/250</b> on stage. Zoom in on your screen after the first winner, check the hands and eyes, and fix it before the second.</p>',
          diagram: 'curtains', set: { m: 1, a: 3, s: 5, i: 0, f: 4 }, use: ['s'], auto: ['i'], level: -1, rings: ['f', 's', 'i']
        },
        {
          title: 'Sharp curtain, soft faces',
          body: '<p>Two people stand side by side, and your focus box sits in the <b>gap</b> between them. The camera focuses on the curtain. On the small screen it looks fine, but every face is soft.</p><p>Turn the ring to put the box on <b>a face</b>. Both people are the same distance from you, so one sharp face gives you two.</p><p><b>So it doesn’t happen:</b> move the box to where the winner’s face will be before the first name is called. After the first winner, zoom in on the eyes.</p>',
          set: { m: 2, a: 2, s: 2, i: 2, f: 4, j: 0 }, use: ['j'], rings: ['j', 'f', 's']
        },
        {
          title: 'Four things that spoil the picture',
          body: '<p>Turn the ring to see each one.</p><ol class="fix-steps"><li><b>Certificate too high.</b> It hides the chin or mouth. Say, “A little lower, please.”</li><li><b>Eyes shut.</b> You can’t see it happen, so take <b>three pictures</b> of every winner.</li><li><b>Looking at each other.</b> Raise your free hand and call, “This way please!” Shoot when both faces turn.</li><li><b>Somebody in front.</b> Take one step sideways and shoot. Before the event, ask a teacher to keep the centre aisle clear.</li></ol>',
          set: { m: 0, a: 2, s: 2, i: 2, f: 3 }, use: ['m'], act: 'faults',
          moments: ['Too high', 'Eyes shut', 'Looking away', 'In front']
        },
        {
          title: 'Fix it in two seconds',
          body: '<p>The winner is proud, and the certificate is covering half their face. They are about to walk off. What do you call out?</p>',
          mood: 'high', set: { m: 2, a: 2, s: 2, i: 2, f: 3 },
          choices: [
            { say: '“Smile!”', mood: 'high', why: 'They are smiling already, but nobody can see it. Say what to change.' },
            { say: '“A little lower, please. Look here… and one more. Congratulations!”', mood: 'ready', good: true, why: 'You told them what to move and where to look. “One more” keeps them there for the second and third pictures.' },
            { say: 'Say nothing, and hope the next one is better.', mood: 'away', why: 'This winner goes up only once. Two seconds of courage gets the family a picture they’ll keep.' }
          ]
        },
        {
          title: 'Never miss a winner',
          body: '<p>When names are called too fast, you miss people. You can’t fix that with the camera, so talk to three people before it starts. Read these aloud:</p>',
          practice: true, set: { m: 2, a: 2, s: 2, i: 2, f: 3 },
          script: ['To the emcee: “Could you wait until I lower my hand before you call the next name?”', 'To the guest’s helper: “Could our guest pause and look at the camera with each winner?”', 'To the winners in the queue: “Certificate at your chest, stop, and look at me.”'],
          checks: ['There is tape on the floor where the winners stop', 'I took a test shot of a friend on that tape, under the real lights', 'I zoomed in: eyes sharp, and detail in the white shirt', 'My card has room for three pictures of every winner, and I have a spare battery', 'A friend has the name list, ticks each winner, and notes any we miss', 'I know where to find the winners afterwards, to retake any we missed'],
          done: 'If you do miss somebody, tell the teacher at once. Retake it on the stage before the guest leaves.'
        },
        {
          title: 'Your turn: the next winner',
          body: '<p>The emcee has called a name. You have one chance, and somebody left the focus box in the middle.</p>',
          set: { m: 0, a: 2, s: 4, i: 2, f: 2, j: 0 }, use: ['m', 'f', 's', 'j'], rings: ['j', 'm', 'f', 's'],
          goals: [
            { text: 'Both looking at you with the certificate', ok: function (st) { return st.m === 2; } },
            { text: 'Focus box on a face', ok: function (st) { return st.j === 1; } },
            { text: 'Waist up, nobody cut off (85 mm)', ok: function (st) { return st.f === 3; } },
            { text: 'Shutter 1/250 or faster', ok: function (st) { return st.s <= 2; } },
            { text: 'Faces not too bright: meter at −1', ok: function (st) { return ev(st) === -1; } }
          ],
          done: 'Perfect. Tick the name on your list. There are 99 more, and you’re ready for all of them.'
        }
      ]
    },
    {
      id: 'performances', title: 'Performances', group: 'assignments',
      venue: 'performance', lux: 0, place: 'hall stage, show lights', handheld: true,
      moments: ['Crossing', 'Take-off', 'Top of leap', 'Final pose'],
      limits: { a: [2, 7], s: [0, 6], f: [2, 4] },
      rings: ['m', 's', 'i'],
      card: {
        settings: ['Dance and martial arts: 1/500, f/2.8, ISO 3200 or more', 'Band, choir and singers: 1/125 to 1/250, ISO 800 to 1600', 'Manual mode and a fixed white balance, about 5200', 'Spotlight on: lower the ISO until white costumes show detail', 'Flash off, silent shutter, screen folded in', 'Single focus point on a performer, and burst mode for leaps and kicks'],
        shots: ['The whole stage, with everyone in position', 'One performer, face and hands', 'The conductor or leader', 'The final pose, then the bow', 'The audience clapping', 'Backstage: nerves, costumes, tuning up'],
        say: ['“Good afternoon, I’m from the photo team. May I shoot your rehearsal?”', '“Where is the best place to stand so I’m not in anyone’s way?”', '“When is the big moment, and which side does it face?”', '“That was great. Can I get everyone together before you change?”'],
        before: ['Go to the rehearsal. You can move around, and you learn when the leap comes', 'Ask for the programme and mark the big moments, with what comes just before', 'Test shot under the show lights: zoom in and look for dark stripes', 'Pick a side aisle or the back, and stay low', 'Change places only during applause']
      },
      steps: [
        {
          title: 'Stop the dance',
          body: '<p>The stage looks bright, but dancers cover about 10&nbsp;cm in 1/30 of a second, so everything smears.</p><p>Turn the shutter to <b>1/500</b>. The camera raises the ISO to 3200 to pay for it. That’s normal for dance, and for martial arts and cheerleading too.</p>',
          diagram: 'curtains', set: { m: 0, a: 2, s: 5, i: 1 }, use: ['s'], auto: ['i']
        },
        {
          title: 'Press at the top',
          body: '<p>What goes up must stop before it comes down. For an instant at the <b>top of a leap</b> the dancer is almost still, and the pose is at its best.</p><p>The shutter here is only 1/60, yet that moment is sharp. The same is true of a kick at full stretch. Listen to the music: the big move usually lands on the beat, so press just <b>before</b> it.</p>',
          set: { m: 0, a: 2, s: 4, i: 2 }, use: ['m']
        },
        {
          title: 'Wait for the light',
          body: '<p>Show lights keep changing. Red is the hardest: faces lose their detail, and editing can’t bring it back. Blue hides expressions too.</p><p>You can’t choose the light, but you can wait for it. Shoot faces when it turns <b>white</b>. When it comes from <b>behind</b>, go for a silhouette. Fix your white balance, because auto will chase every colour.</p>',
          set: { m: 2, a: 2, s: 1, i: 5, l: 1 }, use: ['l'], rings: ['l', 's', 'i']
        },
        {
          title: 'Wide, middle, close',
          body: '<p>One performance needs three pictures. <b>Wide</b> at 50&nbsp;mm shows the formation. At <b>85&nbsp;mm</b> you see the dancer and the friends around them. <b>Close</b> at 135&nbsp;mm shows the expression.</p><p>The lines mark Facebook’s square. The wide shot loses the dancers at the ends, so put the close one first in the post.</p>',
          set: { m: 2, a: 2, s: 1, i: 5, f: 2 }, use: ['f'], rings: ['f', 's', 'i'], square: true
        },
        {
          title: 'Band and choir',
          body: '<p>Musicians move less than dancers. At <b>1/125 to 1/250</b> they are sharp, and a lower ISO gives you a cleaner picture.</p><p>The hard part is faces. Players spend most of a piece reading. Watch the <b>conductor</b>: when the arms go up for the big finish, heads and instruments come up too. Then move until no music stand hides a face.</p>',
          diagram: 'sensor', act: 'band', moments: ['Between songs', 'Eyes on score', 'Big finish'],
          set: { m: 1, a: 2, s: 0, i: 6 }, use: ['m', 's'], auto: ['i']
        },
        {
          title: 'White faces in a spotlight',
          body: '<p>One spotlight, and the rest of the stage is black. The camera measures the <b>whole picture</b>, finds it dark, and makes everything brighter. Faces and white costumes lose all their detail.</p><p>Turn the ring so it measures <b>the face</b>. The ISO comes down two stops and the dancers appear. The stage goes dark, and it should: that’s how it looked.</p><p><b>So it doesn’t happen:</b> use M. When a spotlight comes on, lower the ISO until you can see the folds in a white costume.</p>',
          set: { m: 3, a: 2, s: 1, i: 5, f: 3, t: 2 }, use: ['n'], auto: ['i'], rings: ['n', 's', 'i']
        },
        {
          title: 'Four things that spoil the picture',
          body: '<p>Turn the ring to see each one.</p><ol class="fix-steps"><li><b>Dark stripes.</b> The stage lights flicker, and silent mode records it. Try 1/100 if nobody is jumping, or ask if you may switch silent mode off.</li><li><b>Feet cut off.</b> Dancers jump and reach. Zoom out a little and leave space all round.</li><li><b>Wrong focus.</b> The camera chose the heads in front of you. Use single-point and put the box on a dancer.</li><li><b>Too late.</b> If you press when you see the leap, you get the landing. Start the burst <b>just before</b> the beat.</li></ol>',
          set: { m: 0, a: 2, s: 1, i: 5 }, use: ['m'], rings: ['m', 's', 'i'], act: 'faults',
          moments: ['Stripes', 'Feet cut off', 'Wrong focus', 'Too late']
        },
        {
          title: 'Get your place before the show',
          body: '<p>This is the view if you arrive when the lights go down. You need a clear line to the stage, without blocking anyone. How do you get it?</p>',
          mood: 'blocked', set: { m: 2, a: 2, s: 1, i: 5 },
          choices: [
            { say: 'Stand up in front of the first row when the big moment comes.', mood: 'blocked', why: 'Now the parents behind you see your back, and so does their video. No picture is worth that.' },
            { say: 'At the rehearsal, ask the teacher in charge: “Good afternoon, I’m from the photo team. Where may I stand so I’m not in anyone’s way?”', mood: 'clear', good: true, why: 'You said who you are, what you need, and that you care about the audience. Teachers nearly always say yes, and often tell you when the big moment is.' },
            { say: 'Hold the camera high above the heads and hope.', mood: 'blocked', why: 'You can’t frame or hold steady like that, and your screen shines in people’s eyes.' }
          ]
        },
        {
          title: 'Your screen is shining',
          body: '<p>The hall is dark and your screen is on full brightness. A teacher leans over and whispers, “That light is very distracting.” What do you do?</p>',
          mood: 'glow', set: { m: 3, a: 2, s: 1, i: 5 },
          choices: [
            { say: 'Whisper “Sorry,” fold the screen in, and use the viewfinder.', mood: 'clear', good: true, why: 'Quick, polite, and you keep shooting. Next time, do it before the lights go down.' },
            { say: 'Explain that you’re the official photographer.', mood: 'glow', why: 'They still can’t see the show, and now you’re talking as well. Fix the light first.' },
            { say: 'Pack up and go home.', mood: 'glow', why: 'Nobody asked you to leave. They asked you to turn off a light, and the dancers still need their pictures.' }
          ]
        },
        {
          title: 'Solve it at the rehearsal',
          body: '<p>Almost every problem here can be found at the rehearsal, when nobody minds. Find the teacher in charge and read these aloud:</p>',
          practice: true, set: { m: 2, a: 2, s: 1, i: 5 },
          script: ['“When is the big moment, and which side does it face?”', '“Are there any spotlights, blackouts or smoke?”', '“May I use the normal shutter during the music? It makes a small click.”'],
          checks: ['I wrote the big moments on my programme, with the song and what comes just before', 'I took a test shot under the real show lights, and zoomed in to look for stripes', 'I can see detail in the white costumes, and I wrote down the ISO', 'Flash off, sounds off, screen folded in or turned down', 'AF-C, single-point and fast burst, tested on somebody jumping', 'Another photographer covers the other side, so we don’t take the same picture'],
          done: 'You know the show now. On the day, get ready one beat early every time.'
        },
        {
          title: 'Your turn: the poster photo',
          body: '<p>Next year’s poster needs one picture of the dance, with faces people will recognise. There’s a spotlight on the dancers, and the camera sets the ISO for you.</p>',
          set: { m: 0, a: 2, s: 5, i: 1, l: 1, t: 2 }, use: ['m', 'n', 'l', 's'], auto: ['i'], rings: ['m', 'n', 'l', 's'],
          goals: [
            { text: 'Top of the leap, or the final pose', ok: function (st) { return st.m >= 2; } },
            { text: 'Faces in white light', ok: function (st) { return st.l === 0; } },
            { text: 'Measured on the face, so it isn’t too bright', ok: function (st) { return st.n === 1; } },
            { text: 'Shutter 1/500 or faster', ok: function (st) { return st.s <= 1; } }
          ],
          done: 'That’s your poster. Show the dancers the picture afterwards, and they’ll welcome you at the next rehearsal.'
        }
      ]
    },
    {
      id: 'groups', title: 'Group photos', group: 'assignments',
      venue: 'group', lux: 0, place: 'school hall, on a tripod',
      moments: ['Shot 1', 'Shot 2', 'Shot 3', 'Shot 4'], momentName: 'Take',
      limits: { a: [2, 7], s: [2, 6] },
      rings: ['g', 'a', 'm'],
      card: {
        settings: ['Tripod, lens about 35 mm', 'Aperture f/5.6 to f/8', 'Shutter 1/60 to 1/125', 'ISO as needed, 1600 to 6400 in a hall', 'Focus on the middle row', 'Faces dark? Raise the ISO until they look right'],
        shots: ['At least five takes of every group', 'One formal, one waving or cheering', 'The VIPs alone, while everyone is in place', 'One wide view with the whole hall', 'On trips: faces in even light, with the landmark above them'],
        say: ['“Good morning everyone! Photo team here. Eyes on me, please.”', '“Tallest at the back. Front row, please sit.”', '“If you can’t see my camera, it can’t see you.”', '“Look at this camera first, please. Then I’ll step aside for the phones.”', '“Chins up, big smiles. Three, two, one!”', '“Two more, stay there. And done. Thank you!”'],
        before: ['Set out chairs and benches before the group arrives', 'Choose a plain background, with windows behind you, not behind them', 'Clear bags and bottles off the floor', 'Check each bench is steady', 'Very large group: shoot from the stage or a balcony', 'Know the number of people, and who sits in the centre', 'Count the faces on your screen before anybody leaves']
      },
      steps: [
        {
          title: 'If you can’t see them, the camera can’t',
          body: '<p>In a crowd, faces hide behind heads. In one long line everyone is tiny. <b>Rows at different heights</b> let you stand closer and see every face.</p><p>Sit the front row on chairs, stand the second row on the floor and put the third on a bench. Place the people behind in the gaps between those in front.</p><p>The lines mark the square that Facebook’s photo grid shows. A long line loses both ends.</p><p>Whole cohort in the hall? Shoot from the <b>stage</b>, so you look down on the back rows.</p>',
          set: { g: 0, a: 5, s: 3, i: 6, f: 1, o: 1, m: 3 }, use: ['g'], square: true
        },
        {
          title: 'Keep all three rows sharp',
          body: '<p>You have zoomed in to check the faces, as you should on the day. The diagram shows which rows will look sharp in a large print.</p><p>Focused on the front row at f/2.8, the back rows miss out. Focus on the <b>middle row</b> and use <b>f/5.6 to f/8</b>. The camera raises the ISO to pay for it. f/4 only just works, and people lean and shuffle, so give yourself room.</p>',
          diagram: 'rows', set: { g: 2, a: 2, s: 3, i: 3, f: 1, o: 0, m: 3 }, use: ['o', 'a'], auto: ['i', 's'], rings: ['o', 'a', 'i'], view: [0.5, 0.27, 0.3]
        },
        {
          title: 'Somebody always blinks',
          body: '<p>Look closely at each take. Someone’s eyes are shut, someone is chatting, someone is looking at a friend.</p><p>The bigger the group, the more takes you need. For 20 people take <b>at least five</b>. Say “two more, stay there” so nobody walks off after the first click.</p>',
          set: { g: 2, a: 5, s: 3, i: 6, f: 1, o: 1, m: 0 }, use: ['m'], view: [0.5, 0.32, 0.78]
        },
        {
          title: 'Bright windows, dark faces',
          body: '<p>The doors behind the group are open and it’s sunny outside. The camera averages the whole picture, so the windows look fine and every face is dark.</p><p>Best fix: <b>turn the whole group round</b>, so the windows are behind <b>you</b> and light their faces. You can also close the doors or curtains.</p><p>If you can’t move anybody, turn the ring to <b>The face</b>. The ISO goes up two stops, and the windows turn white. That’s all right. People look at faces.</p>',
          set: { g: 2, a: 4, s: 3, i: 3, f: 1, o: 1, m: 3, t: 0, n: 0, lux: 2 }, use: ['n'], auto: ['i'], rings: ['n', 'a', 'i']
        },
        {
          title: 'Four things that spoil the picture',
          body: '<p>Turn the ring to see each one.</p><ol class="fix-steps"><li><b>Ends cut off.</b> Step back until there is space for one more person on each side. Don’t just zoom wider up close, because that stretches the people at the ends.</li><li><b>Looking everywhere.</b> Parents and friends are taking pictures too, so everyone looks at a different camera. Ask for all eyes on yours first.</li><li><b>Bags in front.</b> Check the floor before you check the faces. Move bags and bottles out of the picture.</li><li><b>Big gaps.</b> Say, “Shoulder to shoulder, please. Everyone move towards the middle.” The faces get bigger too.</li></ol>',
          set: { g: 2, a: 5, s: 3, i: 6, f: 1, o: 1, m: 0 }, use: ['m'], act: 'faults',
          moments: ['Ends cut off', 'Looking away', 'Bags in front', 'Big gaps']
        },
        {
          title: 'Five cameras, one group',
          body: '<p>Three parents and a teacher are holding up phones beside you. The group doesn’t know where to look. What do you say?</p>',
          mood: 'phones', set: { g: 2, a: 5, s: 3, i: 6, f: 1, o: 1, m: 3 },
          choices: [
            { say: 'Take lots of pictures and hope that everyone looks at you in one of them.', mood: 'phones', why: 'With 19 people and five cameras, that almost never happens. One sentence does more than fifty pictures.' },
            { say: '“Can you all stop taking photos? I’m the official photographer.”', mood: 'cross', why: 'They want a memory too. Now they feel told off, and it shows on everyone’s faces.' },
            { say: 'Hand up beside your lens: “Everyone, look at this camera first, please. Then I’ll step aside for the phones.”', mood: 'ready', good: true, why: 'Everyone knows where to look, and the parents know their turn is coming. Keep your promise, and step aside when you’ve finished.' }
          ]
        },
        {
          title: 'Solve it before they arrive',
          body: '<p>Once 20 people are standing there, you have about two minutes before they get restless. Do the slow jobs first. Read these aloud:</p>',
          practice: true, set: { g: 2, a: 5, s: 3, i: 6, f: 1, o: 1, m: 3 },
          script: ['To the teacher: “How many people are coming, and who sits in the centre?”', 'To the teacher: “May we have the windows behind the camera, so the faces are bright?”', 'To your partner: “Please check the rows for hidden faces while I check the camera.”'],
          checks: ['Chairs and benches are out, and each bench is steady', 'The windows are behind me, not behind the group', 'The floor in front is clear, and the background is plain', 'I put a friend in the front row and another in the back, took a test shot, and zoomed in on both faces', 'There is space for one more person at each end', 'I know how many faces to count before anybody leaves'],
          done: 'Before you let them go, count the faces on your screen. If one is missing or has closed eyes, say, “Stay there, one more please.”'
        },
        {
          title: 'Your turn: the yearbook photo',
          body: '<p>The student leaders have arrived, and the benches can’t be moved away from the bright windows. Arrange the group, set the camera and choose the take to send to the yearbook. You are focused on the middle row.</p>',
          set: { g: 0, a: 2, s: 3, i: 1, f: 1, o: 1, m: 0, t: 0, n: 0, lux: 2 }, use: ['g', 'n', 'a', 'm'], auto: ['i', 's'], rings: ['g', 'n', 'a', 'm'], square: true,
          goals: [
            { text: 'Every face visible', ok: function (st) { return st.g === 2; } },
            { text: 'Measured on the face, so nobody is dark', ok: function (st) { return st.n === 1; } },
            { text: 'All rows sharp, f/5.6 to f/8', ok: function (st) { return st.a >= 4 && st.a <= 5 && rowsSharp(st); } },
            { text: 'Everyone looking, eyes open', ok: function (st) { return st.m === 3; } }
          ],
          done: 'Ready for the yearbook. Settings are the easy half. Next, practise getting 20 people to do what you need.'
        }
      ]
    },
    {
      id: 'trips', title: 'Trip photos', group: 'assignments',
      venue: 'trip', lux: 6, place: 'town square, sunny', handheld: true,
      moments: ['Walker', 'Chatting', 'All ready'],
      limits: { a: [2, 6], s: [0, 5] },
      rings: ['b', 'v', 'm'],
      card: {
        settings: ['Group and landmark: about 35 mm, f/8', 'Shutter 1/125 or faster', 'Outdoors ISO 100 to 400, museums ISO 1600 or more', 'On a phone: tap a face, then slide to brighten', 'Wipe the lens first, especially on a phone'],
        shots: ['Everyone with the landmark', 'Two or three friends looking at something, not at you', 'Hands at work: cooking, drawing, making', 'A guide or host explaining', 'A detail that says where you are: a sign, food, a ticket', 'Banner held low in the front row, so it covers no faces'],
        say: ['“Team, over here by the wall, please! Two rows. This takes one minute.”', '“Bags behind me. Front row, please kneel.”', '“Excuse me, could we have ten seconds for a group photo? Thank you so much!”', '“Last one. Check that you have everything with you.”'],
        before: ['Choose the spot before you call the group', 'Keep off roads, steps and narrow paths', 'Ask whether photos are allowed, especially in museums and places of worship', 'Ask before photographing people you meet', 'Post after the group has left, not while you are still there']
      },
      steps: [
        {
          title: 'Look for the light first',
          body: '<p>The view is lovely, but the sun is <b>behind</b> the group, so every face is dark. This is the most common problem in trip photos.</p><p>Try the other places to stand. In full sun everyone squints. Under a tree, spots of light land on their faces. In <b>open shade</b>, beside a building or under a covered walkway, the light is soft and even.</p>',
          set: { b: 0, v: 2, m: 2, a: 5, s: 3, i: 0 }, use: ['b']
        },
        {
          title: 'When you can’t move',
          body: '<p>Sometimes the sun is behind them and there is no other place. The meter reads 0, but it is measuring the bright sky.</p><p>Slow the shutter by two clicks, to <b>+2</b>. The faces come back and the sky goes white. That’s a fair trade, because people matter more than sky. On a phone, tap a face and slide up.</p>',
          diagram: 'curtains', set: { b: 0, v: 2, m: 2, a: 3, s: 1, i: 0 }, use: ['s'], rings: ['s', 'a', 'i']
        },
        {
          title: 'Give the landmark its own space',
          body: '<p>Too close, the group hides the building. Straight on, the tower grows out of somebody’s head.</p><p><b>Step back</b>, then move to the <b>left</b> until the tower stands clear beside the group. The lines mark Facebook’s square, so keep both the people and the tower inside it.</p>',
          set: { b: 3, v: 0, m: 2, a: 5, s: 3, i: 0 }, use: ['v'], square: true
        },
        {
          title: 'People and place, both sharp',
          body: '<p>You have zoomed in to check. At f/2.8 the group is sharp but the clock is slightly soft, which is good for a portrait but not for “we were here”.</p><p>Use <b>f/8</b> to hold both. In daylight there is plenty of light to spare.</p>',
          diagram: 'iris', set: { b: 3, v: 2, m: 2, a: 2, s: 0, i: 0, f: 2 }, use: ['a'], auto: ['s'], rings: ['a', 's', 'i'], view: [0.35, 0.275, 0.62]
        },
        {
          title: 'Gather the group in public',
          body: '<p>Everyone has wandered off, the bus leaves in ten minutes and strangers are watching. It feels harder than the school hall, but the job is the same: know the next thing to say.</p>',
          mood: 'scatter', set: { b: 3, v: 2, a: 5, s: 3, i: 0 },
          choices: [
            { say: 'Call everyone to the middle of the square, then look for a good spot.', mood: 'path', why: 'Now they wait while you think, and they are blocking the way for everybody else. Choose the spot first, while they are still wandering.' },
            { say: 'Pick a shady spot at the side. Stand there, hand up: “Team, over here by the wall, please! Two rows. This takes one minute.”', mood: 'ready', good: true, why: 'You planned first, then said who, where and how long. “One minute” is the magic part: people cooperate when they know it will be quick.' },
            { say: 'Ask the teacher to gather everyone for you.', mood: 'scatter', why: 'Tell the teacher your plan, because safety comes first. But this is your photo. Try it yourself, with the teacher beside you if the place is busy.' }
          ]
        },
        {
          title: 'Someone is in the way',
          body: '<p>The group is ready, and a visitor stops right in front of your camera. They haven’t noticed you.</p>',
          mood: 'walker', set: { b: 3, v: 2, a: 5, s: 3, i: 0 },
          choices: [
            { say: 'Smile: “Excuse me, could we have ten seconds for a group photo? Thank you so much!”', mood: 'ready', good: true, why: 'Friendly, specific and short. Most people step aside and smile. Say thank you again afterwards. You are wearing the school’s name.' },
            { say: '“Hey, you’re in our photo.”', mood: 'walker', why: 'It’s true, but it sounds like a complaint. The square belongs to them as much as to you.' },
            { say: 'Say nothing, sigh and wait.', mood: 'walker', why: 'For somebody walking through, waiting is right. But this person has stopped, your group is losing its smiles, and a kind question takes five seconds.' }
          ]
        },
        {
          title: 'Your turn: we were here',
          body: '<p>One photo will go on the school’s page for the whole trip. Choose where the group stands, where you stand and when to press.</p>',
          set: { b: 0, v: 1, m: 0, a: 5, s: 3, i: 0 }, use: ['b', 'v', 'm'], square: true,
          goals: [
            { text: 'Soft, even light on every face', ok: function (st) { return st.b === 3; } },
            { text: 'Landmark clear, beside the group', ok: function (st) { return st.v === 2; } },
            { text: 'Nobody in the way, everyone looking', ok: function (st) { return st.m === 2; } }
          ],
          done: 'That’s the one. Count heads, pick up the bags and thank the group. Post it once you’ve all moved on.'
        }
      ]
    },
    {
      id: 'activities', title: 'Hands-on', group: 'assignments',
      venue: 'table', lux: 1, place: 'workroom, window light', handheld: true,
      moments: ['Posing', 'Heads down', 'Sharing'],
      limits: { a: [2, 5], s: [1, 6], f: [1, 3] },
      rings: ['e', 'm', 's'],
      card: {
        settings: ['One person: f/2.8', 'The whole table: f/5.6', 'Shutter 1/125, or 1/250 for stirring and hammering', 'ISO 400 to 1600 near a window', 'Flash off: it shines on plastic, plates and glasses'],
        shots: ['Faces and hands in the same picture', 'Hands only, close up', 'From straight above, showing the materials', 'Somebody helping a friend', 'The finished work, held by the person who made it', 'The teacher or guide joining in'],
        say: ['“Hi, I’m from the photo team. Please carry on, I’ll be here for ten minutes.”', '“What are you making?”', '“Could you show your friend how you did that?”', '“May I move this bottle for a moment? I’ll put it back.”'],
        before: ['Ask the teacher when the most interesting part happens', 'Clear bottles, phones and bags before you shoot', 'Check that goggles, gloves and aprons are worn properly', 'Keep names, marks and phone screens out of the picture', 'Never lean over hot pans, blades or chemicals']
      },
      steps: [
        {
          title: 'Come down to the table',
          body: '<p>Standing up, you photograph the tops of heads. This is why many activity photos look dull.</p><p>Bend your knees until the camera is at <b>table height</b>, level with their eyes. Now you see faces and hands together. Straight from <b>above</b> is useful too, for showing the materials.</p>',
          set: { e: 0, m: 2, u: 1, a: 3, s: 3, i: 3 }, use: ['e'], rings: ['e', 'm', 's']
        },
        {
          title: 'Clear the table',
          body: '<p>You are at the right height, but a water bottle is now taller than the student behind it. Bottles, bags, tissues and phones collect on every table.</p><p>Ask first, then <b>tidy</b> for ten seconds. Keep what belongs to the activity, such as paint, paper and the lantern. Look for names and phone screens too, because they shouldn’t be published.</p>',
          set: { e: 1, m: 2, u: 0, a: 3, s: 3, i: 3 }, use: ['u'], rings: ['u', 'e', 's']
        },
        {
          title: 'Wait for the sharing',
          body: '<p>When they pose, the work stops. When everyone’s head is down, there’s no expression.</p><p>Wait for the moment between: somebody looks up to laugh, help or show. The hands are still busy and the faces are alive. It comes every minute or so, if you stay.</p>',
          set: { e: 1, m: 0, u: 1, a: 3, s: 3, i: 3 }, use: ['m']
        },
        {
          title: 'Faces are still, hands aren’t',
          body: '<p>At 1/30 the faces are sharp and the hands are a blur. On your small screen you may not notice.</p><p>Use <b>1/125</b> or faster for drawing and cutting, and 1/250 for stirring or hammering. Zoom in on the <b>hands</b> to check.</p>',
          diagram: 'curtains', set: { e: 1, m: 2, u: 1, a: 3, s: 5, i: 1 }, use: ['s'], auto: ['i'], rings: ['s', 'a', 'i']
        },
        {
          title: 'One student, or the whole team?',
          body: '<p>At f/2.8 the student in the middle is sharp, the friends beside are a little soft and the bookshelf blurs. Use it to tell one person’s story.</p><p>At <b>f/5.6</b> the whole table is clear, which shows teamwork. Choose before you shoot. The camera raises the ISO as the hole gets smaller.</p>',
          diagram: 'iris', set: { e: 1, m: 2, u: 1, a: 2, s: 2, i: 3, f: 2 }, use: ['a'], auto: ['i', 's'], rings: ['a', 's', 'i']
        },
        {
          title: 'Say hello, then disappear',
          body: '<p>You walk up to the table and everybody stiffens. What do you say to get natural pictures?</p>',
          mood: 'stiff', set: { e: 1, u: 1, a: 3, s: 3, i: 3 },
          choices: [
            { say: '“Everyone look here and smile!”', mood: 'pose', why: 'You have a nice group photo, but nobody is making anything. Save it for the end.' },
            { say: '“Hi, I’m from the photo team. Please carry on, I’ll be here for ten minutes.”', mood: 'sharing', good: true, why: 'They know who you are and what to do. The first few pictures will still be stiff. After two or three minutes they forget you.' },
            { say: 'Say nothing and push the lens in close.', mood: 'stiff', why: 'People feel watched when they don’t know why you’re there. A short hello is kinder, and the pictures are better.' }
          ]
        },
        {
          title: 'When nobody looks up',
          body: '<p>The table is busy and silent. Every head is down. You can help the moment along without faking it. What do you say?</p>',
          mood: 'heads', set: { e: 1, u: 1, a: 3, s: 3, i: 3 },
          choices: [
            { say: '“Could you show your friend how you did that?”', mood: 'sharing', good: true, why: 'You gave them something real to do together. They look up, talk and use their hands, and you only have to press the button.' },
            { say: '“Pretend to be talking.”', mood: 'stiff', why: 'Pretending looks like pretending. Ask for something real, and the expressions will be real too.' },
            { say: '“Can you all look up?”', mood: 'pose', why: 'They look up at you, so the hands stop. You want them to look at each other, or at the work.' }
          ]
        },
        {
          title: 'Your turn: the workshop photo',
          body: '<p>The school page needs one picture that shows what students did and how it felt. The camera sets the ISO for you.</p>',
          set: { e: 0, m: 1, u: 1, a: 3, s: 5, i: 1 }, use: ['e', 'm', 's'], auto: ['i'],
          goals: [
            { text: 'Camera at table height', ok: function (st) { return st.e === 1; } },
            { text: 'Hands busy and faces alive', ok: function (st) { return st.m === 2; } },
            { text: 'Hands sharp: 1/125 or faster', ok: function (st) { return st.s <= 3; } }
          ],
          done: 'You can almost hear that table. Now ask what they made, so the caption is right.'
        }
      ]
    },
    {
      id: 'charge', title: 'Take charge', group: 'assignments',
      venue: 'group', lux: 0, place: 'school hall, on a tripod', rings: [],
      card: {
        settings: ['Feet apart, shoulders back, chin up', 'One hand up high until they look', 'Speak to the back wall, slowly', 'One instruction at a time, then wait'],
        shots: ['1. Greet: who you are', '2. Arrange: rows, then gaps', '3. Check: every face, hands, collars', '4. Count: three, two, one', '5. Repeat: at least five takes', '6. Thank: let them go'],
        say: ['“Good morning everyone! Photo team here. Eyes on me, please.”', '“Tallest at the back. Front row, please sit.”', '“Second row, one step to your left. Perfect.”', '“Sir, may I have you in the centre, please?”', '“Chins up, big smiles. Three, two, one!”', '“And done. Thank you, everyone!”'],
        before: ['Work in pairs: one speaks, one shoots', 'Say the script aloud three times', 'Know one teacher who will help if the group won’t settle']
      },
      steps: [
        {
          title: 'You’re in charge for two minutes',
          body: '<p>Seventeen students and two teachers are chatting. They aren’t being rude. They are waiting for someone to tell them what to do, and for the next two minutes that’s <b>you</b>.</p><p>You don’t have to feel confident. You only need to know the next thing to say. What do you do first?</p>',
          mood: 'chat',
          choices: [
            { say: 'Stand at the side and wait until they notice you.', mood: 'chat', why: 'They won’t notice. From the side you look like part of the crowd, and every minute makes it harder to begin.' },
            { say: 'Start taking photos and hope they get into place.', mood: 'chat', why: 'You will get twenty pictures of people talking. A group needs to be told when the photo has started.' },
            { say: 'Walk to the front centre, feet apart, and put one hand up high.', mood: 'attention', good: true, why: 'Standing still in the middle tells people something is about to happen. A raised hand is easier to see than a small voice is to hear.' }
          ]
        },
        {
          title: 'Your first sentence',
          body: '<p>You are in front and a few people are looking. Your first sentence sets the tone. Say it slowly, to the back wall, and then <b>stop and wait</b>.</p><p>Which one works?</p>',
          mood: 'chat',
          choices: [
            { say: '“Good morning everyone! Photo team here. Eyes on me, please.”', mood: 'attention', good: true, why: 'A greeting, who you are, and one clear request. It’s friendly and it’s still an instruction.' },
            { say: '“Um, sorry, excuse me, can I just maybe take a photo?”', mood: 'chat', why: 'You have nothing to apologise for. “Sorry”, “just” and “maybe” tell people they can ignore you.' },
            { say: '“OI! QUIET! Everybody shut up!”', mood: 'cross', why: 'They heard you, but look at their faces. You want smiles in a minute, and there are teachers in the group.' }
          ]
        },
        {
          title: 'One instruction at a time',
          body: '<p>You have their attention. Now they need to become three rows.</p>',
          mood: 'attention',
          choices: [
            { say: '“Can everyone arrange yourselves nicely?”', mood: 'chat', why: 'Nobody knows what “nicely” means, so they talk about it. Vague instructions lose the group.' },
            { say: '“Tallest students, stand on the bench at the back.” Wait. “Next row, stand in front of them.” Wait. “Front row, please sit.”', mood: 'gap', good: true, why: 'Who, then where, then a pause while they do it. You nearly have a photo. Two faces are still hidden.' },
            { say: '“Tall ones back, short ones front, teachers in the middle, ties straight, bags away, look here, smile!”', mood: 'chat', why: 'Every part is right, but people remember only one thing at a time. Say one, wait, then say the next.' }
          ]
        },
        {
          title: 'Fix a problem kindly',
          body: '<p>Two people are hidden behind others. Look along each row from left to right and find them. How do you fix it?</p>',
          mood: 'gap',
          choices: [
            { say: '“You, the big one, you’re blocking everybody.”', mood: 'cross', why: 'Never comment on anyone’s body. Now one person is hurt and the rest are uncomfortable.' },
            { say: '“If you can’t see my camera, it can’t see you. Second row, one small step to your left. Perfect, thank you.”', mood: 'ready', good: true, why: 'You gave a rule they can check for themselves, a direction, and a thank-you. Use their left, not yours, and point as you say it.' },
            { say: 'Say nothing and take the photo.', mood: 'gap', why: 'It feels easier now, but two people will be missing from the yearbook. Ten seconds of speaking up saves that.' }
          ]
        },
        {
          title: 'Directing teachers and guests',
          body: '<p>The principal is standing at the end of the row and should be in the centre. Many students freeze here. Adults expect to be directed for a photo, and they are usually glad when someone does it clearly.</p>',
          mood: 'stiff',
          choices: [
            { say: 'Step forward, open hand towards the centre seat: “Good morning. May I have you in the centre, please? Thank you.”', mood: 'ready', good: true, why: 'Greeting, request, thanks. Gesture with an open hand rather than pointing, and never move anyone by touching them.' },
            { say: 'Whisper to a friend that the principal is in the wrong place.', mood: 'stiff', why: 'The principal can’t hear you and would want to know. Being polite doesn’t mean being silent.' },
            { say: '“Move to the middle.”', mood: 'stiff', why: 'It’s clear, but too blunt for a guest or a teacher. Add a title and a “please”, and it becomes confident and polite.' }
          ]
        },
        {
          title: 'The countdown',
          body: '<p>Everyone is in place, but they look like a passport photo. What do you say before you press the button?</p>',
          mood: 'stiff',
          choices: [
            { say: 'Press the button without warning.', mood: 'stiff', why: 'Half of them weren’t ready. People need to know exactly when to hold still.' },
            { say: '“Hold it… hold it… wait, I’m fixing something… hold it…”', mood: 'stiff', why: 'Smiles fade after about three seconds. Set up the camera first, and ask for the smile last.' },
            { say: '“You all look great. Chins up, big smiles. Three, two, one!” Then: “Two more, stay there!”', mood: 'ready', good: true, why: 'Praise relaxes people, the count gets everyone ready together, and “stay there” buys you the extra takes.' }
          ]
        },
        {
          title: 'Now say it out loud',
          body: '<p>Reading it isn’t practice. Stand up, put this screen across the room, and say it to the far wall. Do it three times, then swap with a partner. Tick each box only when your partner agrees.</p>',
          mood: 'ready',
          script: ['Good morning everyone! Photo team here. Eyes on me, please.', 'Tallest at the back. Front row, please sit.', 'If you can’t see my camera, it can’t see you.', 'Chins up, big smiles. Three, two, one!', 'Two more, stay there. And done. Thank you, everyone!'],
          checks: ['I stood still, feet apart, in the centre', 'My partner heard every word from across the room', 'I paused after each instruction', 'I didn’t say “sorry”, “um” or “just”', 'I smiled and said thank you'],
          done: 'You’ve done it once, so next time will be easier. Print the pocket card and take it with you.'
        }
      ]
    }
  ];

  /* One line linking each camera skill to the school assignments: lesson, step, text. */
  const AT_SCHOOL = [
    ['aperture', 3, 'use a wide aperture on <a href="#/sports/3">sports day</a> to hide a messy background.'],
    ['aperture', 4, 'use f/5.6 to f/8 for <a href="#/groups/2">group photos</a>, so the back row is as sharp as the front.'],
    ['shutter', 1, 'this is the setting for <a href="#/sports/1">runners, jumpers and relay handovers</a>.'],
    ['shutter', 2, 'smear a runner’s background on purpose with <a href="#/sports/4">panning</a>.'],
    ['shutter', 4, 'this is why photos from the back of the <a href="#/assembly/2">hall</a> come out soft, and why <a href="#/performances/1">dance</a> needs 1/500.'],
    ['iso', 1, 'you will do this every time you walk from the field into the <a href="#/assembly/1">hall</a>.'],
    ['iso', 5, 'a grainy <a href="#/campfire/2">campfire</a> photo gets printed. A blurred one doesn’t.'],
    ['focal', 3, 'step back and zoom in for portraits, and the school building behind looks larger.'],
    ['focal', 4, 'this is how to separate a <a href="#/prizes/3">prize winner</a> from a busy stage.'],
    ['depth', 1, 'in a group photo, all the rows must fit inside this zone. See <a href="#/groups/2">group photos</a>.'],
    ['depth', 4, 'a trophy in focus with the winner soft behind it makes a good social media post.'],
    ['light', 1, 'for outdoor portraits, turn your subject until the light comes from one side.'],
    ['light', 2, 'on <a href="#/trips/1">trips</a>, don’t line a group up with the bright sky or a window behind them, or every face goes dark.'],
    ['light', 3, 'at midday on sports day, move people into open shade for portraits.'],
    ['light', 5, 'set it to about 4000 for warm <a href="#/assembly/3">hall lights</a>, but leave it near 5200 at a <a href="#/campfire/3">campfire</a>.'],
    ['composition', 2, 'publications often need space for a headline, so take one version with empty space on one side.'],
    ['composition', 3, 'check for flagpoles, fans and exit signs growing out of people’s heads.'],
    ['composition', 5, 'stage edges and banners show a tilt at once. Level the camera before the ceremony.']
  ];
  LESSONS.forEach(function (l) { l.group = 'skills'; });
  AT_SCHOOL.forEach(function (j) {
    const l = LESSONS.find(function (x) { return x.id === j[0]; });
    l.steps[j[1]].body += '<p class="job"><b>At school:</b> ' + j[2] + '</p>';
  });
  LESSONS.unshift.apply(LESSONS, ASSIGNMENTS);

  window.PhotoAssignments = { rowZone: rowZone };
})();
