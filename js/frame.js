/* Framing for the composition lesson: where things land in the picture when you
 * choose the pinwheel's place in the frame, step sideways or tilt the camera.
 * Artwork coordinates are explained in scene.js. */
(function () {
  'use strict';

  const WHEEL = [0.43, 0.285], POSTS = [-0.035, 0.62, 1.045], AXIS = [0.5, 1 / 3];
  const PER_METRE = 50 / 36;        // picture widths per metre, one metre away, at 50 mm
  const PATH_END = 6.1;             // m: the path runs from your feet to the fence

  // Middle of the path, in metres right of where you start, at a distance z.
  function pathX(z) {
    const u = (PATH_END - z) / 4.1;
    return -0.3 + 1.25 * u * u + 0.16 * Math.sin(u * 5.5);
  }

  /* v: ring positions, which may be fractional while easing */
  function frame(v) {
    const P = PhotoLessons, f = P.focal(v) / 50, D = P.distance(v), side = P.sidestep(v);
    const near = f * 1.5 / D, mid = f * 6 / (D + 4.5);
    const shift = [40, 6, 1.5, 0.75].map(function (d) { return side * PER_METRE / d; });
    const wheel = [AXIS[0] + (WHEEL[0] - shift[2] - AXIS[0]) * near, AXIS[1] + (WHEEL[1] - AXIS[1]) * near];
    const at = P.placeOf(v);
    const view = [wheel[0] - (at[0] - 0.5), wheel[1] - (at[1] - 0.5) * 2 / 3, 1];
    // picture widths from the frame's top left corner, before any tilt
    function inFrame(x, y) { return [x - view[0] + 0.5, y - view[1] + 1 / 3]; }
    return {
      view: view, shift: shift, side: side, tilt: P.tilt(v) * Math.PI / 180,
      wheel: inFrame(wheel[0], wheel[1]), radius: 0.165 * near,
      posts: POSTS.map(function (x) { return inFrame(AXIS[0] + (x - shift[1] - AXIS[0]) * mid, 0)[0]; }),
      fence: inFrame(0, AXIS[1] + (0.467 - AXIS[1]) * mid)[1],
      path: [6.1, 5.2, 4.4, 3.7, 3.1, 2.6, 2.2, 1.9, 1.6, 1.3].map(function (z) {
        const d = z + D - 1.5;
        return inFrame(AXIS[0] + (pathX(z) - side) * PER_METRE * f / d, AXIS[1] + 1.1 * PER_METRE * f / d);
      })
    };
  }

  const GLSL = `
  uniform vec4 uPath; // strength, step sideways (m), lens / 50 mm, distance to pinwheel (m)
  float speck(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y); }
  vec4 gardenPath(vec2 p){
    float v = (p.y-AXIS.y)/uPath.z;
    if (uPath.x < .5 || v < .01) return vec4(0.);
    float d = 1.1*${PER_METRE.toFixed(5)}/v, z = d - uPath.w + 1.5; // where this ray meets the ground
    float x = (p.x-AXIS.x)/uPath.z*d/${PER_METRE.toFixed(5)} + uPath.y;
    float u = (${PATH_END}-z)/4.1;
    float middle = -.3 + 1.25*u*u + .16*sin(u*5.5);
    float edge = abs(x-middle) + .07*(speck(vec2(x,z)*9.)-.5) - .33;
    float soft = .012 + (uPixel+uRMid)*d/uPath.z;
    float a = (1.-smoothstep(-soft, soft, edge))*step(z, ${PATH_END});
    float g = mix(speck(vec2(x,z)*34.), .5, clamp(d/9.,0.,1.))*.6 + speck(vec2(x,z)*5.)*.4;
    return vec4(mix(vec3(.25,.18,.12), vec3(.52,.42,.31), g)*(.75+.25*smoothstep(0.,-.12,edge)), 1.)*a;
  }
  `;

  window.PhotoFrame = { frame: frame, GLSL: GLSL };
})();
