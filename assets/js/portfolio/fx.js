/* Mga canvas animation ng projects, services at team */
(() => {
  const still = GSK.still;

  // ===================== ANIMATIONS (bawat isa iba) =====================
  const TAU = Math.PI * 2;
  const gold = a => `rgba(255,214,102,${a})`;
  const line = (c, pts, col, w = 1.5, close = false) => {
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    if (close) c.closePath(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
  };
  const dot = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); };
  const box = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };

  const FX = {
    // 3D na lungsod ng data na may scanner
    dash(c, w, h, t) {
      const n = 7, u = Math.min(w / 17, h / 11.5);
      const iso = (x, y, z) => [w / 2 + (x - y) * u, h * .58 + (x + y - n) * u * .5 - z * u];
      const face = (pts, col) => { line(c, pts, gold(.5), .7, true); c.fillStyle = col; c.fill(); };
      const scan = (t * 3) % (n * 2);
      for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) {
        const hot = Math.max(0, 1 - Math.abs(x + y - scan));
        const z = .3 + (Math.sin(t * 1.6 + x * .8) + Math.cos(t + y * .9) + 2) * .55 + hot * .5;
        face([iso(x, y + .75, 0), iso(x + .75, y + .75, 0), iso(x + .75, y + .75, z), iso(x, y + .75, z)], 'rgba(120,85,15,.85)');
        face([iso(x + .75, y, 0), iso(x + .75, y + .75, 0), iso(x + .75, y + .75, z), iso(x + .75, y, z)], 'rgba(75,52,8,.9)');
        face([iso(x, y, z), iso(x + .75, y, z), iso(x + .75, y + .75, z), iso(x, y + .75, z)], gold(.28 + z * .16 + hot * .5));
      }
    },
    // umiikot na geodesic sphere na may mga UI tile
    kit(c, w, h, t, m) {
      const f = 1.618, R = Math.min(w, h) * .19;
      const V = [[-1,f,0],[1,f,0],[-1,-f,0],[1,-f,0],[0,-1,f],[0,1,f],[0,-1,-f],[0,1,-f],[f,0,-1],[f,0,1],[-f,0,-1],[-f,0,1]];
      const a = t * .5 + m.x, b = t * .3 + m.y;
      const P = V.map(([x, y, z]) => {
        const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = z * Math.cos(a) - x * Math.sin(a);
        const y1 = y * Math.cos(b) - z1 * Math.sin(b), z2 = y * Math.sin(b) + z1 * Math.cos(b);
        const k = 5 / (5 - z2);
        return [w / 2 + x1 * R * k, h / 2 + y1 * R * k, z2];
      });
      V.forEach((p, i) => V.forEach((q, j) => {
        if (j > i && Math.hypot(p[0]-q[0], p[1]-q[1], p[2]-q[2]) < 2.1) line(c, [P[i], P[j]], gold(.22 + (P[i][2] + P[j][2] + 4) * .09), 1.2);
      }));
      P.forEach(p => dot(c, p[0], p[1], 2.5 + p[2], '#fff6c9'));
      for (let i = 0; i < 4; i++) {   // lumulutang na components
        const g = t * .6 + i * TAU / 4, x = w / 2 + Math.cos(g) * w * .36, y = h / 2 + Math.sin(g) * h * .26;
        box(c, x - 30, y - 18, 60, 36, 9); c.fillStyle = 'rgba(30,22,6,.82)'; c.fill(); c.strokeStyle = gold(.6); c.lineWidth = 1; c.stroke();
        if (i % 2) { box(c, x - 19, y - 6, 38, 12, 6); c.fillStyle = gold(.7); c.fill(); dot(c, x + 12, y, 4, '#1a1204'); }
        else { line(c, [[x - 18, y - 5], [x + 18, y - 5]], gold(.8), 4); line(c, [[x - 18, y + 6], [x + 6, y + 6]], gold(.4), 4); }
      }
    },
    // 3D na phone na may mga satellite
    mobile(c, w, h, t, m) {
      const cx = w / 2, cy = h / 2, ph = h * .76, pw = ph * .48;
      const orbit = front => { for (let i = 0; i < 3; i++) {
        const rx = pw * (1.1 + i * .34), ry = rx * .28, tilt = -.5 + i * .5;
        c.save(); c.translate(cx, cy); c.rotate(tilt);
        c.beginPath(); c.ellipse(0, 0, rx, ry, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); c.strokeStyle = gold(.3); c.lineWidth = 1; c.stroke();
        const g = (t * (1 + i * .35) + i * 2) % TAU;
        if ((Math.sin(g) > 0) === front) { dot(c, Math.cos(g) * rx, Math.sin(g) * ry, 11, gold(.2)); dot(c, Math.cos(g) * rx, Math.sin(g) * ry, 4.5, '#fff6c9'); }
        c.restore();
      } };
      orbit(false);
      c.save(); c.translate(cx, cy + Math.sin(t * 1.4) * 5); c.transform(.86 + Math.sin(t * .7 + m.x) * .12, Math.sin(t * .7) * .06, 0, 1, 0, 0);
      box(c, -pw / 2, -ph / 2, pw, ph, pw * .17); c.fillStyle = '#0d0903'; c.fill(); c.strokeStyle = '#f5c542'; c.lineWidth = 2.5; c.stroke();
      c.save(); c.clip();
      const off = (t * 26) % (ph * .2);
      for (let i = -1; i < 6; i++) {
        const y = -ph * .34 + i * ph * .2 - off;
        box(c, -pw * .4, y, pw * .8, ph * .15, 10); c.fillStyle = gold(.14); c.fill();
        dot(c, -pw * .26, y + ph * .075, pw * .07, gold(.8));
        line(c, [[-pw * .1, y + ph * .06], [pw * .28, y + ph * .06]], gold(.55), 3);
        line(c, [[-pw * .1, y + ph * .1], [pw * .14, y + ph * .1]], gold(.25), 3);
      }
      c.restore();
      box(c, -pw * .16, -ph / 2 + 7, pw * .32, 9, 5); c.fillStyle = '#000'; c.fill();
      c.restore();
      orbit(true);
    },
    // umaagos na aurora ribbons
    aether(c, w, h, t, m) {
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) {
        const pts = [];
        for (let x = 0; x <= w; x += 12) {
          const env = Math.sin(x / w * Math.PI);
          pts.push([x, h / 2 + env * (Math.sin(x * .012 + t * 1.3 + i * .16) * h * .24 + Math.sin(x * .027 - t + i * .09) * h * .11 + m.y * 20)]);
        }
        line(c, pts, `hsla(${30 + i * 1.6},90%,${48 + i}%,.3)`, 1.2);
      }
      for (let i = 0; i < 40; i++) {
        const x = (i * 97 + t * (18 + i % 5 * 7)) % w, y = h / 2 + Math.sin(i * 3 + t) * h * .36;
        dot(c, x, y, 1 + (i % 3) * .5, gold(.7));
      }
      c.globalCompositeOperation = 'source-over';
    },
    // Web Development: code na kusang tina-type
    web(c, w, h, t) {
      const bw = w * .82, bh = Math.min(h * .72, 300), x = (w - bw) / 2, y = (h - bh) / 2;
      box(c, x, y, bw, bh, 16); c.fillStyle = 'rgba(12,9,3,.92)'; c.fill(); c.strokeStyle = gold(.5); c.lineWidth = 1; c.stroke();
      ['#ff7b6b', '#ffd866', '#8fe08f'].forEach((col, i) => dot(c, x + 18 + i * 15, y + 18, 4.5, col));
      const rows = Math.floor((bh - 50) / 18), typed = (t * 5) % (rows + 3);
      for (let i = 0; i < rows; i++) {
        const part = Math.max(0, Math.min(1, typed - i)); if (!part) continue;
        const ind = [0, 1, 2, 2, 1, 2, 3, 2, 1, 0][i % 10] * 18, len = (bw - 70 - ind) * (.35 + (i * 37 % 60) / 100);
        const yy = y + 46 + i * 18;
        line(c, [[x + 22 + ind, yy], [x + 22 + ind + len * .28 * part, yy]], '#f5c542', 5);
        line(c, [[x + 28 + ind + len * .28 * part, yy], [x + 28 + ind + len * .95 * part, yy]], 'rgba(255,246,201,.4)', 5);
        if (part < 1) dot(c, x + 34 + ind + len * part, yy, 3.5, '#fff');
      }
    },
    // UI/UX: wireframe na nabubuo at sinusundan ng cursor
    ui(c, w, h, t) {
      const s = Math.min(w / 360, h / 300), k = (Math.sin(t * 1.1) + 1) / 2, e = Math.max(0, k - .25) / .75;
      const blocks = [[-140,-110,280,34], [-140,-62,90,172], [-38,-62,178,80], [-38,30,84,80], [56,30,84,80]];
      c.save(); c.translate(w / 2, h / 2); c.scale(s, s);
      blocks.forEach(([x, y, bw, bh], i) => {
        const dx = (i % 2 ? 1 : -1) * e * (40 + i * 16), dy = (i < 2 ? -1 : 1) * e * (26 + i * 8);
        c.save(); c.translate(x + bw / 2 + dx, y + bh / 2 + dy); c.rotate((i - 2) * e * .2);
        box(c, -bw / 2, -bh / 2, bw, bh, 9); c.fillStyle = gold(.1 + (1 - e) * .08); c.fill();
        c.setLineDash(e > .05 ? [5, 5] : []); c.strokeStyle = gold(.75); c.lineWidth = 1.4; c.stroke(); c.restore();
      });
      c.setLineDash([]);
      const mx = Math.sin(t * .9) * 100, my = Math.cos(t * 1.4) * 70;
      c.beginPath(); c.moveTo(mx, my); c.lineTo(mx, my + 22); c.lineTo(mx + 6, my + 17); c.lineTo(mx + 15, my + 16); c.closePath();
      c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#1a1204'; c.stroke();
      c.restore();
    },
    // Brand: mga particle na nagpapalit ng hugis
    brand(c, w, h, t) {
      const R = Math.min(w, h) * .31, sides = [3, 4, 6, 40], step = t / 2.2;
      const at = (n, u) => { const i = Math.floor(u * n), f = u * n - i, a = i / n * TAU - Math.PI / 2, b = (i + 1) / n * TAU - Math.PI / 2;
        return [Math.cos(a) + (Math.cos(b) - Math.cos(a)) * f, Math.sin(a) + (Math.sin(b) - Math.sin(a)) * f]; };
      let k = Math.min(1, (step % 1) * 1.8); k = k * k * (3 - 2 * k);
      const A = sides[Math.floor(step) % 4], B = sides[(Math.floor(step) + 1) % 4];
      c.globalCompositeOperation = 'lighter';
      for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 90; i++) {
        const p = at(A, i / 90), q = at(B, i / 90), r = R * (1 - ring * .24), rot = t * .25 * (ring % 2 ? -1 : 1);
        const x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k, burst = 1 + Math.sin(k * Math.PI) * Math.sin(i * 7) * .25;
        dot(c, w / 2 + (x * Math.cos(rot) - y * Math.sin(rot)) * r * burst, h / 2 + (x * Math.sin(rot) + y * Math.cos(rot)) * r * burst, 2.6 - ring * .5, gold(.75 - ring * .18));
      }
      c.globalCompositeOperation = 'source-over';
    },
    // Motion: mga bola na may bakas at sumusunod sa mouse
    motion(c, w, h, t, m) {
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) for (let j = 14; j >= 0; j--) {
        const u = t - j * .035;
        const x = w / 2 + Math.sin(u * (.9 + i * .13) + i) * w * .36 + m.x * j * 3;
        const y = h * .82 - Math.abs(Math.sin(u * (1.5 + i * .11) + i * .7)) * h * .64;
        dot(c, x, y, (8 + i % 3 * 3) * (1 - j / 18), gold((1 - j / 15) * .42));
      }
      c.globalCompositeOperation = 'source-over';
      line(c, [[w * .08, h * .86], [w * .92, h * .86]], gold(.45));
    },
    // Team: constellation na umiikot sa paligid
    team(c, w, h, t, m, seed) {
      const R = Math.min(w, h) * .4, pts = [];
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4 + seed + t * (.08 + (i % 4) * .03) * (seed % 2 ? -1 : 1), r = R * (.5 + ((i * 29 + seed * 11) % 50) / 100);
        pts.push([w / 2 + Math.cos(a) * r + m.x * 14, h / 2 + Math.sin(a) * r * .86 + m.y * 14]);
      }
      pts.forEach((p, i) => pts.slice(i + 1).forEach(q => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < R * .6) line(c, [p, q], gold((1 - d / (R * .6)) * .5), 1); }));
      pts.forEach((p, i) => dot(c, p[0], p[1], 1.5 + i % 3, '#fff6c9'));
      for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(w / 2, h / 2, 76 + i * 14, t * (i ? -1 : 1), t * (i ? -1 : 1) + 4); c.strokeStyle = gold(.7 - i * .3); c.lineWidth = 2; c.stroke(); }
    }
  };

  const fxMouse = { x: 0, y: 0 };
  window.addEventListener('pointermove', e => { if (still) return; fxMouse.x = e.clientX / window.innerWidth - .5; fxMouse.y = e.clientY / window.innerHeight - .5; }, { passive: true });
  function paintFx(canvas, name, time, seed) {
    const cw = canvas.clientWidth, ch = canvas.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2);
    if (!cw || !ch) return;
    if (canvas.width !== Math.round(cw * d) || canvas.height !== Math.round(ch * d)) { canvas.width = Math.round(cw * d); canvas.height = Math.round(ch * d); }
    const c = canvas.getContext('2d');
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, cw, ch);
    FX[name](c, cw, ch, time, fxMouse, seed || 0);
  }

  GSK.FX = FX;
  GSK.paintFx = paintFx;
})();
