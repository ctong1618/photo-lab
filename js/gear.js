/* The club's camera and lenses. Everything on kit.html, and the "On your Nikon" notes
 * beside the lessons, comes from here.
 *
 * Camera facts: Nikon Z5 II Reference Guide, at default settings.
 * Lens facts: Tamron's specification pages for Nikon Z, plus published reviews for where
 * the rings and switches are. If the club changes a button's job, change it here too.
 *
 * To add a lens: add it to LENSES, then use it in JOBS, LENS_QUIZ and the assignments.
 * Aperture, shutter and ISO are stop numbers, as in lessons.js (a: 2 is f/2.8, s: 3 is 1/125, iso: 3 is ISO 800).
 */
(function () {
  'use strict';

  const CONTROLS = {
    main: { name: 'Back dial', where: 'under your thumb', does: 'Changes the <b>shutter speed</b> in M and S. Nikon calls it the main command dial.', when: 'Sports day: 1/1000 for the runner. Assembly: back down to 1/125.' },
    sub: { name: 'Front dial', where: 'under your first finger', does: 'Changes the <b>aperture</b> in M and A. Nikon calls it the sub-command dial.', when: 'f/2.8 for one speaker, f/5.6 for three rows of people.' },
    mode: { name: 'Mode dial', where: 'on top, right of the viewfinder', does: 'Chooses who decides. <b>M</b>: you set shutter and aperture. <b>A</b>: you set aperture. <b>S</b>: you set shutter. <b>P</b>: the camera sets both. <b>AUTO</b>: the camera decides nearly everything. <b>U1 to U3</b>: settings your team has saved.', when: 'M for anything in the hall, so every picture matches. A for trips.' },
    iso: { name: 'ISO button', where: 'on top, just behind the shutter button', does: 'Hold it and turn the <b>back dial</b> for the number. Hold it and turn the <b>front dial</b> for Auto ISO on or off.', when: 'Every time you move between the field and the hall.' },
    shutter: { name: 'Shutter button', where: 'on top of the grip', does: 'Half-press to focus and wake the camera. Press fully to take the picture.', when: 'Half-press before the moment, so the picture is taken without delay.' },
    power: { name: 'Power switch', where: 'the collar around the shutter button', does: 'Turns the camera on and off.', when: 'Off before you change a lens, a battery or a card.' },
    exp: { name: 'Exposure compensation', where: 'on top, on the outer edge', does: 'Hold it and turn a dial to make the camera’s own choice brighter or darker.', when: 'In A with a dark curtain behind: try −1 so the winner’s face isn’t too bright.' },
    pic: { name: 'Picture Control button', where: 'on top, beside the mode dial', does: 'Changes the colour style of your pictures.', when: 'Leave it alone at events. If your colours look odd, somebody has pressed it.' },
    video: { name: 'Video-record button', where: 'on top, left of the ISO button', does: 'Starts and stops recording when the camera is set to video.', when: 'Not needed for photos.' },
    release: { name: 'Release mode button', where: 'on the back, top left', does: 'Hold it and turn the <b>back dial</b>: one picture, slow burst, fast burst or self-timer.', when: 'Fast burst for the finish line and the leap. Single for speeches.' },
    bin: { name: 'Delete button', where: 'on the back, top left', does: 'Deletes the picture on the screen.', when: 'Don’t delete during an event. You may miss the next moment, or delete the wrong one.' },
    disp: { name: 'DISP button', where: 'on the back, right of the viewfinder', does: 'Shows more or less information over the picture.', when: 'When icons cover the faces you are trying to check.' },
    video2: { name: 'Photo/video selector', where: 'the lever around DISP', does: 'Switches between photo and video.', when: 'Look here first if the camera won’t take a photo. It is easily knocked.' },
    afon: { name: 'AF-ON button', where: 'on the back, by your thumb', does: 'Focuses without touching the shutter button.', when: 'Useful later. The half-press does the same job.' },
    stick: { name: 'Small joystick', where: 'on the back, under your thumb', does: 'Moves the focus box. Press its middle to hold focus and brightness. Nikon calls it the sub-selector.', when: 'Put the box on the speaker’s face, not on the curtain.' },
    i: { name: 'i button', where: 'on the back, below the joystick', does: 'Opens a short menu of the settings you change most.', when: 'If you forget a button, you’ll find the setting here.' },
    pad: { name: 'Round pad and OK', where: 'on the back', does: 'Moves through menus and pictures. It can move the focus box too.', when: 'OK puts the focus box back in the middle.' },
    zoomin: { name: 'Zoom in button', where: 'on the back, below the round pad', does: 'Enlarges the picture on the screen.', when: 'After your first few shots: are the eyes sharp?' },
    zoomout: { name: 'Zoom out button', where: 'on the back, bottom row', does: 'Makes the picture smaller, then shows many at once.', when: 'To find one picture among hundreds.' },
    menu: { name: 'MENU button', where: 'on the back, beside zoom in', does: 'Opens all the menus.', when: 'Format the card, switch on silent mode, or save U1 to U3.' },
    play: { name: 'Playback button', where: 'on the back, bottom right', does: 'Shows the pictures you have taken.', when: 'Check your test shot, then look up again.' },
    fn1: { name: 'Fn1 button', where: 'on the front, beside the lens. Feel for it with a fingertip', does: 'Hold it and turn the <b>back dial</b> to change the <b>white balance</b>.', when: 'When white shirts look orange in the hall.' },
    fn2: { name: 'Fn2 button', where: 'on the front, just below Fn1', does: 'Hold it and turn the <b>back dial</b> for the <b>focus mode</b>, or the <b>front dial</b> for the size of the focus area.', when: 'AF-C for people who move, AF-S for people who stay still.' },
    off: { name: 'Lens release button', where: 'on the front, on the other side of the lens', does: 'Hold it in and turn the lens to take it off. Camera off first.', when: 'Changing from the 70-180 to the 35-100 for the group photo.' },
    dot: { name: 'Lens mounting mark', where: 'on the metal ring', does: 'Line it up with the mark on the lens, then turn until it clicks.', when: 'Find both marks before you take the old lens off.' }
  };

  // Situation, then the control that solves it. The first one is the best answer.
  const DRILL = [
    ['You walk from the sunny field into the hall. Your picture is too dark, and your shutter speed and aperture have to stay as they are.', ['iso'], 'The hall needs a higher ISO.'],
    ['You are in M. The runner is a smear, so you need a faster shutter speed.', ['main'], 'In M, your thumb changes the shutter speed.'],
    ['You are in M. The crowd behind the winner is distracting. Open the aperture to f/2.8.', ['sub'], 'In M, your first finger changes the aperture.'],
    ['Everyone’s white shirt looks orange under the hall lights.', ['fn1'], 'Fn1 is white balance.'],
    ['The group photo is finished and the relay is starting. Autofocus must now follow people who move.', ['fn2'], 'Fn2 changes the focus mode. Choose AF-C.'],
    ['The dancers are about to leap. You want a burst, not one picture.', ['release'], 'Hold it and turn the back dial to a continuous setting.'],
    ['Somebody left the camera on AUTO. You want to set the shutter speed and aperture yourself.', ['mode'], 'Turn it to M.'],
    ['The teacher in charge asks to see the photo you just took.', ['play'], 'Playback shows your last picture.'],
    ['Your photo is on the screen. You need to see whether the eyes are sharp.', ['zoomin'], 'Zoom in on an eye. Small pictures always look sharp.'],
    ['The focus box is on the curtain. Move it to the speaker’s face.', ['stick', 'pad'], 'The joystick is quickest, because your thumb is already there.'],
    ['The camera is off. You need to take off the 70-180 and put on the 35-100.', ['off'], 'Hold it in, turn the lens, and keep the camera pointing down.'],
    ['You press the shutter button and no photo is taken. The screen shows video settings.', ['video2'], 'The lever was knocked to video.'],
    ['Last week’s photos have been copied and checked. Empty the card before the event.', ['menu'], 'Format memory card is in the setup menu.'],
    ['You are in A. The dark curtain makes every winner’s face too bright.', ['exp'], 'Try −1. Put it back to 0 afterwards.'],
    ['The speaker steps up to the rostrum. Focus now, so you’re ready to shoot.', ['shutter', 'afon'], 'Half-press and hold. Press fully when the face comes up.']
  ];

  const LENSES = {
    '35-100': {
      name: 'Tamron 35-100mm f/2.8', short: '35-100', range: [35, 100], open: function () { return 2.8; },
      length: 121.5, wide: 80.6, weight: '575 g', closest: '22 cm at 35 mm, 65 cm at 100 mm',
      job: 'People near you',
      use: 'Group photos, prize giving close to the stage, campfires, trips and hands-on activities.',
      know: ['The <b>zoom ring is next to the camera</b>. On your other two lenses it is at the front.', 'No stabilisation in the lens. The camera’s own stabilisation helps instead.', 'At 35 mm you can’t go any wider. If the group doesn’t fit, step back.'],
      parts: [['', 34], ['focus', 20], ['panel', 23], ['zoom', 28], ['', 16.5]]
    },
    '70-180': {
      name: 'Tamron 70-180mm f/2.8 G2', short: '70-180', range: [70, 180], open: function () { return 2.8; },
      length: 158.7, wide: 83, weight: '865 g', closest: '30 cm at 70 mm, 85 cm at 180 mm',
      job: 'People far away, in any light',
      use: 'Speakers, performers and winners seen from the aisle, and sports near the track.',
      know: ['The same f/2.8 at every zoom setting, so your exposure doesn’t change when you zoom.', 'It has stabilisation, set from the camera’s menu. Stabilisation steadies your hands. It doesn’t freeze a dancer.', 'Zoom back to 70 and slide the zoom lock before you carry it.'],
      parts: [['', 22], ['zoom', 52], ['panel', 40], ['focus', 17], ['', 27.7]]
    },
    '50-400': {
      name: 'Tamron 50-400mm f/4.5-6.3', short: '50-400', range: [50, 400],
      // Published tests put the steps in slightly different places, so treat these as approximate.
      open: function (mm) { return mm < 65 ? 4.5 : mm < 95 ? 5 : mm < 155 ? 5.6 : 6.3; },
      length: 185.8, wide: 88.5, weight: '1.18 kg', closest: '25 cm at 50 mm, 1.5 m at 400 mm',
      job: 'People very far away, in daylight',
      use: 'Sports day across the field, and outdoor events where you can’t get closer or change lenses.',
      know: ['The aperture closes from f/4.5 to f/6.3 as you zoom in. In a hall that costs more than two stops.', 'It has an <b>AF/MF switch</b>. If it won’t focus, check that first.', 'It grows much longer when you zoom in. Zoom back to 50 and slide the zoom lock before you carry it.'],
      parts: [['', 18], ['zoom', 50], ['panel', 29], ['focus', 18], ['', 70.8]]
    }
  };

  // Camera settings for each assignment. `after` is the job the last person did with this camera.
  const JOBS = [
    { id: 'sports', title: 'Sports day', lens: '70-180', mm: 135, scene: ['sports', 110, { m: 2 }], lux: 6,
      brief: 'You are beside the track. The camera is fresh from the cupboard, on AUTO.', after: null,
      why: 'You set 1/1000 and f/2.8, and Auto ISO follows the clouds.', instead: 'S with Auto ISO is the easiest way to start.',
      t: { mode: 'M', s: 0, a: 2, auto: true, focus: 'AF-C', release: 2 },
      other: 'Across the field in daylight, use the 50-400.',
      learn: 'You choose the shutter and aperture, and Auto ISO copes when clouds pass.' },
    { id: 'assembly', title: 'Assembly', lens: '70-180', mm: 135, scene: ['assembly', 135, { m: 2 }], lux: 0,
      brief: 'You are in the side aisle, and the speaker is walking up. The rostrum light is on. The camera is still set for sports day.', after: 'sports',
      why: 'Stage lights stay the same, and the bright screen can’t fool the camera.', instead: 'U1, if your team has saved it.',
      t: { mode: 'M', s: 3, a: 2, auto: false, iso: 3, wb: 'Colour temperature', k: 4000, focus: 'AF-S', release: 0 },
      other: 'For the whole hall, change to the 35-100 at 35 mm.',
      learn: 'Five settings were wrong for the hall. Check the face first. If the rostrum light is off, go up to ISO 3200.' },
    { id: 'campfire', title: 'Camp and campfire', lens: '35-100', mm: 35, scene: ['campfire', 35, { m: 2 }], lux: -4,
      brief: 'You are sitting in the circle. The camera was used in the afternoon sun.', after: 'trips',
      why: 'The flames would fool the camera into making faces too dark.', instead: 'Keep M. Change only the ISO as the fire grows or dies down.',
      t: { mode: 'M', s: 5, a: 2, auto: false, iso: 5, wb: 'Direct sunlight', focus: 'AF-S' },
      other: 'Focus on the edge of a lit face. In deep dark, autofocus needs something with contrast.',
      learn: 'Fixed white balance keeps the glow, and f/2.8 makes the most of little light.' },
    { id: 'prizes', title: 'Prize giving', lens: '70-180', mm: 85, scene: ['prize', 85, { m: 2 }], lux: 1, level: -1,
      brief: 'The first winner is waiting. The camera was used for the dance just now.', after: 'performances',
      why: 'Every winner stands in the same light, so every picture should match.', instead: 'Keep M. This is the best event to learn it.',
      t: { mode: 'M', s: 2, a: 3, auto: false, iso: 3, focus: 'AF-S', area: 'Single-point' },
      other: 'If you stand close to the stage, use the 35-100.',
      learn: 'Everything is fixed, so all the winners match. The meter reads −1 because the curtain is dark, and the faces are right.' },
    { id: 'performances', title: 'Performances', lens: '70-180', mm: 85, scene: ['performance', 50, { m: 2 }], lux: 0,
      brief: 'The dancers are in the wings. The camera has just done the group photo.', after: 'groups',
      why: 'You keep a fast shutter even when the lights drop.', instead: 'U3, if your team has saved it.',
      t: { mode: 'M', s: 1, a: 2, auto: false, iso: 5, wb: 'Direct sunlight', focus: 'AF-C', release: 2 },
      other: 'Near the stage, use the 35-100 to fit everyone in. If dark bands appear in silent mode, the stage lights are flickering. Switch silent mode off if the teacher agrees.',
      learn: 'Fast shutter, wide aperture, high ISO, burst. The white balance stays fixed so coloured lights look coloured.' },
    { id: 'groups', title: 'Group photos', lens: '35-100', mm: 35, scene: ['group', 35, { m: 3 }], lux: 0, tripod: true,
      brief: 'Three rows are ready and the camera is on a tripod. It is still set for the dance.', after: 'performances',
      why: 'Nobody moves and nor does the light, so you can take care.', instead: 'A at f/5.6 works on a tripod. Check the shutter is 1/60 or faster.',
      t: { mode: 'M', s: 3, a: 4, auto: false, iso: 5, focus: 'AF-S', area: 'Single-point', release: 0 },
      other: 'Put the single focus box on a face in the middle row.',
      learn: 'f/5.6 keeps three rows sharp. Single shots, because you check every face between takes.' },
    { id: 'trips', title: 'Trip photos', lens: '35-100', mm: 35, scene: ['trip', 35, { m: 2, b: 3, v: 2 }], lux: 6,
      brief: 'Your class is in front of the landmark. The camera was last used at the campfire.', after: 'campfire',
      why: 'Light changes at every corner. You choose f/8 and the camera keeps up.', instead: 'P, for something sudden.',
      t: { mode: 'A', a: 5, auto: true, wb: 'Auto', focus: 'AF-S' },
      other: 'It is your lightest lens, so it suits a full day of walking.',
      learn: 'Light changes all day on a trip, so let the camera choose the shutter speed and ISO.' },
    { id: 'activities', title: 'Hands-on', lens: '35-100', mm: 35, scene: ['table', 35, { m: 2, e: 1 }], lux: 1,
      brief: 'You kneel at table height. The camera is still set for sports day.', after: 'sports',
      why: '1/125 keeps hands sharp, and Auto ISO copes with the window light.', instead: 'A at f/4, with a minimum shutter speed of 1/125.',
      t: { mode: 'M', s: 3, a: 3, auto: true, focus: 'AF-S', release: 0 },
      other: 'At 35 mm this lens focuses from 22 cm, close enough for hands and tools.',
      learn: '1/125 for busy hands, f/4 for a face and the work in front of it.' }
  ];

  const LENS_QUIZ = [
    { q: 'Prize giving in the auditorium. You must stay in the aisle, about ten metres from the stage.', good: '70-180', no: {
      '35-100': 'Even at 100 mm, the winner is small in the picture.', '50-400': 'It reaches, but it is at about f/5 to f/6.3 here. You would need about four times the ISO.' },
      why: 'Long enough for the aisle, and f/2.8 for the dim hall.' },
    { q: 'Sports day, bright sun. The long jump is on the far side of the field and you can’t cross.', good: '50-400', no: {
      '35-100': 'The jumper would be a dot.', '70-180': 'It might do if you crop later, but you have a longer lens and plenty of light.' },
      why: 'There is plenty of sun, so f/6.3 doesn’t matter, and 400 mm brings the jumper to you.' },
    { q: 'Twenty student leaders and two teachers, group photo in the hall. You have five metres of space.', good: '35-100', no: {
      '70-180': 'At 70 mm you would be standing outside the hall.', '50-400': 'At 50 mm you need much more room, and it lets in less light.' },
      why: '35 mm fits the rows. If it doesn’t, step back, because nothing in your bag goes wider.' },
    { q: 'The campfire. You are sitting in the circle, three metres from your friends.', good: '35-100', no: {
      '70-180': 'You’d get one nose at a time. Good for one close face, not for the circle.', '50-400': 'f/4.5 at best, in the darkest place you’ll ever shoot.' },
      why: 'Wide enough for the circle, and f/2.8 for the dark.' },
    { q: 'A speaker at assembly. You are at the very back of the hall, and someone suggests the longest lens you own.', good: '70-180', no: {
      '35-100': 'Good for the whole hall, too short for one face.', '50-400': 'More zoom, but f/6.3 and a faster shutter for the longer lens mean about ISO 12800. Walk closer with the 70-180 instead.' },
      why: 'f/2.8 matters more than extra zoom indoors. Walk a few steps down the side aisle.' },
    { q: 'An origami workshop. You want hands, paper and a face in one picture.', good: '35-100', no: {
      '70-180': 'It focuses close at 70 mm, but you’ll see the hands and miss the face.', '50-400': 'Heavy, long, and it scares the person you are photographing.' },
      why: 'At 35 mm it focuses from 22 cm and still shows the face behind the work.' },
    { q: 'A day trip on foot. You may bring one lens.', good: '35-100', no: {
      '70-180': 'You couldn’t fit the group and the landmark in.', '50-400': 'It weighs more than a kilogram, and it is too long for the group.' },
      why: 'The lightest of the three, and wide enough for groups.' },
    { q: 'A basketball match in the school’s indoor court. You sit behind the baseline.', good: '70-180', no: {
      '35-100': 'Good when play comes to your end. Use it if you have a second camera.', '50-400': 'You need 1/1000, and at f/6.3 the pictures would be very grainy.' },
      why: 'Fast movement indoors needs f/2.8 more than it needs length.' }
  ];

  const FIXES = [
    { q: 'Sports day. The crowd behind is sharp, and every runner coming towards you is soft. You are on AF-S at 1/1000.', a: [
      ['Change to AF-C and keep the button half-pressed', 'Hold Fn2 and turn the back dial. AF-S focuses once and stops. AF-C keeps following the runner until you take the picture.'],
      ['Use an even faster shutter', '1/1000 already freezes a runner. The focus is in the wrong place.'], ['Focus on the crowd, then zoom in', 'The crowd is sharp already. You need the focus on the runner.']] },
    { q: 'Clouds keep passing on sports day. Some pictures are bright and some are dark. You are on M with ISO 100.', a: [
      ['Switch on Auto ISO', 'Hold the ISO button and turn the front dial. You keep 1/1000 and f/2.8, and the camera copes with the clouds.'],
      ['Change the shutter for every cloud', 'You’d be looking at dials during the race, and at 1/250 the runners blur.'], ['Wait for the sky to clear', 'The race won’t wait.']] },
    { q: 'A class photo in front of open doors on a sunny day. The garden looks lovely and every face is dark.', a: [
      ['Turn the group round, so the doors are behind you', 'Now the daylight falls on their faces. If they can’t move, raise the ISO until the faces look right and let the garden turn white.'],
      ['Trust the meter', 'It averages the whole picture, and the bright garden fools it.'], ['Use a faster shutter', 'That lets in less light, so the faces get darker.']] },
    { q: 'Three rows in the hall at f/2.8. The front row is sharp and the back row is soft.', a: [
      ['Use f/5.6 to f/8 and focus on the middle row', 'Hold Fn2 and turn the front dial to single-point, then put the box on a face in the middle row. Raise the ISO to pay for the smaller aperture.'],
      ['Focus on the back row and stay at f/2.8', 'Then the front row goes soft instead. One thin slice of focus can’t hold three rows.'], ['Use a faster shutter', 'Nobody is moving. The focus zone is too thin.']] },
    { q: 'One dancer in a spotlight, on a black stage. Their white costume has no folds or detail. You are on M at ISO 3200.', a: [
      ['Lower the ISO until the folds appear', 'The spotlight is much brighter than the rest of the stage. Let the stage go dark. Go down one stop at a time, and check the costume.'],
      ['Open the aperture', 'You would let in more light, and it’s too bright already.'], ['Switch to AUTO', 'It sees a black stage and makes the dancer even brighter.']] },
    { q: 'At the dance, the heads of the people in front of you are sharp and the dancers are soft.', a: [
      ['Choose single-point and put the box on a dancer', 'Hold Fn2 and turn the front dial, then use the joystick. On auto-area the camera often picks whatever is nearest.'],
      ['Raise the ISO', 'That changes the brightness. The focus would still be on the heads.'], ['Zoom in more', 'The dancers get bigger, but they stay soft until the box is on them.']] },
    { q: 'Prize giving. Every winner’s face is soft, but the curtain behind them is sharp.', a: [
      ['Move the focus box onto a face', 'The box was in the gap between the two people, so the camera focused on the curtain. Use single-point, move it with the joystick, then zoom in on the next photo to check.'],
      ['Use a faster shutter', 'That helps when something moves. Here the curtain is sharp, so the focus is in the wrong place.'], ['Stand further back', 'The box would still be in the gap.']] },
    { q: 'Prize giving on M. The meter reads 0, but white shirts and foreheads have no detail.', a: [
      ['Make the picture one stop darker, so the meter reads −1', 'Three clicks of shutter speed or ISO. The dark curtain fooled the meter. Check the shirt again, then leave the settings alone.'],
      ['Trust the meter', 'It averages the whole picture, and most of it is dark curtain.'], ['Brighten the photos later', 'They are too bright already, and lost detail doesn’t come back.']] },
    { q: 'The principal’s face is dark, but the screen beside the rostrum looks perfect. You are on M at 1/125, f/2.8, ISO 800.', a: [
      ['Raise the ISO until the face looks right', 'Set the exposure for the face and let the screen turn white. Go up one stop at a time, and zoom in on the photo to check.'],
      ['Slow the shutter to 1/30', 'The face gets brighter, but the speaker moves and your hands shake, so it will be blurred.'], ['Nothing, because the meter reads 0', 'The meter averages the whole picture. It doesn’t know that the face matters most.']] },
    { q: 'You lift the camera and the screen is black. It was working a minute ago.', a: [
      ['Half-press the shutter button', 'The camera sleeps after about 30 seconds to save the battery. A half-press wakes it. Make this a habit as the moment comes near.'],
      ['Change the battery', 'Maybe later. Try the half-press first, because it takes one second.'], ['Reset all the settings', 'You would lose your setup for the whole event.']] },
    { q: 'The number of photos left shows as [–E–].', a: [
      ['Put a memory card in', 'It means there is no card in the camera. Switch off, put a card in, switch on, and take a test shot.'],
      ['Charge the battery', 'The battery has its own symbol. This one is about the card.'], ['Turn the mode dial to AUTO', 'The mode has nothing to do with it.']] },
    { q: 'The focus box flashes red and the shutter won’t fire. You are on AF-S, close to a table.', a: [
      ['Step back and aim at an edge with contrast', 'In AF-S the camera waits until it can focus. You are too close, or it sees nothing to hold on to. At 100 mm, the 35-100 needs 65 cm.'],
      ['Press harder', 'It is waiting for focus, not for strength.'], ['Raise the ISO', 'That changes the brightness. The trouble is the focus.']] },
    { q: 'The 50-400 doesn’t focus at all. The picture stays soft, with no flashing box.', a: [
      ['Check the AF/MF switch on the lens', 'It is easily knocked in the bag. If the switch is on AF, hold Fn2 and turn the back dial, because the camera may be on MF.'],
      ['Clean the front glass', 'Worth doing, but dirt doesn’t stop the focus.'], ['Tell the teacher the lens is broken', 'Check the switch first. It is nearly always the switch.']] },
    { q: 'In M with a fixed ISO, your pictures get darker when you zoom in. You are using the 50-400.', a: [
      ['Raise the ISO by about one stop', 'The lens goes from f/4.5 to f/6.3 as you zoom, which is one stop less light. Set your exposure when you are zoomed in, or use Auto ISO.'],
      ['Switch to the AUTO mode', 'It would hide the problem and take away your shutter speed.'], ['Zoom faster', 'The lens loses light at the long end, however fast you turn it.']] },
    { q: 'Silent mode is on at a performance, and your pictures have dark stripes across them.', a: [
      ['Try 1/100, or ask to switch silent mode off', 'The stage lights flicker, and the silent shutter records it as stripes. With silent mode off, you can also switch on Photo flicker reduction in the photo shooting menu. Take a test shot under the show lights at rehearsal, not during the show.'],
      ['Clean the sensor', 'Never touch the sensor. Dust makes spots, not stripes.'], ['Use a bigger memory card', 'The card only stores what the camera saw.']] },
    { q: 'You shoot the winner and the camera takes nine pictures instead of one.', a: [
      ['Hold the release mode button and turn the back dial to Single', 'Somebody used a burst before you. Check this every time you take over a camera.'],
      ['Press more quickly', 'It may work, but you’ll be fighting the camera all day.'], ['Delete the extra eight each time', 'You’d be looking at the screen when the next winner arrives.']] },
    { q: 'You’re out of battery in the middle of the event. The spare is in your pocket.', a: [
      ['Switch off, change it, switch on, take a test shot', 'Turn the camera off before you open the cover. With practice it takes 15 seconds, so do it between two items, not in the middle of one.'],
      ['Pull the battery out while a photo is saving', 'You could damage the pictures on the card.'], ['Put the camera away', 'You came prepared. Use the spare.']] }
  ];

  // Things to do with the real camera, with a partner watching.
  const CHECKS = [
    { title: 'Hold it', items: ['Strap over my head before I take the camera out of the bag', 'Right hand on the grip, left hand under the lens, elbows in', 'Viewfinder to my eye, feet apart, breathe out, then press', 'I never carry the camera by the lens, or put it on the floor'] },
    { title: 'Get it ready', items: ['Battery full, spare charged and in my pocket', 'Card in. Old photos copied and checked by the team, then Format memory card in the setup menu', 'Front glass clean, hood on', 'Lever on photo, not video', 'Test shot taken, and I zoomed in to check the eyes'] },
    { title: 'Change a lens in under 30 seconds', items: ['Camera off, strap on, stand away from dust, sand and rain', 'New lens ready first, with its rear cap loose', 'Camera pointing down, hold the release button, turn the old lens off', 'Match the two marks, turn the new lens until it clicks', 'Rear cap straight onto the old lens, then into the bag', 'I never touch the sensor or the metal contacts'] },
    { title: 'With my eyes closed', items: ['My thumb finds the back dial, my finger finds the front dial', 'I can find ISO', 'I can tell Fn1 from Fn2', 'I can find the joystick without touching anything else', 'I can zoom each lens the right way, and I know which lens has its rings swapped'] }
  ];

  // The mode dial. `sets` is who chooses the shutter speed, aperture and ISO.
  const MODES = {
    AUTO: { name: 'AUTO', line: 'The camera decides nearly everything', sets: ['Camera', 'Camera', 'Camera'],
      use: 'When you hand the camera to someone who has never used it, so they can take a picture of you with the group.',
      careful: 'It also takes over white balance and other settings, and it doesn’t know what matters in your picture. Dancers blur and back rows go soft. Don’t cover an event on AUTO.' },
    P: { name: 'P, programmed auto', line: 'The camera sets shutter and aperture. You can change the rest', sets: ['Camera', 'Camera', 'You, or Auto ISO'],
      use: 'When something happens right now and you have no time to set up: a surprise cake, a guest arriving early. Turn the back dial to shift to a faster shutter speed or a wider aperture.',
      careful: 'It is for the first three pictures. Once you have them, move to A, S or M.' },
    S: { name: 'S, shutter priority', line: 'You set the shutter speed. The camera sets the aperture', sets: ['You', 'Camera', 'You, or Auto ISO'],
      use: 'When movement matters most and the light keeps changing: sports day with passing clouds at 1/1000, or following a runner at 1/60.',
      careful: 'In a dark hall the lens can’t open any wider, so the picture comes out dark. Switch on Auto ISO, or use M.' },
    A: { name: 'A, aperture priority', line: 'You set the aperture. The camera sets the shutter speed', sets: ['Camera', 'You', 'You, or Auto ISO'],
      use: 'When people are fairly still and the light keeps changing: trips, outdoor groups, hands-on activities by a window. f/2.8 for one person, f/5.6 to f/8 for a group.',
      careful: 'Watch the shutter speed. In the shade it can drop to 1/30 and blur everyone. Use Auto ISO, and set its minimum shutter speed to 1/125 in the photo shooting menu, under ISO sensitivity settings.' },
    M: { name: 'M, manual', line: 'You set shutter and aperture, and nothing changes unless you change it', sets: ['You', 'You', 'You, or Auto ISO'],
      use: 'When the light stays the same: assembly, prize giving, performances, group photos in the hall. A dark curtain or a bright screen can’t fool it, so all your pictures match.',
      careful: 'It stays the same when you move, too. From the hall to the field, set it again. With Auto ISO on, the camera can still change the brightness.' },
    U1: { name: 'U1', line: 'Your team’s saved setup. We suggest assembly', sets: ['Saved', 'Saved', 'Saved'], job: 'assembly' },
    U2: { name: 'U2', line: 'Your team’s saved setup. We suggest sports day', sets: ['Saved', 'Saved', 'Saved'], job: 'sports' },
    U3: { name: 'U3', line: 'Your team’s saved setup. We suggest performances', sets: ['Saved', 'Saved', 'Saved'], job: 'performances' }
  };

  const MODE_QUIZ = [
    { q: 'Prize giving. A hundred winners, the same spotlight, and a dark curtain behind.', a: [
      ['M', 'The light never changes, so your settings shouldn’t either. The curtain can’t fool the camera, and all hundred pictures match.'],
      ['A', 'The camera would see the dark curtain and make faces too bright, differently each time.'], ['P', 'The camera would choose again for every winner.']] },
    { q: 'A class trip. Sun, shade, a museum, then sun again. People are mostly standing still.', a: [
      ['A', 'You choose f/8 for the group or f/2.8 for one person, and the camera keeps up with the light. Keep an eye on the shutter speed.'],
      ['M', 'You would have to reset it at every corner, and one day you’ll forget.'], ['AUTO', 'It also takes away your aperture, so you can’t choose what is sharp.']] },
    { q: 'You want runners with streaks behind them, following them at 1/60. Clouds come and go.', a: [
      ['S', 'The shutter speed makes this picture, so you hold on to that and let the camera do the rest.'],
      ['A', 'The camera would choose a fast shutter in the sun, and the streaks would disappear.'], ['P', 'It tries to avoid blur, and this time you want some.']] },
    { q: 'Your friend’s mother offers to take a picture of the whole photo team with your camera.', a: [
      ['AUTO', 'This is what it’s for. She only has to press the button. Turn it back when you get the camera.'],
      ['M', 'It works if the light is the same, but she can’t fix it if it isn’t.'], ['S', 'She would have to understand shutter speeds first.']] },
    { q: 'You walk past the canteen. The principal is serving noodles, and your camera is still set for the dark hall.', a: [
      ['P', 'Turn to P, shoot, and the exposure is close enough. With three good ones on the card, set up properly.'],
      ['M', 'By the time you have set it, the noodles are gone.'], ['U3', 'That is your performance setup, made for the dark. Outdoors it would be far too bright.']] },
    { q: 'Your team saved the assembly setup on U1 last term. You have two minutes before the speech.', a: [
      ['U1', 'One turn and you’re nearly ready. Take a test shot, because the lights may have changed since last term.'],
      ['AUTO', 'You would give up a setup your team has already worked out.'], ['P', 'It would work, but your pictures won’t match and the shutter may be too slow.']] },
    { q: 'You turn the dial to U2 on a camera that has just been reset. What do you have?', a: [
      ['Something like P', 'U1 to U3 are empty until somebody saves settings there. An empty one works in P, so check the screen before you trust it.'],
      ['The sports setup', 'Only if somebody saved it on this camera. Each camera has its own.'], ['Nothing, the camera won’t shoot', 'It shoots, which is why it’s easy to miss.']] },
    { q: 'Dancers on stage. The show lights change colour and brightness with every song.', a: [
      ['M', 'Keep 1/500 and f/2.8, and adjust the ISO between songs. The dark moments should look dark, and the leaps are always sharp.'],
      ['A', 'When the lights drop, the shutter slows down and the leap is a blur.'], ['AUTO', 'It tries to make every scene equally bright, and may choose a shutter that is too slow.']] }
  ];

  /* ---------- "On your Nikon" beside the lessons: one line for each ring a step uses ---------- */
  const RING_HELP = {
    s: 'Shutter speed: turn the <b>back dial</b> with your thumb, in M or S.',
    a: 'Aperture: turn the <b>front dial</b> with your first finger, in M or A. Your widest is f/2.8, or f/4.5 to f/6.3 on the 50-400.',
    i: 'ISO: hold the <b>ISO button</b> and turn the back dial. The front dial switches Auto ISO on or off.',
    w: 'White balance: hold <b>Fn1</b> and turn the back dial. For an exact number, choose colour temperature, then turn the front dial.',
    f: 'Zoom: the ring at the <b>front</b> of the 70-180 and 50-400, but the ring next to the camera on the <b>35-100</b>.',
    o: 'Focus: hold <b>Fn2</b> and turn the front dial to single-point, then move the box with the small joystick.',
    p: 'Focus: hold <b>Fn2</b> and turn the front dial to single-point, then move the box with the small joystick.',
    af: 'Focus mode: hold <b>Fn2</b> and turn the back dial to AF-C. Then keep the shutter button half-pressed while the runner comes.',
    j: 'Focus box: hold <b>Fn2</b> and turn the front dial to single-point, then move the box onto a face with the small joystick.',
    n: 'Measuring the face: on M, change the ISO yourself. In A, S or P, choose <b>Spot</b> under Metering in the photo shooting menu. It measures at the focus box, so use single-point, not auto-area. Go back to Matrix afterwards.',
    q: 'Following: hold <b>Fn2</b> and turn the back dial to AF-C. In the photo shooting menu, set vibration reduction to Sport.',
    m: 'Moments: hold the <b>release mode button</b>, top left on the back, and turn the back dial to a burst or to single.'
  };

  window.PhotoGear = { MODES: MODES, MODE_QUIZ: MODE_QUIZ, CONTROLS: CONTROLS, DRILL: DRILL, LENSES: LENSES, JOBS: JOBS, LENS_QUIZ: LENS_QUIZ, FIXES: FIXES, CHECKS: CHECKS, RING_HELP: RING_HELP };
})();
