/* Daylight for the light lesson: what the sun and sky look like for a given
 * direction, height, cloud and white balance, and the gnome they fall on. */
(function () {
  'use strict';

  // One row per mark on the sun height ring. Colours are linear RGB, seen at 5200 K.
  const HEIGHT = [2, 10, 25, 45, 70]; // degrees
  const SUN = [[1.3, 0.50, 0.16], [3.2, 1.95, 1.0], [4.5, 3.8, 2.9], [5, 4.7, 4.2], [5.4, 5.15, 4.7]];
  const SHADE = [[0.52, 0.6, 0.95], [0.62, 0.74, 1.05], [0.66, 0.8, 1.06], [0.7, 0.84, 1.08], [0.72, 0.86, 1.08]];
  const TOP = [[0.10, 0.17, 0.42], [0.18, 0.34, 0.74], [0.20, 0.44, 1.0], [0.18, 0.42, 1.02], [0.17, 0.40, 1.0]];
  const HORIZON = [[1.5, 0.68, 0.32], [1.5, 1.12, 0.78], [1.1, 1.35, 1.65], [0.95, 1.28, 1.7], [0.95, 1.28, 1.7]];
  // One row per mark on the cloud ring.
  const DIRECT = [1, 0.6, 0.2, 0], SKYLIGHT = [1, 1.4, 2, 2.1], SOFT = [0.03, 0.16, 0.5, 1];
  // Gains that make light of each colour temperature look neutral.
  const BALANCE = [[0.61, 1, 2.26], [0.78, 1, 1.44], [1, 1, 1], [1.17, 1, 0.81], [1.32, 1, 0.71]];

  function mix(a, b, t) {
    return Array.isArray(a) ? a.map(function (v, k) { return v + (b[k] - v) * t; }) : a + (b - a) * t;
  }
  function at(list, n) {
    const k = Math.min(list.length - 2, Math.floor(n));
    return mix(list[k], list[k + 1], n - k);
  }
  function times(v, k) { return v.map(function (x) { return x * k; }); }
  function lum(v) { return 0.21 * v[0] + 0.72 * v[1] + 0.07 * v[2]; }

  /* v: ring positions { z, h, c, w }, which may be fractional while easing */
  function daylight(v) {
    const el = at(HEIGHT, v.h) * Math.PI / 180, az = v.z * Math.PI / 4;
    const dir = [-Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
    const cover = v.c / 3, towards = Math.max(0, -dir[2]);
    const sun = times(at(SUN, v.h), at(DIRECT, v.c));
    const grey = lum(at(SHADE, v.h));
    const sky = times(mix(at(SHADE, v.h), [grey * 0.96, grey, grey * 1.06], cover), at(SKYLIGHT, v.c));
    const bright = 0.8 + 0.96 * towards * (1 - cover);
    const overcast = times([0.97, 1, 1.05], lum(sky) * 0.8);
    const top = times(mix(at(TOP, v.h), overcast, cover), bright);
    const horizon = times(mix(at(HORIZON, v.h), overcast, cover), bright);
    // the meter averages the sky and whatever faces the camera
    const facing = lum(sky) + lum(sun) * (0.75 * Math.max(0, dir[2]) + 0.25 * Math.abs(dir[0]));
    const level = 1 / (0.6 * facing + 0.55 * (lum(top) + lum(horizon)));
    return { dir: dir, sun: sun, sky: sky, top: top, horizon: horizon, level: level,
      soft: at(SOFT, v.c), disc: at(DIRECT, v.c), balance: at(BALANCE, v.w) };
  }

  const GLSL = `
  uniform vec3 uSun, uSunCol, uSkyCol, uTop, uHorizon, uBalance;
  uniform float uSoft, uDisc, uLevel;

  vec3 shine(vec3 n, float sh){ // light arriving at a surface facing n
    float d = clamp((dot(n,uSun)+uSoft*.5)/(1.+uSoft*.5), 0., 1.);
    return uSkyCol*(.75+.45*n.y) + uSunCol*d*sh;
  }
  vec3 daySky(vec2 p){
    float up = (AXIS.y-p.y)*.72; // tangent of the angle above the horizon, 50 mm lens
    vec3 c = mix(uHorizon, uTop, 1.-exp(-max(up,0.)*5.5));
    if (uSun.z < -.01) {
      vec2 s = vec2(uSun.x, uSun.y)/-uSun.z;
      float d = length(vec2((p.x-AXIS.x)*.72, up) - s);
      c += uSunCol*uDisc*(40.*(1.-smoothstep(.009,.013,d)) + 1.1*exp(-d*22.) + .3*exp(-d*6.));
    }
    return c;
  }

  float ell(vec3 p, vec3 r){ float a = length(p/r), b = length(p/(r*r)); return a*(a-1.)/b; }
  float cone(vec3 p, float r1, float r2, float h){
    vec2 q = vec2(length(p.xz), p.y);
    float b = (r1-r2)/h, a = sqrt(1.-b*b), k = dot(q, vec2(-b,a));
    if (k < 0.) return length(q)-r1;
    if (k > a*h) return length(q-vec2(0.,h))-r2;
    return dot(q, vec2(a,b))-r1;
  }
  float blend(float a, float b, float k){ float h = max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }

  // distance and material: 1 skin, 2 hat, 3 beard, 4 coat, 5 stump, 6 eyes
  vec2 gnome(vec3 p){
    vec3 m = vec3(abs(p.x), p.yz);
    vec2 r = vec2(blend(length(p)-.8, length(p-vec3(0.,-.06,.86))-.25, .08), 1.);
    r.x = blend(r.x, ell(m-vec3(.82,-.02,-.05), vec3(.16,.26,.16)), .06);
    r.x = min(r.x, length(m-vec3(1.,-2.5,.5))-.25);
    vec3 h = p-vec3(0.,.52,-.06);
    h.x += .12*h.y*h.y*.4;
    float hat = cone(h, .84, .1, 1.75);
    hat = blend(hat, length(vec2(length(h.xz)-.8, h.y+.1))-.15, .12);
    if (hat < r.x) r = vec2(hat, 2.);
    float beard = ell(p-vec3(0.,-.85,.42), vec3(.66,.92,.46));
    vec3 q = m-vec3(.27,-.33,.84); q.xy = mat2(.95,-.3,.3,.95)*q.xy;
    beard = blend(beard, ell(q, vec3(.34,.14,.17)), .06);
    if (beard < r.x) r = vec2(beard, 3.);
    float coat = ell(p-vec3(0.,-2.1,-.1), vec3(1.1,1.3,.85));
    vec3 a = m-vec3(1.06,-1.85,.16); a.yz = mat2(.93,.36,-.36,.93)*a.yz;
    coat = blend(coat, ell(a, vec3(.32,.72,.34)), .08);
    if (coat < r.x) r = vec2(coat, 4.);
    float eye = length(m-vec3(.29,.13,.73))-.085;
    if (eye < r.x) r = vec2(eye, 6.);
    vec2 s = vec2(length(p.xz)-1.35, p.y+3.2);
    float stump = min(max(s.x,s.y),0.)+length(max(s,0.))-.05;
    if (stump < r.x) r = vec2(stump, 5.);
    return r;
  }
  vec3 slope(vec3 p){
    vec2 e = vec2(.004,-.004);
    return normalize(e.xyy*gnome(p+e.xyy).x + e.yyx*gnome(p+e.yyx).x + e.yxy*gnome(p+e.yxy).x + e.xxx*gnome(p+e.xxx).x);
  }
  float shadow(vec3 p){
    float res = 1., t = .05, k = 1./uSoft;
    for (int i=0;i<30;i++){
      float d = gnome(p+uSun*t).x;
      res = min(res, .5+.5*k*d/t);
      if (res < .01 || t > 5.) break;
      t += clamp(d, .04, .35);
    }
    res = clamp(res, 0., 1.);
    return res*res*(3.-2.*res);
  }
  vec4 statue(vec2 screen){
    vec2 q = (AXIS + (screen-AXIS)/uScale.z - vec2(.46,.30))*vec2(10.,-10.);
    if (abs(q.x) > 1.7 || q.y > 2.6) return vec4(0.);
    float px = uPixel/uScale.z*10., z = 2., nearest = 9., nearZ = 0.;
    bool hit = false;
    for (int i=0;i<56;i++){
      float d = gnome(vec3(q,z)).x;
      if (d < nearest) { nearest = d; nearZ = z; }
      if (d < .003) { hit = true; break; }
      z -= d*.9;
      if (z < -2.) break;
    }
    if (!hit && nearest > px) return vec4(0.);
    vec3 p = vec3(q, hit ? z : nearZ);
    float m = gnome(p).y;
    vec3 n = slope(p), g = n;
    vec3 col = vec3(.56,.31,.21);
    if (m > 5.5) col = vec3(.015);
    else if (m > 4.5) { col = p.y > -3.2 ? vec3(.42,.29,.17) : vec3(.2,.13,.08)*(.8+.3*sin(p.x*19.+sin(p.y*3.))); }
    else if (m > 3.5) {
      col = vec3(.045,.15,.27);
      g.y += .22*sin(p.y*42.); g.x += .14*sin(p.x*42.);
      if (abs(p.y+2.62) < .13 && p.z > -.4 && abs(p.x) < .95) {
        col = vec3(.05,.03,.02); g = n;
        if (abs(p.x) < .2 && (abs(p.x) > .11 || abs(p.y+2.62) > .06)) col = vec3(.7,.48,.12);
      }
    }
    else if (m > 2.5) { col = vec3(.62,.59,.54); g.x += .2*sin(p.x*31.+2.*sin(p.y*4.)) + .14*sin(p.x*53.-3.*sin(p.y*3.)); g.y += .12*sin(p.y*13.+p.x*9.); }
    else if (m > 1.5) { col = vec3(.5,.045,.03); g += .22*(vec3(hash(floor(p.xy*34.)),hash(floor(p.yz*34.)+9.),.5)-.5); }
    else if (p.z > .2) col = mix(col, vec3(.6,.2,.14), .6*smoothstep(.34,.1,length(vec2(abs(p.x)-.46,p.y+.12))) + .45*smoothstep(1.,1.1,p.z));
    g = normalize(g);
    float open = 1.;
    for (int i=1;i<=4;i++){ float d = float(i)*.13; open -= (d-gnome(p+n*d).x)*.55/float(i); }
    open = clamp(open, .2, 1.);
    vec3 lit = uSkyCol*(.75+.45*g.y)*open;
    float facing = clamp((dot(g,uSun)+uSoft*.5)/(1.+uSoft*.5), 0., 1.);
    if (facing > 0. && uDisc > .001) lit += uSunCol*facing*shadow(p+n*.03);
    // light catching the fuzzy edges when the sun is behind
    float fuzz = m > 1.5 && m < 4.5 ? 1. : .35;
    vec3 rim = uSunCol*max(0.,-uSun.z)*pow(1.-max(n.z,0.),3.)*fuzz*(.6+.4*n.y)*(col*1.8+.35);
    if (m > 5.5) lit += 6.*uSkyCol*smoothstep(.95,.99,dot(n,normalize(vec3(-.3,.5,.8))));
    return vec4(col*lit + rim, 1.)*(hit ? 1. : clamp(1.-nearest/px, 0., 1.));
  }
  `;

  window.PhotoLight = { daylight: daylight, balance: function (w) { return at(BALANCE, w); }, GLSL: GLSL };
})();
