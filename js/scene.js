/* The simulated photograph.
 *
 * The scene is painted once as flat layers at different distances, then a
 * shader "takes the picture": it blurs each layer by the real circle of
 * confusion for the lens in use, sweeps the pinwheel through the exposure time,
 * applies exposure in linear light, and adds noise based on light collected.
 *
 * Artwork coordinates are fractions of the picture width as seen with a 50 mm
 * lens from 1.5 m. Any other lens or distance scales each layer about the
 * centre of the picture by its own amount, which is what makes perspective.
 */
(function () {
  'use strict';

  const W = 1536, H = 1024;          // drawing units for one 50 mm picture, 3:2
  const REF_F = 50, REF_D = 1500;    // mm: the lens and distance the artwork is drawn for
  // mm from the pinwheel to each layer, away from the camera
  const BEHIND = { far: 38500, mid: 4500, near: -750 };
  const GROUND = 1100;               // mm from the camera's height down to the ground
  // artwork areas: x, y, width, height in picture widths, then texels per picture width
  const WIDE = [-0.6, -0.4, 2.2, 22 / 15];
  const AREAS = {
    far: WIDE.concat(1396), mid: WIDE.concat(1396), near: WIDE.concat(1396),
    subject: [0.33, 0.2, 0.2, 1.2, 2000]
  };
  const SENSOR_W = 36;               // mm
  const WHEEL = { x: 0.43, y: 0.285, r: 0.165 }; // in units of picture width
  const TURNS_PER_SECOND = 2;

  // Radius of the blur disc for something `dist` mm away when focused at `focus`,
  // as a fraction of picture width.
  function blurRadius(f, N, focus, dist) {
    const c = (f / N) * (f / (focus - f)) * Math.abs(dist - focus) / dist;
    return c / SENSOR_W / 2;
  }

  function rng(seed) {
    return function () {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return [c, c.getContext('2d', { willReadFrequently: true })];
  }

  // A canvas covering one artwork area, still drawn in W x H units.
  function makeLayer(area) {
    const made = makeCanvas(Math.round(area[2] * area[4]), Math.round(area[3] * area[4]));
    made[1].scale(area[4] / W, area[4] / W);
    made[1].translate(-area[0] * W, -area[1] * W);
    return made;
  }
  const LEFT = WIDE[0] * W, RIGHT = LEFT + WIDE[2] * W;
  const TOP = WIDE[1] * W, BOTTOM = TOP + WIDE[3] * W;

  /* ---------- painting the layers ---------- */

  function paintFar() {
    const [c, g] = makeLayer(AREAS.far);
    const r = rng(11);
    // the sky is left clear here; the shader fills it in

    // two ridges of hills
    [['#6d7791', 0.5, 46, 0.0042], ['#4c5a70', 0.565, 34, 0.0071]].forEach(function (h, k) {
      g.fillStyle = h[0];
      g.beginPath();
      g.moveTo(LEFT, H);
      for (let x = LEFT; x <= RIGHT + 6; x += 6) {
        g.lineTo(x, H * h[1] + Math.sin(x * h[3] + k * 2) * h[2] + Math.sin(x * h[3] * 2.7) * h[2] * 0.35);
      }
      g.lineTo(RIGHT + 6, H);
      g.fill();
    });

    // a row of houses
    let x = LEFT - 30;
    const walls = ['#8a5f52', '#b08a68', '#5f6f7d', '#a1705a', '#7d7f78'];
    let n = 0;
    while (x < RIGHT) {
      const w = 130 + r() * 90, h = 130 + r() * 120, top = H * 0.73 - h;
      g.fillStyle = walls[n++ % walls.length];
      g.fillRect(x, top, w, h + 40);
      g.fillStyle = '#3b3439';
      g.beginPath();
      g.moveTo(x - 10, top + 2);
      g.lineTo(x + w / 2, top - 52 - r() * 26);
      g.lineTo(x + w + 10, top + 2);
      g.fill();
      for (let wy = top + 24; wy < top + h - 30; wy += 52) {
        for (let wx = x + 20; wx < x + w - 32; wx += 42) {
          g.fillStyle = r() > 0.45 ? '#ffd48a' : '#39424f';
          g.fillRect(wx, wy, 22, 30);
          g.fillStyle = '#2d2a2e';
          g.fillRect(wx + 10, wy, 2, 30);
          g.fillRect(wx, wy + 14, 22, 2);
        }
      }
      x += w + 4;
    }

    const ground = g.createLinearGradient(0, H * 0.72, 0, H);
    ground.addColorStop(0, '#56654a');
    ground.addColorStop(1, '#34432f');
    g.fillStyle = ground;
    g.fillRect(LEFT, H * 0.725, RIGHT - LEFT, BOTTOM);
    return c;
  }

  const POSTS = [[-0.035, 0.06], [0.62, 0.04], [1.045, 0.09]];
  const STRINGS = [
    { x0: -0.7, y0: 0.06, x1: -0.035, y1: 0.07, sag: 0.10, n: 9 },
    { x0: 1.045, y0: 0.10, x1: 1.7, y1: 0.07, sag: 0.10, n: 9 },
    { x0: -0.035, y0: 0.07, x1: 0.62, y1: 0.05, sag: 0.10, n: 9 },
    { x0: -0.035, y0: 0.2, x1: 0.62, y1: 0.17, sag: 0.05, n: 10 },
    { x0: 0.62, y0: 0.17, x1: 1.045, y1: 0.2, sag: 0.04, n: 7 },
    { x0: 0.62, y0: 0.05, x1: 1.045, y1: 0.10, sag: 0.085, n: 6 }
  ];

  function stringPoint(s, t) {
    return [s.x0 + (s.x1 - s.x0) * t, s.y0 + (s.y1 - s.y0) * t + s.sag * 4 * t * (1 - t)];
  }

  const LIGHTS = [];
  STRINGS.forEach(function (s) {
    for (let i = 0; i < s.n; i++) {
      const p = stringPoint(s, (i + 0.5) / s.n);
      if (p[0] > WIDE[0] && p[0] < WIDE[0] + WIDE[2]) LIGHTS.push([p[0], p[1] + 0.008]);
    }
  });
  // the artwork mirrors past its edges, so the nearest lights do too
  LIGHTS.slice().forEach(function (l) {
    const a = 2 * WIDE[0] - l[0], b = 2 * (WIDE[0] + WIDE[2]) - l[0];
    if (a > -1.1) LIGHTS.push([a, l[1]]);
    if (b < 2.1) LIGHTS.push([b, l[1]]);
  });

  function paintMid() {
    const [c, g] = makeLayer(AREAS.mid);
    const r = rng(5);
    // posts and wires that carry the string lights
    g.fillStyle = '#2e2a2b';
    POSTS.forEach(function (p) { g.fillRect(p[0] * W - 6, p[1] * W, 12, H); });
    g.strokeStyle = '#25272b';
    g.lineWidth = 3;
    STRINGS.forEach(function (s) {
      g.beginPath();
      for (let i = 0; i <= 40; i++) {
        const p = stringPoint(s, i / 40);
        g.lineTo(p[0] * W, p[1] * W);
      }
      g.stroke();
    });
    // picket fence
    const top = H * 0.7;
    g.fillStyle = '#a9a391';
    g.fillRect(LEFT, top + 46, RIGHT - LEFT, 14);
    g.fillRect(LEFT, top + 122, RIGHT - LEFT, 14);
    for (let x = -8 - 54 * 18; x < RIGHT; x += 54) {
      const j = r() * 8;
      g.fillStyle = r() > 0.5 ? '#cfc8b4' : '#c2bba8';
      g.beginPath();
      g.moveTo(x, top + 18 + j);
      g.lineTo(x + 17, top + j);
      g.lineTo(x + 34, top + 18 + j);
      g.lineTo(x + 34, top + 180);
      g.lineTo(x, top + 180);
      g.fill();
    }
    // grass at the foot of the fence
    for (let i = 0; i < 2000; i++) {
      const x = LEFT + r() * (RIGHT - LEFT), h = 20 + r() * 45, y = top + 190 + r() * 20;
      g.strokeStyle = ['#4f6b3c', '#3d5733', '#69834a'][Math.floor(r() * 3)];
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 18, y - h);
      g.stroke();
    }
    g.fillStyle = '#3f5733';
    g.fillRect(LEFT, top + 180, RIGHT - LEFT, BOTTOM);
    // lawn, with longer blades nearer the camera
    for (let i = 0; i < 5200; i++) {
      const k = Math.sqrt(r()), x = LEFT + r() * (RIGHT - LEFT), y = top + 195 + k * (BOTTOM - top - 195);
      g.strokeStyle = ['#4a663a', '#36502d', '#587546'][Math.floor(r() * 3)];
      g.lineWidth = 2.5 + k * 3;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 22, y - 14 - k * 34);
      g.stroke();
    }
    return c;
  }

  function paintSubject() {
    const [c, g] = makeLayer(AREAS.subject);
    const x = WHEEL.x * W, y = WHEEL.y * W;
    const wood = g.createLinearGradient(x - 9, 0, x + 9, 0);
    wood.addColorStop(0, '#e2bd86');
    wood.addColorStop(0.5, '#c2935a');
    wood.addColorStop(1, '#7c5730');
    g.fillStyle = wood;
    g.fillRect(x - 9, y, 18, 2 * H);
    g.fillStyle = 'rgba(80,50,20,.45)';
    for (let i = 0; i < 56; i++) g.fillRect(x - 7 + (i * 5) % 13, y + 30 + i * 27, 1.5, 18);
    // luggage tag: fine detail that shows sharpness and camera shake
    const ty = y + WHEEL.r * W + 62;
    g.save();
    g.translate(x, ty);
    g.rotate(-0.06);
    g.fillStyle = '#f1e7cf';
    g.fillRect(-74, -34, 148, 68);
    g.strokeStyle = '#8f3325';
    g.lineWidth = 3;
    g.strokeRect(-67, -27, 134, 54);
    g.fillStyle = '#2b2724';
    g.font = '700 27px Bahnschrift, "DIN Alternate", Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText('WINDY', 0, 1);
    g.font = '15px Bahnschrift, "DIN Alternate", Arial, sans-serif';
    g.fillText('hold on tight', 0, 19);
    g.restore();
    return c;
  }

  function paintWheel() {
    const S = 1024;
    const [c, g] = makeCanvas(S, S);
    g.translate(S / 2, S / 2);
    const R = S / 2 - 8;
    const front = ['#e8452f', '#f6c445', '#2c9c97', '#f3ead6'];
    const back = ['#a82a1c', '#c98e18', '#176863', '#c9bb9c'];
    for (let i = 0; i < 8; i++) {
      g.save();
      g.rotate(i * Math.PI / 4);
      // back of the paper
      g.fillStyle = back[i % 4];
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(R * 0.94, -R * 0.06);
      g.lineTo(R * 0.7, R * 0.42);
      g.closePath();
      g.fill();
      // folded front
      const s = g.createLinearGradient(0, 0, R * 0.8, R * 0.3);
      s.addColorStop(0, back[i % 4]);
      s.addColorStop(0.35, front[i % 4]);
      s.addColorStop(1, front[i % 4]);
      g.fillStyle = s;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(R * 0.6, -R * 0.2, R * 0.94, -R * 0.06);
      g.quadraticCurveTo(R * 0.62, R * 0.05, 0, 0);
      g.fill();
      if (i % 2 === 0) {
        g.fillStyle = 'rgba(255,255,255,.75)';
        for (let d = 0; d < 3; d++) {
          g.beginPath();
          g.arc(R * (0.5 + d * 0.12), R * (0.1 + d * 0.035), 9, 0, 7);
          g.fill();
        }
      }
      g.restore();
    }
    g.fillStyle = '#7b5a1c';
    g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill();
    g.fillStyle = '#f0cd6d';
    g.beginPath(); g.arc(-4, -4, 32, 0, 7); g.fill();
    return c;
  }

  function paintNear() {
    const [c, g] = makeLayer(AREAS.near);
    const r = rng(23);
    for (let i = 0; i < 150; i++) {
      const left = r() < 0.5;
      const x = left ? r() * W * 0.3 : W * (0.68 + r() * 0.34);
      const h = 90 + r() * 190, lean = (r() - 0.5) * 120;
      g.strokeStyle = ['#2f4a2a', '#48683a', '#5f7f43'][Math.floor(r() * 3)];
      g.lineWidth = 6 + r() * 7;
      g.lineCap = 'round';
      g.beginPath();
      const root = W * (left ? 0.13 : 0.85); // stems gather towards the root, below the 50 mm frame
      g.moveTo(root + (x - root) * 0.45, BOTTOM + 10);
      g.lineTo(x, H + 10);
      g.quadraticCurveTo(x, H - h * 0.6, x + lean, H - h);
      g.stroke();
    }
    [[0.07, 0.8], [0.19, 0.89], [0.84, 0.83], [0.95, 0.76], [0.75, 0.92]].forEach(function (f, k) {
      const x = f[0] * W, y = f[1] * H;
      g.strokeStyle = '#3f5c33';
      g.lineWidth = 8;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 12, H + 10); g.lineTo(x + 12, BOTTOM + 10); g.stroke();
      g.fillStyle = k % 2 ? '#e9dff0' : '#d66a8d';
      for (let p = 0; p < 9; p++) {
        const a = p * Math.PI * 2 / 9;
        g.beginPath();
        g.ellipse(x + Math.cos(a) * 30, y + Math.sin(a) * 30, 24, 11, a, 0, 7);
        g.fill();
      }
      g.fillStyle = '#e7b53c';
      g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill();
    });
    return c;
  }

  /* ---------- shader ---------- */

  function vec4(a) {
    return 'vec4(' + a.slice(0, 4).map(function (n) { return n.toFixed(5); }).join(',') + '), ' + a[4].toFixed(1);
  }
  // where the ground meets a layer, in artwork coordinates
  function groundLine(behind) {
    return (1 / 3 + GROUND / (REF_D + behind) * REF_F / SENSOR_W).toFixed(5);
  }

  const VERT = `#version 300 es
  in vec2 pos; out vec2 uv;
  void main(){ uv = vec2(pos.x*.5+.5, .5-pos.y*.5); gl_Position = vec4(pos,0.,1.); }`;

  // lit: true for the movable-sun version used by the light lesson
  function fragment(lit) { return `#version 300 es
  ${lit ? '#define DAYLIGHT' : ''}
  precision highp float;
  in vec2 uv; out vec4 outColor;
  uniform sampler2D uFar, uMid, uSubject, uWheel, uNear;
  uniform float uRFar, uRMid, uRSubject, uRNear, uRLight; // blur radii, fraction of width
  uniform vec4  uScale;     // size of far, mid, subject, near against the artwork
  uniform float uNearAlpha; // fades plants out once the camera has passed them
  uniform vec4  uStep;      // sideways shift of far, mid, subject, near after a step
  uniform float uTilt;      // camera roll, radians
  uniform float uPoly;      // 0 = round aperture, 1 = seven-sided
  uniform float uSweep;     // radians turned during the exposure
  uniform vec2  uShake;     // camera movement during the exposure
  uniform float uGain;      // overall exposure multiplier
  uniform float uNoise;     // noise variance per unit signal
  uniform float uPixel;     // one screen pixel, fraction of width
  uniform vec3  uView;      // crop centre x, y and scale
  uniform vec3  uWheelPos;  // x, y, radius
  uniform vec2  uLights[${LIGHTS.length}];
  const float PI = 3.14159265;

  float polygon(float a){
    float s = 2.*PI/7.;
    return mix(1., cos(PI/7.)/cos(mod(a, s)-PI/7.), uPoly);
  }
  vec2 path(float t){ // a slightly curved wobble, t in 0..1
    return uShake*(t-.5) + vec2(-uShake.y, uShake.x)*.35*sin(t*PI*1.6);
  }
  const vec2 AXIS = vec2(.5, 1./3.);
  // area: artwork rectangle; density: texels per picture width; base: lowest visible y
  vec4 layer(sampler2D tex, vec4 area, float density, vec2 screen, float r, float scale, float base){
    vec2 p = AXIS + (screen-AXIS)/scale;
    float sh = length(uShake)/scale;
    r /= scale;
    float flatLod = log2(max(density*uPixel/scale, 1.));
    if (r < .0004 && sh < .0004)
      return textureLod(tex, (p-area.xy)/area.zw, flatLod)*step(p.y, base);
    float lod = max(flatLod, log2(max(r*density*.26, sh*density*.05)+.0001));
    vec4 sum = vec4(0.);
    for (int i=0;i<72;i++){
      float f = float(i);
      float a = f*2.39996323;
      float rr = r*sqrt((f+.5)/72.)*polygon(a);
      vec2 q = p + vec2(cos(a),sin(a))*rr + path(fract(f*.754877))/scale;
      sum += textureLod(tex, (q-area.xy)/area.zw, lod)*step(q.y, base);
    }
    return sum/72.;
  }
  vec4 wheel(vec2 screen){
    vec4 sum = vec4(0.);
    float scale = uScale.z;
    vec2 d0 = AXIS + (screen-AXIS)/scale - uWheelPos.xy;
    float r = uRSubject/scale;
    if (length(d0) > uWheelPos.z + r*1.1 + length(uShake)*1.2/scale) return sum;
    float flatLod = max(0., log2(512./uWheelPos.z*uPixel/scale)-.5);
    float lod = max(flatLod, max(clamp(log2(uSweep*512./96.+.0001), 0., 3.), log2(r*512./uWheelPos.z*.3+.0001)));
    for (int i=0;i<96;i++){
      float t = (float(i)+.5)/96.;
      float b = float(i)*2.39996323;
      vec2 disc = vec2(cos(b),sin(b))*sqrt(uSweep > 0. ? fract((float(i)+.5)*.754877) : t)*r*polygon(b);
      vec2 d = (d0 + path(t)/scale + disc)/uWheelPos.z;
      float a = .22 - uSweep*(t-.5);
      d = mat2(cos(a),sin(a),-sin(a),cos(a))*d;
      if (abs(d.x)<1. && abs(d.y)<1.) sum += textureLod(uWheel, d*.5+.5, lod);
    }
    return sum/96.;
  }
  vec3 lights(vec2 p){
    float r0 = .0034*uScale.y;
    float r = sqrt(r0*r0 + uRLight*uRLight);
    float edge = max(uPixel, r*.05);
    bool shaking = length(uShake) > .0004;
    int n = shaking ? 12 : 1;
    float sum = 0.;
    for (int k=0;k<n;k++){
      vec2 q = p + (shaking ? path((float(k)+.5)/float(n)) : vec2(0.));
      for (int i=0;i<${LIGHTS.length};i++){
        vec2 d = q - AXIS - (uLights[i]-AXIS)*uScale.y;
        float l = length(d);
        if (l > r*1.1 + .08*uScale.y) continue;
        float rp = r*polygon(atan(d.y,d.x));
        sum += (1.-smoothstep(rp-edge, rp+edge, l))*24.*r0*r0/(r*r);
        sum += .05*exp(-l*l/(.0006*uScale.y*uScale.y));
      }
    }
    return vec3(1.,.66,.32)*sum/float(n);
  }
  float hash(vec2 p){
    vec3 q = fract(vec3(p.xyx)*.1031);
    q += dot(q, q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float gauss(vec2 p){
    return sqrt(-2.*log(max(hash(p),1e-4)))*cos(6.2831853*hash(p+71.7));
  }
  vec3 duskSky(float y){ // picture height, as the far layer sees it
    float t = clamp((y+.4)/.84, 0., 1.);
    vec3 c = mix(vec3(29,49,87), vec3(49,80,124), clamp(t/.476,0.,1.));
    c = mix(c, vec3(114,135,166), clamp((t-.476)/.236,0.,1.));
    c = mix(c, vec3(217,165,140), clamp((t-.712)/.183,0.,1.));
    c = mix(c, vec3(240,189,138), clamp((t-.895)/.105,0.,1.));
    return pow((c/255.+.055)/1.055, vec3(2.4));
  }
  #ifdef DAYLIGHT
  ${lit ? PhotoLight.GLSL : ''}
  #else
  ${lit ? '' : PhotoFrame.GLSL}
  #endif
  vec2 stepped(vec2 p, float shift, float scale){ return p + vec2(shift*scale, 0.); }
  vec3 over(vec3 base, vec4 top){ return base*(1.-top.a)+top.rgb; }

  void main(){
    vec2 p = (uv-.5)*vec2(1.,2./3.)*uView.z;
    p = mat2(cos(uTilt),sin(uTilt),-sin(uTilt),cos(uTilt))*p + uView.xy;
    vec4 far = layer(uFar, ${vec4(AREAS.far)}, stepped(p, uStep.x, uScale.x), uRFar, uScale.x, 99.);
    vec4 mid = layer(uMid, ${vec4(AREAS.mid)}, stepped(p, uStep.y, uScale.y), uRMid, uScale.y, 99.);
    #ifdef DAYLIGHT
    vec3 upright = shine(vec3(0.,0.,1.), 1.), flatGround = shine(vec3(0.,1.,0.), 1.);
    vec3 c = daySky(p);
    vec3 haze = c;
    far.rgb *= mix(upright, flatGround, smoothstep(.485,.5,p.y));
    mid.rgb *= mix(upright, flatGround, smoothstep(.56,.6,p.y));
    c = over(over(c, far), mid);
    c = over(c, statue(p));
    vec4 near = layer(uNear, ${vec4(AREAS.near)}, p, uRNear, uScale.w, ${groundLine(BEHIND.near)});
    near.rgb *= .5*(upright+flatGround) + uSunCol*max(0.,-uSun.z)*.55; // leaves and petals let light through
    c = over(c, near);
    c += max(haze-uTop*2., 0.)*.03; // flare
    c *= uLevel*uBalance;
    #else
    vec3 c = over(duskSky(AXIS.y+(p.y-AXIS.y)/uScale.x), far);
    c = over(c, mid);
    c = over(c, gardenPath(p));
    c += lights(stepped(p, uStep.y, uScale.y));
    c = over(c, layer(uSubject, ${vec4(AREAS.subject)}, stepped(p, uStep.z, uScale.z), uRSubject, uScale.z, ${groundLine(0)}));
    c = over(c, wheel(stepped(p, uStep.z, uScale.z)));
    if (uNearAlpha > 0.)
      c = over(c, layer(uNear, ${vec4(AREAS.near)}, stepped(p, uStep.w, uScale.w), uRNear, uScale.w, ${groundLine(BEHIND.near)})*uNearAlpha);
    #endif

    c *= uGain;
    vec2 cell = floor(p*1000.);
    vec3 n = vec3(gauss(cell), gauss(cell+311.), gauss(cell+743.));
    n = mix(vec3(n.g), n, .6);
    c += n*sqrt(max(c,0.)*uNoise + uNoise*.004);
    c = max(c, 0.);
    c = mix(c, .75+.25*(1.-exp(-(c-.75)/.25)), step(.75, c));
    c = mix(c*12.92, 1.055*pow(c, vec3(1./2.4))-.055, step(.0031308, c));
    outColor = vec4(c, 1.);
  }`; }

  /* Shader for the school scenes: up to seven layers from venues.js. */
  const MAX_LAYERS = 7, VENUE_UNIT = 5;
  function venueFragment() {
    const each = Array.from({ length: MAX_LAYERS }, function (_, n) { return n; });
    return `#version 300 es
  precision highp float;
  in vec2 uv; out vec4 outColor;
  ${each.map(function (n) { return 'uniform sampler2D uTex' + n + ';'; }).join(' ')}
  uniform int uCount;
  uniform vec4 uArea[${MAX_LAYERS}], uSpot[${MAX_LAYERS}]; // spot: x, y, radius, floor
  uniform vec4 uLook[${MAX_LAYERS}];  // blur radius, texels per width, movement, brightness
  uniform vec3 uTint[${MAX_LAYERS}];
  uniform vec2 uShake, uCentre;
  uniform float uPoly, uSpan, uGain, uNoise, uPixel;
  uniform vec3 uBalance;
  const float PI = 3.14159265;
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  float gauss(vec2 p){ return sqrt(-2.*log(max(hash(p),1e-4)))*cos(6.2831853*hash(p+71.7)); }
  float polygon(float a){ float s = 2.*PI/7.; return mix(1., cos(PI/7.)/cos(mod(a, s)-PI/7.), uPoly); }
  vec2 path(float t){ return uShake*(t-.5) + vec2(-uShake.y, uShake.x)*.35*sin(t*PI*1.6); }
  vec4 take(sampler2D tex, vec4 area, vec4 look, vec2 p){
    float move = abs(look.z)+length(uShake);
    float flatLod = log2(max(look.y*uPixel, 1.));
    if (look.x < .0002 && move < .0003) return textureLod(tex, (p-area.xy)/area.zw, flatLod);
    float lod = max(flatLod, log2(max(look.x*.26, move*.03)*look.y+.0001));
    vec4 sum = vec4(0.);
    for (int i=0;i<72;i++){
      float f = float(i), a = f*2.39996323, t = fract(f*.754877);
      vec2 q = p + vec2(cos(a),sin(a))*look.x*sqrt((f+.5)/72.)*polygon(a) + path(t) + vec2(look.z*(t-.5), 0.);
      sum += textureLod(tex, (q-area.xy)/area.zw, lod);
    }
    return sum/72.;
  }
  void main(){
    vec2 p = (uv-.5)*vec2(1.,2./3.)*uSpan + uCentre;
    vec3 c = vec3(0.);
    ${each.map(function (n) {
      return `if (uCount > ${n}) {
      vec4 l = take(uTex${n}, uArea[${n}], uLook[${n}], p);
      vec2 d = (p-uSpot[${n}].xy)/uSpot[${n}].z;
      c = c*(1.-l.a) + l.rgb*uTint[${n}]*uLook[${n}].w*mix(uSpot[${n}].w, 1., exp(-dot(d,d)));
    }`;
    }).join('\n    ')}
    c *= uGain*uBalance;
    vec2 cell = floor(uv*vec2(1000.,667.)*min(1., uSpan*1.6));
    vec3 n = vec3(gauss(cell), gauss(cell+311.), gauss(cell+743.));
    n = mix(vec3(n.g), n, .6);
    c += n*sqrt(max(c,0.)*uNoise + uNoise*.004);
    c = max(c, 0.);
    c = mix(c, .75+.25*(1.-exp(-(c-.75)/.25)), step(.75, c));
    c = mix(c*12.92, 1.055*pow(c, vec3(1./2.4))-.055, step(.0031308, c));
    outColor = vec4(c, 1.);
  }`;
  }

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  // Upload as premultiplied *linear* colour stored with sRGB encoding, so the
  // GPU filters and blurs in linear light without dark fringes.
  const toLinear = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const v = i / 255;
    toLinear[i] = v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }
  const toSrgb = new Uint8Array(4097);
  for (let i = 0; i <= 4096; i++) {
    const v = i / 4096;
    toSrgb[i] = Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));
  }

  function upload(gl, unit, canvas, wrap) {
    const w = canvas.width, h = canvas.height;
    const px = canvas.getContext('2d').getImageData(0, 0, w, h).data;
    const out = new Uint8Array(px.length);
    for (let i = 0; i < px.length; i += 4) {
      const a = px[i + 3] / 255;
      if (!a) continue;
      out[i] = toSrgb[Math.round(toLinear[px[i]] * a * 4096)];
      out[i + 1] = toSrgb[Math.round(toLinear[px[i + 1]] * a * 4096)];
      out[i + 2] = toSrgb[Math.round(toLinear[px[i + 2]] * a * 4096)];
      out[i + 3] = px[i + 3];
    }
    gl.activeTexture(gl.TEXTURE0 + unit);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, out);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  function createScene(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
    if (!gl) return null;
    let programs = {}, u, streetReady = false;
    const pictures = new Map(); // painted venue layers, most recently used last

    // The light lesson's shader is only built the first time it is needed.
    function use(kind) {
      if (!programs[kind]) programs[kind] = build(kind);
      gl.useProgram(programs[kind].prog);
      u = programs[kind].u;
    }

    function build(kind) {
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, kind === 'venue' ? venueFragment() : fragment(kind === 'day')));
      gl.bindAttribLocation(prog, 0, 'pos');
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const found = {};
      const u = function (name) {
        if (!(name in found)) found[name] = gl.getUniformLocation(prog, name);
        return found[name];
      };
      if (kind === 'venue') {
        for (let n = 0; n < MAX_LAYERS; n++) gl.uniform1i(u('uTex' + n), VENUE_UNIT + n);
        return { prog: prog, u: u };
      }
      ['uFar', 'uMid', 'uSubject', 'uWheel', 'uNear'].forEach(function (t, i) { gl.uniform1i(u(t), i); });
      gl.uniform2fv(u('uLights'), new Float32Array(LIGHTS.flat()));
      gl.uniform3f(u('uWheelPos'), WHEEL.x, WHEEL.y, WHEEL.r);
      return { prog: prog, u: u };
    }

    function setup() {
      programs = {};
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      pictures.clear();
      streetReady = false;
    }

    // The street scene is only painted when a camera skill lesson needs it.
    function paintStreet() {
      if (streetReady) return;
      streetReady = true;
      [paintFar, paintMid, paintSubject, paintWheel, paintNear]
        .forEach(function (t, i) { upload(gl, i, t(), i < 2 || i === 4 ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); });
    }
    function picture(unit, key, layer) {
      const area = layer.area || PhotoVenues.FULL;
      let texture = pictures.get(key);
      pictures.delete(key);
      if (!texture) {
        const made = makeCanvas(Math.round(area[2] * area[4]), Math.round(area[3] * area[4]));
        made[1].scale(area[4] / 1000, area[4] / 1000);
        made[1].translate(-area[0] * 1000, -area[1] * 1000);
        layer.paint(made[1]);
        texture = upload(gl, unit, made[0], gl.CLAMP_TO_EDGE);
      }
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      pictures.set(key, texture);
      if (pictures.size > 18) {
        const oldest = pictures.keys().next().value;
        gl.deleteTexture(pictures.get(oldest));
        pictures.delete(oldest);
      }
      return area;
    }

    function renderVenue(s, w) {
      const id = s.venue.id, st = s.venue.st, venue = PhotoVenues.VENUES[id];
      const layers = venue.layers(st), f = s.focal, zoom = f / venue.lens;
      const N = 1.4 * Math.pow(2, s.a / 2), time = Math.pow(2, s.s) / 1000;
      const crop = s.venue.view || [venue.aim[0], venue.aim[1], 1];
      const span = crop[2] / zoom, focus = PhotoVenues.focusOf(id, st) * 1000;
      use('venue');
      const areas = [], looks = [], tints = [], spots = [];
      layers.forEach(function (l, n) {
        const a = picture(VENUE_UNIT + n, id + ' ' + l.key, l);
        const perMetre = venue.lens / SENSOR_W / l.at; // artwork widths per metre at this distance
        const own = l.tint || [1, 1, 1], all = l.glow ? [1, 1, 1] : venue.tint || [1, 1, 1];
        areas.push(a[0], a[1], a[2], a[3]);
        looks.push(blurRadius(f, N, focus, l.at * 1000) / zoom, a[4], (l.speed || 0) * time * perMetre, l.glow || 1);
        tints.push(own[0] * all[0], own[1] * all[1], own[2] * all[2]);
        spots.push.apply(spots, l.spot || [0, 0, 1, 1]);
      });
      const shake = s.handheld ? Math.min(0.045, time * 0.075 * f / REF_F) / zoom : 0;
      gl.uniform1i(u('uCount'), layers.length);
      gl.uniform4fv(u('uArea'), areas);
      gl.uniform4fv(u('uLook'), looks);
      gl.uniform3fv(u('uTint'), tints);
      gl.uniform4fv(u('uSpot'), spots);
      gl.uniform2f(u('uShake'), shake * 0.86, shake * 0.5);
      gl.uniform2f(u('uCentre'), crop[0], crop[1]);
      gl.uniform1f(u('uPoly'), Math.min(1, s.a / 2));
      gl.uniform1f(u('uSpan'), span);
      gl.uniform1f(u('uGain'), Math.pow(2, s.ev + (venue.bias || 0)));
      gl.uniform1f(u('uNoise'), 6e-5 * Math.pow(2, s.i));
      gl.uniform1f(u('uPixel'), span / w);
      gl.uniform3fv(u('uBalance'), PhotoLight.balance(s.venue.w));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    setup();

    let last = null;
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
    canvas.addEventListener('webglcontextrestored', function () { setup(); if (last) render(last); });

    /* s: { a, s, i } as stop indices (may be fractional while easing),
       focal, distance and focus in mm, ev, windy, handheld, view: [x, y, scale],
       light: ring positions { z, h, c, w } in the light lesson, otherwise null,
       frame: PhotoFrame.frame() result in the composition lesson, otherwise null,
       venue: { id, st, w, view } in a school assignment, otherwise null */
    function render(s) {
      last = s;
      const w = Math.min(1500, Math.round(canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1)));
      const h = Math.round(w * 2 / 3);
      if (!w) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      if (s.venue) return renderVenue(s, w);
      paintStreet();
      use(s.light ? 'day' : 'dusk');
      if (s.light) {
        const d = PhotoLight.daylight(s.light);
        gl.uniform3fv(u('uSun'), d.dir);
        gl.uniform3fv(u('uSunCol'), d.sun);
        gl.uniform3fv(u('uSkyCol'), d.sky);
        gl.uniform3fv(u('uTop'), d.top);
        gl.uniform3fv(u('uHorizon'), d.horizon);
        gl.uniform3fv(u('uBalance'), d.balance);
        gl.uniform1f(u('uSoft'), d.soft);
        gl.uniform1f(u('uDisc'), d.disc);
        gl.uniform1f(u('uLevel'), d.level);
      }
      const fr = s.frame, view = fr ? fr.view : s.view;
      gl.uniform4fv(u('uStep'), fr ? fr.shift : [0, 0, 0, 0]);
      gl.uniform1f(u('uTilt'), fr ? fr.tilt : 0);
      gl.uniform4f(u('uPath'), fr ? 1 : 0, fr ? fr.side : 0, s.focal / REF_F, s.distance / 1000);
      const N = 1.4 * Math.pow(2, s.a / 2);
      const time = Math.pow(2, s.s) / 1000;
      const f = s.focal, D = s.distance, F = s.focus;
      const far = D + BEHIND.far, mid = D + BEHIND.mid, near = Math.max(120, D + BEHIND.near);
      function size(d, behind) { return f / REF_F * (REF_D + behind) / d; }
      gl.uniform4f(u('uScale'), size(far, BEHIND.far), size(mid, BEHIND.mid), size(D, 0), size(near, BEHIND.near));
      gl.uniform1f(u('uNearAlpha'), Math.max(0, Math.min(1, (D + BEHIND.near - 120) / 130)));
      gl.uniform1f(u('uRFar'), blurRadius(f, N, F, far));
      gl.uniform1f(u('uRMid'), blurRadius(f, N, F, mid));
      gl.uniform1f(u('uRLight'), blurRadius(f, N, F, mid));
      gl.uniform1f(u('uRNear'), blurRadius(f, N, F, near));
      gl.uniform1f(u('uRSubject'), blurRadius(f, N, F, D));
      gl.uniform1f(u('uPoly'), Math.min(1, s.a / 2));
      gl.uniform1f(u('uSweep'), s.windy ? Math.min(1, time * TURNS_PER_SECOND) * 2 * Math.PI : 0);
      const shake = s.handheld ? Math.min(0.045, time * 0.075 * f / REF_F) : 0;
      gl.uniform2f(u('uShake'), shake * 0.86, shake * 0.5);
      gl.uniform1f(u('uGain'), Math.pow(2, s.ev));
      gl.uniform1f(u('uNoise'), 6e-5 * Math.pow(2, s.i));
      gl.uniform1f(u('uPixel'), view[2] / w);
      gl.uniform3f(u('uView'), view[0], view[1], view[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    return { render: render };
  }

  window.PhotoScene = { create: createScene };
})();
