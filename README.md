# Photo Lab

Training for the school photo team. Open `index.html` in a browser; there is nothing to install.

**Start here** (`start.html`) is a one-page welcome: what Photo Lab is for and where it leads.
`index.html` opens it unless the address names a lesson. **Practise** (`practise.html`) takes a new
member through six stages (Play, Notice, Reflex, Belong, Own it, Feel it) and holds the reflex game.
The lessons below are help for when they need it, not a course to finish.

The lessons are **Assignments** (the kinds of photos the school needs) and **Camera skills**, which
explain why the settings work.

Before a real event, students use **Plan an event** (`plan.html`). They practise on a sample
event, then turn the real programme into a picture shot list to print. Plans are saved only in
the browser they were made in.

**Know your kit** (`kit.html`) is about the club's own camera and lenses: a Nikon Z5 II and three
Tamron zooms. Students find the controls, choose a mode (AUTO, P, S, A, M, U1 to U3), set the camera for each assignment, choose a lens, fix
problems, then repeat it on the real camera. It assumes the camera's buttons are at default settings.

## Adding a new kind of photo

1. `js/venues.js`: add the scene. The comment at the top explains how scenes are built.
2. `js/assignments.js`: add the steps, the challenge and the pocket card.

## Files

- `js/assignments.js`: assignment text, settings, challenges, what-to-say practice and pocket cards.
- `js/lessons.js`: the camera skills lessons.
- `js/venues.js`: the school scenes. `js/people.js`: the students and teachers in them.
- `js/shots.js`: the pictures in the planner, and the practice event.
- `js/plan.js`, `plan.css`: the planner page.
- `js/gear.js`: facts about the camera and lenses, and all the questions in Know your kit.
- `js/kit.js`, `js/camera.js`, `kit.css`: the Know your kit page and its drawings.
- `js/start.js`, `start.css`: the one-page welcome.
- `js/practise.js`, `practise.css`: the six stages and the reflex game.
- `js/page.js`: small helpers shared by the practise, planner and kit pages.
- `js/scene.js`: takes the simulated photo (blur, motion, exposure, noise).
- `js/light.js`: the sun, sky and gnome in the light lesson.
- `js/frame.js`: framing, the sideways step and the path in the composition lesson.
- `js/diagrams.js`: the small working diagrams.
- `js/app.js`: rings, light meter, navigation, practice steps, pocket cards and saved progress.

Blur, movement and angle of view are calculated for a full-frame camera.
Noise, hand shake, colours and how bright each place is are tuned by eye.
