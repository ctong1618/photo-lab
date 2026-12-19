/* Draws the students and teachers used in the school scenes. */
(function () {
  'use strict';

  // Chosen to look like this school: most students are Chinese, with a few others.
  const SKIN = ['#f3cfaa', '#ecc096', '#f0c8a0', '#a9744c', '#e8b98e', '#f4d5b4'];
  const HAIR = ['#1b1818', '#221c1a', '#2a211d', '#15151a'];

  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(function (c) {
      return Math.max(0, Math.min(255, Math.round(c * k)));
    }).join(',') + ')';
  }

  /* o: x, y (feet), h (standing height), skin, hair, style: short|bob|pony|plaits|scarf, shoes,
     top, bottom, skirt, trousers, tie, long (sleeves), jacket, number, sit, lean (degrees),
     arms and legs: [[upper, lower], [upper, lower]] in degrees, 0 = down, 90 = right,
     forearms (false: upper arms only), front (both arms drawn over the body), look: -1..1, eyes: open|shut|down|squint,
     mouth: smile|flat|open|grin, hold(g, u, hands) to draw something in the hands */
  function person(g, o) {
    const u = o.h / 100;
    const skin = o.skin || SKIN[0], hair = o.hair || HAIR[0], top = o.top || '#f4f4f0', bottom = o.bottom || '#27406b';
    const look = o.look || 0;

    function to(p, a, l) {
      return [p[0] + Math.sin(a * Math.PI / 180) * l * u, p[1] + Math.cos(a * Math.PI / 180) * l * u];
    }
    function line(a, b, w, c) {
      g.strokeStyle = c; g.lineWidth = w * u; g.lineCap = 'round';
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    }
    function dot(x, y, rx, ry, c) {
      g.fillStyle = c; g.beginPath(); g.ellipse(x * u, y * u, rx * u, ry * u, 0, 0, 7); g.fill();
    }

    g.save();
    g.translate(o.x, o.y);
    const hip = o.sit ? -27 : -47;
    (o.legs || [[-3, -1], [3, 1]]).forEach(function (l, n) {
      const a = [(n ? 4 : -4) * u, hip * u];
      const knee = to(a, l[0], o.sit ? 6 : 22), foot = to(knee, l[1], o.sit ? 18 : 22);
      line(knee, foot, 5.4, o.trousers ? shade(bottom, n ? 1 : 0.85) : shade(skin, n ? 0.97 : 0.85));
      line(a, knee, o.skirt ? 6 : 8, o.skirt ? shade(skin, n ? 0.97 : 0.85) : shade(bottom, n ? 1 : 0.85));
      g.fillStyle = o.shoes || '#26282c';
      g.beginPath(); g.ellipse(foot[0] + 1.6 * u, foot[1] + 1.4 * u, 4.6 * u, 2.5 * u, 0, 0, 7); g.fill();
    });

    g.translate(0, hip * u);
    g.rotate((o.lean || 0) * Math.PI / 180);
    if (o.skirt) {
      const hem = (o.sit ? 9 : 22) * u;
      g.fillStyle = bottom;
      g.beginPath(); g.moveTo(-7.5 * u, -3 * u); g.lineTo(7.5 * u, -3 * u); g.lineTo(11.5 * u, hem); g.lineTo(-11.5 * u, hem); g.fill();
      [-7, -2.4, 2.4, 7].forEach(function (x) { line([x * 0.6 * u, 0], [x * u, hem - 0.6 * u], 0.5, shade(bottom, 0.8)); });
    }

    const arms = o.arms || [[-8, -3], [8, 3]], hands = [];
    function arm(n) {
      const a = [(n ? 8.5 : -8.5) * u, -31 * u];
      const elbow = to(a, arms[n][0], 15), hand = to(elbow, arms[n][1], 14);
      if (o.forearms !== false) line(elbow, hand, 4, o.long ? shade(top, 0.9) : shade(skin, 0.93));
      line(a, elbow, 6, shade(top, 0.9));
      hands[n] = hand;
      if (o.forearms === false) return;
      g.fillStyle = skin; g.beginPath(); g.arc(hand[0], hand[1], 2.7 * u, 0, 7); g.fill();
    }
    if (!o.front) arm(0);
    if (o.style === 'bob') dot(0, -42, 9.6, 10, hair);
    if (o.style === 'pony') dot(look < 0 ? 7 : -7, -40, 3.6, 8, hair);

    const body = g.createLinearGradient(-11 * u, 0, 11 * u, 0);
    body.addColorStop(0, top); body.addColorStop(0.55, top); body.addColorStop(1, shade(top, 0.82));
    g.fillStyle = body;
    g.beginPath();
    g.moveTo(-7.5 * u, u); g.lineTo(-10.5 * u, -28 * u); g.quadraticCurveTo(-10 * u, -34 * u, -4 * u, -35 * u);
    g.lineTo(4 * u, -35 * u); g.quadraticCurveTo(10 * u, -34 * u, 10.5 * u, -28 * u); g.lineTo(7.5 * u, u);
    g.fill();
    if (!o.jacket && !o.number) line([-7.2 * u, 0.2 * u], [7.2 * u, 0.2 * u], 0.9, shade(bottom, 0.72));
    if (o.number) {
      g.fillStyle = '#fff'; g.fillRect(-6 * u, -24 * u, 12 * u, 10 * u);
      g.fillStyle = '#222'; g.textAlign = 'center'; g.font = '700 ' + 8 * u + 'px Bahnschrift, Arial, sans-serif';
      g.fillText(o.number, 0, -16.3 * u);
    }
    if (o.jacket) {
      g.fillStyle = '#f5f5f2';
      g.beginPath(); g.moveTo(-3.4 * u, -35 * u); g.lineTo(3.4 * u, -35 * u); g.lineTo(0, -18 * u); g.fill();
    }
    if (o.tie) {
      g.fillStyle = o.tie;
      g.beginPath(); g.moveTo(-1.4 * u, -34 * u); g.lineTo(1.4 * u, -34 * u); g.lineTo(1.8 * u, -19 * u); g.lineTo(0, -16 * u); g.lineTo(-1.8 * u, -19 * u); g.fill();
    }

    line([0, -35 * u], [0, -38 * u], 5.5, shade(skin, 0.85));
    const hy = -44;
    if (o.style !== 'scarf') {
      dot(-7.9 + look * 2, hy + 0.6, 1.5, 2.2, shade(skin, 0.9));
      dot(7.9 + look * 2, hy + 0.6, 1.5, 2.2, shade(skin, 0.9));
    }
    dot(0, hy, 7.9, 8.8, skin);
    if (o.style === 'scarf') {
      g.fillStyle = o.scarf || '#f1f1ee';
      g.beginPath(); g.ellipse(0, (hy + 1) * u, 10 * u, 11 * u, 0, 0, 7); g.fill();
      g.beginPath();
      g.moveTo(-9 * u, -42 * u); g.quadraticCurveTo(-13 * u, -30 * u, -8 * u, -24 * u);
      g.lineTo(8 * u, -24 * u); g.quadraticCurveTo(13 * u, -30 * u, 9 * u, -42 * u);
      g.fill();
      dot(look * 1.2, hy + 0.6, 6.4, 7.4, skin);
    } else {
      g.fillStyle = hair;
      g.beginPath();
      g.moveTo(-8.6 * u, (hy + 1) * u);
      g.quadraticCurveTo(-10 * u, (hy - 11) * u, 0, (hy - 10.6) * u);
      g.quadraticCurveTo(10 * u, (hy - 11) * u, 8.6 * u, (hy + 1) * u);
      g.quadraticCurveTo(7.5 * u, (hy - 4) * u, (3 + look * 3) * u, (hy - 5) * u);
      g.quadraticCurveTo((-2 + look * 3) * u, (hy - 3.4) * u, -6.6 * u, (hy - 3.8) * u);
      g.fill();
    }

    if (o.style === 'plaits') {
      [-1, 1].forEach(function (side) {
        for (let k = 0; k < 5; k++) dot(side * (8 - k * 0.25) + look, -39 + k * 3.6, 1.9 - k * 0.12, 2.3, k % 2 ? hair : shade(hair, 1.5));
      });
    }

    const fx = look * 3.2;
    [-2.9, 2.9].forEach(function (e) {
      if (o.eyes === 'squint') {
        line([(fx + e - 1.4) * u, (hy + 0.2) * u], [(fx + e + 1.4) * u, (hy + 0.2) * u], 0.8, '#2a1d18');
        line([(fx + e * 0.45) * u, (hy - 1.6) * u], [(fx + e * 1.55) * u, (hy - 2.5) * u], 0.8, '#2a1d18');
      } else if (o.eyes === 'shut' || o.eyes === 'down') {
        g.strokeStyle = '#2a1d18'; g.lineWidth = 0.75 * u;
        g.beginPath(); g.arc((fx + e) * u, (hy + (o.eyes === 'down' ? 0.6 : 0)) * u, 1.3 * u, 0.2, Math.PI - 0.2); g.stroke();
      } else {
        dot(fx + e, hy + 0.2, 1.5, 1.6, '#fff');
        dot(fx + e + look * 0.7, hy + 0.3, 0.95, 1.2, '#1d1512');
      }
    });
    const m = o.mouth || 'smile', my = hy + 4.3;
    if (m === 'open') dot(fx, my, 1.5, 1.9, '#7c2b27');
    else if (m === 'grin') {
      g.fillStyle = '#7c2b27'; g.beginPath(); g.arc(fx * u, (my - 0.8) * u, 2.9 * u, 0, Math.PI); g.fill();
      g.fillStyle = '#fff'; g.fillRect((fx - 2.3) * u, (my - 0.8) * u, 4.6 * u, 0.9 * u);
    } else {
      g.strokeStyle = '#7c2b27'; g.lineWidth = 0.8 * u; g.beginPath();
      if (m === 'flat') { g.moveTo((fx - 1.8) * u, my * u); g.lineTo((fx + 1.8) * u, my * u); }
      else g.arc(fx * u, (my - 1.6) * u, 2.6 * u, 0.35, Math.PI - 0.35);
      g.stroke();
    }
    if (o.front) arm(0);
    arm(1);
    if (o.hold) o.hold(g, u, hands);
    g.restore();
  }

  // A student in uniform, with a steady but varied look for each number.
  function student(n, extra) {
    const style = n % 21 === 4 ? 'scarf' : ['short', 'plaits', 'short', 'bob', 'pony', 'short', 'plaits'][n % 7];
    return Object.assign({
      skin: SKIN[(n * 5 + 1) % 6], hair: HAIR[n % 4], style: style,
      skirt: style !== 'short', trousers: style === 'short', top: '#f5f5f2', bottom: '#e6e8ea',
      tie: style === 'scarf' ? null : '#22386e', shoes: '#f2f2ee'
    }, extra);
  }
  const TEACHER = { top: '#31485f', bottom: '#2b2d33', long: true, trousers: true, jacket: true, tie: '#9b2f2a', style: 'short', shoes: '#26282c' };

  window.PhotoPeople = { person: person, student: student, TEACHER: TEACHER, SKIN: SKIN, HAIR: HAIR };
})();
