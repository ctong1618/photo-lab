/* Start here: takes the one photo on the page with the simulated camera. */
(function () {
  'use strict';
  const canvas = document.getElementById('darkroom');
  try {
    PhotoScene.create(canvas).render({
      a: 2, s: 0, i: 0, ev: 0, focal: 110, distance: 0, focus: 0, frame: null, light: null, windy: false, handheld: false,
      view: [0.5, 1 / 3, 1], venue: { id: 'sports', w: 2, st: { m: 2, g: 2, q: 0, l: 0, o: 1, b: 3, v: 2, e: 1, u: 1 } }
    });
    const img = new Image(); // a plain picture, so it also prints
    img.alt = canvas.getAttribute('aria-label');
    img.src = canvas.toDataURL('image/jpeg', 0.9);
    img.onload = function () { canvas.replaceWith(img); };
  } catch (e) { // no WebGL 2: the page reads well without a photo
    console.error(e);
    canvas.parentNode.remove();
  }
})();
