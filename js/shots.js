/* The shot library and the practice event for plan.html.
 *
 * To add a shot: add an entry to SHOTS. `scene` is [venue in venues.js, focal length, state].
 * To change the practice event: edit EVENT.
 */
(function () {
  'use strict';

  const SHOTS = [
    { id: 'hall', name: 'Whole hall, wide', scene: ['assembly', 35, { m: 2 }], settings: '35 mm, f/2.8, 1/125, ISO 800+' },
    { id: 'speaker', name: 'Speaker looking up', scene: ['assembly', 135, { m: 2 }], settings: '135 mm, f/2.8, 1/125, ISO 800+' },
    { id: 'handshake', name: 'Handshake', scene: ['prize', 85, { m: 1 }], settings: '85 mm, f/2.8, 1/250, ISO 800+' },
    { id: 'prize', name: 'Winner facing you', scene: ['prize', 85, { m: 2 }], settings: '85 mm, f/2.8, 1/250, ISO 800+' },
    { id: 'stage', name: 'Performers, whole stage', scene: ['performance', 50, { m: 3 }], settings: '50 mm, f/2.8, 1/500, ISO 3200' },
    { id: 'performer', name: 'One performer, close', scene: ['performance', 135, { m: 2 }], settings: '135 mm, f/2.8, 1/500, ISO 3200' },
    { id: 'band', name: 'Band, big finish', scene: ['performance', 50, { m: 2, act: 'band' }], settings: '50 mm, f/2.8, 1/250, ISO 1600' },
    { id: 'group', name: 'Group in rows', scene: ['group', 35, { m: 3 }], settings: 'Tripod, 35 mm, f/5.6 to f/8, 1/125' },
    { id: 'people', name: 'People chatting', scene: ['group', 50, { mood: 'chat' }], settings: '50 mm, f/2.8, 1/125, ISO 800+' },
    { id: 'finish', name: 'Runner at the finish', scene: ['sports', 85, { m: 2 }], settings: 'Zoomed in, f/2.8, 1/1000, burst' },
    { id: 'cheer', name: 'Friends celebrating', scene: ['sports', 85, { m: 3 }], settings: 'Zoomed in, f/2.8, 1/500, burst' },
    { id: 'table', name: 'Faces and hands', scene: ['table', 35, { m: 2, e: 1 }], settings: '35 mm, f/4, 1/125, table height' },
    { id: 'above', name: 'Work from above', scene: ['table', 35, { m: 2, e: 2 }], settings: '35 mm, f/4, 1/125, straight down' },
    { id: 'campfire', name: 'Campfire circle', scene: ['campfire', 35, { m: 2 }], settings: '35 mm, f/2.8, 1/30, ISO 3200' },
    { id: 'landmark', name: 'Group and landmark', scene: ['trip', 35, { m: 2, b: 3, v: 2 }], settings: '35 mm, f/8, 1/125, open shade' },
    { id: 'sketch', name: 'My own: sketch it', settings: 'Settings: ____________' }
  ];

  const SPOTS = { left: 'Left aisle', centre: 'Centre aisle', right: 'Right aisle', back: 'Back of hall' };

  /* good and bad pictures are scenes; cues: the right one is marked good */
  const EVENT = {
    name: 'Special assembly: talent and prizes',
    notes: 'Left and right are as you face the stage. Nobody may stand in the centre aisle during the speech. After the prizes, a piano is moved to the right of the stage and blocks the view from the right aisle.',
    items: [
      {
        time: '8.25', title: 'Everyone seated', who: 'Whole school',
        script: 'All classes are seated and the welcome screen is on. The speaker is at the rostrum, on the right of the stage. The speech starts in five minutes.',
        spot: 'back', good: ['assembly', 35, { m: 2 }],
        cues: [{ text: 'While students are still walking in' }, { text: 'When everyone is seated and the screen is on', good: true }, { text: 'After the speech, when they stand up' }],
        lost: ['assembly', 135, { m: 0 }], late: ['group', 35, { mood: 'chat' }],
        noPlan: 'Photographed one person. Nobody can tell the hall was full.',
        why: { spot: 'Only the back of the hall shows the whole school and the screen together.', cue: 'Too early or too late, people are moving and the rows are gone.' }
      },
      {
        time: '8.30', title: 'Welcome speech', who: 'Principal',
        script: 'The principal thanks the student helpers and raises one hand towards them. Pause for applause.',
        spot: 'right', good: ['assembly', 135, { m: 2 }],
        cues: [{ text: 'When the hand goes up to thank the helpers', good: true }, { text: 'While the principal reads the notes' }, { text: 'As soon as the speech begins' }],
        lost: ['assembly', 35, { m: 1 }], late: ['assembly', 135, { m: 1 }],
        noPlan: 'Still at the back. The speaker is tiny.',
        why: { spot: 'The rostrum is on the right, and the centre aisle is closed during the speech.', cue: 'The script gives you the best second: one hand up, face up, then a pause.' }
      },
      {
        time: '8.40', title: 'Dance', who: 'Dance club',
        script: 'Five dancers. At the second chorus, the dancer in the middle leaps. The centre aisle is open from now on.',
        spot: 'centre', good: ['performance', 50, { m: 2 }],
        cues: [{ text: 'When the dancers change places' }, { text: 'When the music starts' }, { text: 'At the second chorus, for the leap', good: true }],
        lost: ['performance', 50, { m: 1, mood: 'blocked' }], late: ['performance', 50, { m: 0 }, 5],
        noPlan: 'Arrived late and stood behind people.',
        why: { spot: 'The leap is in the middle, so you need to face the middle.', cue: 'There is one leap. If you know it comes at the second chorus, you are ready for it.' }
      },
      {
        time: '8.50', title: 'Prize giving', who: 'Guest, 12 winners',
        script: 'Winners come up one by one, shake hands, then both face the front with the certificate. Two seconds each.',
        spot: 'centre', good: ['prize', 85, { m: 2 }],
        cues: [{ text: 'When both face the front with the certificate', good: true }, { text: 'As the winner walks up' }, { text: 'When the winner leaves the stage' }],
        lost: ['prize', 50, { m: 1 }], late: ['prize', 50, { m: 3 }],
        noPlan: 'Checking the last photo while the winner walked off.',
        why: { spot: 'They face the front, so the centre is where both faces look at you.', cue: 'The script says when they face the front. Two seconds, twelve times.' }
      },
      {
        time: '9.15', title: 'Band item', who: 'School band',
        script: 'The conductor stands on the left. At the last bar the arms go up, and all the players look towards the conductor.',
        spot: 'left', good: ['performance', 50, { m: 2, act: 'band' }],
        cues: [{ text: 'While the players read their scores' }, { text: 'At the last bar, when the arms go up', good: true }, { text: 'When the band is tuning up' }],
        lost: ['performance', 50, { m: 2, act: 'band', mood: 'blocked' }], late: ['performance', 50, { m: 0, act: 'band' }],
        noPlan: 'Took forty photos of people reading music, then missed the finish.',
        why: { spot: 'The players look left at the finish, so from the left you see their faces. By now the piano blocks the right.', cue: 'Faces are down for the whole piece, except at the last bar.' }
      },
      {
        time: '9.25', title: 'Group photo', who: 'Student leaders, two teachers',
        script: 'Straight after the last bar, the student leaders gather at the grey doors at the back of the hall. They have class in five minutes.',
        spot: 'back', good: ['group', 35, { m: 3 }],
        cues: [{ text: 'As they arrive and chat' }, { text: 'After one quick click, then let them go' }, { text: 'When the rows are set and every eye is on me', good: true }],
        lost: ['group', 35, { mood: 'chat' }], late: ['group', 35, { m: 0 }],
        noPlan: 'Didn’t know where it was. They were leaving.',
        why: { spot: 'The script says the grey doors at the back. Set up your tripod there before the band begins.', cue: 'Somebody always blinks. Arrange, check every face, and take at least five.' }
      }
    ]
  };

  window.PhotoShots = { SHOTS: SHOTS, SPOTS: SPOTS, EVENT: EVENT };
})();
