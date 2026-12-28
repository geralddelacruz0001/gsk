/* Good Source Key: iisang background engine (nebula, bituin, matrix, crystals)
   para sa index at portfolio, kaya isang beses lang dina-download at naka-cache. */
window.GSK = window.GSK || {};
GSK.still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

GSK.space = function (opt) {
  'use strict';
  const still = GSK.still;
  const libraryData = opt.items || [];
  const $ = id => document.getElementById(id);
  const rand = (a, b) => Math.random() * (b - a) + a;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const space = $('space-canvas'), sctx = space.getContext('2d');
  const starC = $('star-canvas'), stx = starC.getContext('2d');
  const matC = $('matrix-canvas'), mtx = matC.getContext('2d');
  const polyC = $('polygon-canvas'), ptx = polyC.getContext('2d');

  let W = 0, H = 0, DPR = 1;
  let stars = [], gems = [], meteor = null, drops = [];
  let warp = 0, warping = false, matrixAt = 0, last = 0;
  const pointer = { x: -9999, y: -9999, px: 0, py: 0 };   // px/py = parallax -1..1
  const cam = { x: 0, y: 0 };

  function sizeCanvas(c, ctx) {
    c.width = W * DPR; c.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  // ===================== NEBULA + PLANET (isang beses lang iginuguhit) =====================
  const seed = Math.random() * 100;
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + seed) * 43758.5453; return s - Math.floor(s); };
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) {
    let sum = 0, amp = .5;
    for (let i = 0; i < 5; i++) { sum += amp * noise(x, y); x *= 2.03; y *= 2.03; amp *= .5; }
    return sum;
  }

  function paintSpace() {
    // maliit na bersyon lang ang kinakalkula (max 480px ang lapad) para mabilis mag-load
    const nw = Math.min(480, Math.ceil(W / 4)), nh = Math.max(1, Math.round(nw * H / W));
    const off = document.createElement('canvas');
    off.width = nw; off.height = nh;
    const octx = off.getContext('2d');
    const img = octx.createImageData(nw, nh);
    const unit = Math.max(nw, nh) / 4;
    for (let y = 0; y < nh; y++) {
      for (let x = 0; x < nw; x++) {
        const u = x / unit, v = y / unit;
        const q = fbm(u * 1.3, v * 1.3);
        const cloud = fbm(u * 2 + q * 2.2, v * 2 + q * 2.2);
        const dust = fbm(u * 4 + 9 - q, v * 4 + 3 + q);
        // pahilis na milky way band
        const d = (y / nh - .5) + (x / nw - .5) * .55 + (q - .5) * .35;
        const band = Math.exp(-d * d * 14);
        let light = Math.max(0, cloud - .34) * 2.4 * (.18 + band);
        light *= 1 - clamp((dust - .48) * 3.2, 0, .85) * band;   // madilim na dust lanes
        const cool = clamp((fbm(u + 20, v + 20) - .45) * 3, 0, 1); // konting asul para natural
        const i = (y * nw + x) * 4;
        img.data[i]     = 2 + light * (215 - cool * 130);
        img.data[i + 1] = 2 + light * (150 - cool * 50);
        img.data[i + 2] = 5 + light * (75 + cool * 120) + light * light * 60;
        img.data[i + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(off, 0, 0, W, H);

    // malalayong bituin, mas siksik sa band
    const far = Math.floor(W * H / 500);
    for (let i = 0; i < far; i++) {
      const x = Math.random() * W;
      const onBand = Math.random() < .6;
      const y = onBand ? H * (.5 - (x / W - .5) * .55) + (rand(-1, 1) + rand(-1, 1)) * H * .14 : Math.random() * H;
      sctx.globalAlpha = rand(.08, .6);
      sctx.fillStyle = Math.random() < .2 ? '#ffd9a0' : Math.random() < .2 ? '#bcd4ff' : '#fff';
      const s = rand(.4, 1.1);
      sctx.fillRect(x, y, s, s);
    }
    sctx.globalAlpha = 1;
    if (opt.planet) paintPlanet();
  }

  function paintPlanet() {
    const R = Math.min(W, H) * .2;
    const cx = W * (W < 700 ? .92 : .86), cy = H * (W < 700 ? .13 : .2);
    const ring = front => {
      sctx.save();
      sctx.translate(cx, cy); sctx.rotate(-.38);
      for (let i = 0; i < 16; i++) {
        sctx.beginPath();
        sctx.ellipse(0, 0, R * (1.35 + i * .045), R * (1.35 + i * .045) * .26, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
        sctx.strokeStyle = `rgba(225,190,125,${i === 9 ? .03 : .08 + hash(i, 3) * .26})`;
        sctx.lineWidth = R * .034;
        sctx.stroke();
      }
      sctx.restore();
    };

    const atmos = sctx.createRadialGradient(cx, cy, R * .95, cx, cy, R * 1.3);
    atmos.addColorStop(0, 'rgba(255,196,90,.28)'); atmos.addColorStop(1, 'rgba(255,196,90,0)');
    sctx.fillStyle = atmos; sctx.beginPath(); sctx.arc(cx, cy, R * 1.3, 0, Math.PI * 2); sctx.fill();
    ring(false);

    sctx.save();
    sctx.beginPath(); sctx.arc(cx, cy, R, 0, Math.PI * 2); sctx.clip();
    sctx.fillStyle = '#8a632c'; sctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    sctx.translate(cx, cy); sctx.rotate(-.38);
    for (let y = -R; y < R; y += 2) {   // ulap na guhit
      const n = fbm(y / R * 5 + 40, 7);
      sctx.fillStyle = n > .5 ? `rgba(255,222,160,${(n - .5) * 1.5})` : `rgba(60,30,8,${(.5 - n) * 1.5})`;
      sctx.fillRect(-R * 1.2, y, R * 2.4, 2.5);
    }
    sctx.rotate(.38);
    const shade = sctx.createRadialGradient(-R * .55, R * .4, R * .1, -R * .2, R * .15, R * 1.55);
    shade.addColorStop(0, 'rgba(255,240,200,.18)');
    shade.addColorStop(.45, 'rgba(0,0,0,.25)');
    shade.addColorStop(.85, 'rgba(0,0,0,.95)');
    sctx.fillStyle = shade; sctx.fillRect(-R, -R, R * 2, R * 2);
    sctx.restore();
    ring(true);
  }

  // ===================== MALALAPIT NA BITUIN =====================
  function buildStars() {
    const count = Math.min(380, Math.floor(W * H / 4500));
    stars = Array.from({ length: count }, () => ({
      x: rand(0, W), y: rand(0, H), z: rand(.2, 1),
      t: rand(0, 6.28), s: rand(.008, .035),
      spike: Math.random() < .025,
      c: ['255,255,255', '255,226,160', '190,212,255'][Math.floor(Math.random() * 3)]
    }));
  }
  function drawStars() {
    stx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    for (const s of stars) {
      s.t += s.s;
      s.x += s.z * .03;
      if (s.x > W + 5) s.x = -5;
      let x = s.x - cam.x * s.z * 28, y = s.y - cam.y * s.z * 28;
      const a = .45 + Math.sin(s.t) * .35;
      const r = s.z * 1.3;
      if (warp > 0) {   // hyperspace
        const dx = x - cx, dy = y - cy, k = warp * warp * s.z * 2.5;
        stx.strokeStyle = `rgba(${s.c},${Math.min(1, a + warp)})`;
        stx.lineWidth = r;
        stx.beginPath(); stx.moveTo(x + dx * k * .35, y + dy * k * .35); stx.lineTo(x + dx * k, y + dy * k); stx.stroke();
        continue;
      }
      stx.fillStyle = `rgba(${s.c},${a})`;
      stx.beginPath(); stx.arc(x, y, r, 0, Math.PI * 2); stx.fill();
      if (s.spike) {   // parang lens ng telescope
        const len = 9 + a * 10;
        const g = stx.createRadialGradient(x, y, 0, x, y, len);
        g.addColorStop(0, `rgba(${s.c},${a})`); g.addColorStop(1, `rgba(${s.c},0)`);
        stx.fillStyle = g;
        stx.fillRect(x - len, y - .6, len * 2, 1.2);
        stx.fillRect(x - .6, y - len, 1.2, len * 2);
        stx.beginPath(); stx.arc(x, y, r * 3, 0, Math.PI * 2); stx.fill();
      }
    }
    if (!still && !meteor && Math.random() < .005) meteor = { x: rand(W * .2, W), y: rand(0, H * .4), life: 1 };
    if (meteor) {
      const g = stx.createLinearGradient(meteor.x, meteor.y, meteor.x + 170, meteor.y - 80);
      g.addColorStop(0, `rgba(255,248,220,${meteor.life})`); g.addColorStop(1, 'rgba(255,200,90,0)');
      stx.strokeStyle = g; stx.lineWidth = 2;
      stx.beginPath(); stx.moveTo(meteor.x, meteor.y); stx.lineTo(meteor.x + 170, meteor.y - 80); stx.stroke();
      meteor.x -= 13; meteor.y += 6.1; meteor.life -= .017;
      if (meteor.life <= 0) meteor = null;
    }
  }

  // ===================== MATRIX RAIN =====================
  const chars = 'ｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ0123456789$+-*/=<>';
  function drawMatrix() {
    mtx.globalCompositeOperation = 'destination-out';   // para hindi tumakip sa nebula
    mtx.fillStyle = 'rgba(0,0,0,.09)';
    mtx.fillRect(0, 0, W, H);
    mtx.globalCompositeOperation = 'source-over';
    mtx.font = '14px monospace';
    mtx.fillStyle = '#FFE27A';
    drops.forEach((d, i) => {
      mtx.fillText(chars[Math.floor(Math.random() * chars.length)], i * 18, d * 16);
      drops[i] = d * 16 > H && Math.random() > .975 ? 0 : d + 1;
    });
  }

  // ===================== 3D CRYSTALS =====================
  const palette = opt.palette || [[245, 197, 66]];
  function createGem(i) {
    const data = libraryData.length ? libraryData[i % libraryData.length] : null;
    const n = clamp(data ? +data.sides || 5 : 3 + (i % 4), 3, 10);
    const small = Math.min(W, H) < 600;
    const z = rand(.55, 1);
    // ilagay sa paligid, hindi sa likod ng logo
    let x, y, tries = 0;
    do { x = rand(50, W - 50); y = rand(60, H - 90); }
    while (++tries < 30 && Math.hypot((x - W / 2) / 1.6, y - H / 2) < Math.min(230, H * .3));
    const verts = [[0, -1.45, 0], [0, 1.45, 0]];
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2;
      verts.push([Math.cos(a), 0, Math.sin(a)]);
    }
    const faces = [];
    for (let k = 0; k < n; k++) {
      const a = 2 + k, b = 2 + (k + 1) % n;
      faces.push([0, a, b], [1, b, a]);
    }
    return {
      data, n, verts, faces, x, y, z,
      color: data ? [+data.color_r, +data.color_g, +data.color_b] : palette[i % palette.length],
      radius: (small ? 30 : 46) * z,
      rx: rand(-.4, .4), ry: rand(0, 6.28), spin: rand(.004, .011) * (Math.random() < .5 ? -1 : 1),
      vx: rand(-.12, .12), vy: rand(-.12, .12), bob: rand(0, 6.28), glow: 0, sx: x, sy: y
    };
  }
  function buildGems() {
    const [per, min, max] = opt.density;
    const count = Math.max(libraryData.length, clamp(Math.floor(W * H / per), min, max));
    gems = Array.from({ length: count }, (_, i) => createGem(i)).sort((a, b) => a.z - b.z);
  }

  function gemAt(x, y) {
    for (let i = gems.length - 1; i >= 0; i--) {
      const g = gems[i];
      if (Math.hypot(x - g.sx, y - g.sy) <= g.radius * 1.25 + 8) return g;
    }
    return null;
  }

  function drawGems() {
    ptx.clearRect(0, 0, W, H);
    const hovered = gemAt(pointer.x, pointer.y);
    if (opt.pickable) polyC.style.cursor = hovered ? 'pointer' : 'default';

    for (const g of gems) {
      if (!still && g !== hovered) {
        g.x += g.vx; g.y += g.vy; g.bob += .012;
        if (g.x < -70) g.x = W + 70; if (g.x > W + 70) g.x = -70;
        if (g.y < -70) g.y = H + 70; if (g.y > H + 70) g.y = -70;
      }
      g.glow += ((g === hovered ? 1 : 0) - g.glow) * .12;
      if (!still) g.ry += g.spin + g.glow * .025;
      g.sx = g.x - cam.x * g.z * 45;
      g.sy = g.y - cam.y * g.z * 45 + Math.sin(g.bob) * 7;

      const R = g.radius * (1 + g.glow * .25);
      const cy = Math.cos(g.ry), sy = Math.sin(g.ry), cx = Math.cos(g.rx), sx = Math.sin(g.rx);
      const pts = g.verts.map(([x, y, z]) => {
        const x1 = x * cy + z * sy, z1 = z * cy - x * sy;
        const y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        const p = 4 / (4 - z2);   // perspective
        return [x1, y1, z2, g.sx + x1 * R * p, g.sy + y1 * R * p];
      });

      const [cr, cg, cb] = g.color;
      const aura = ptx.createRadialGradient(g.sx, g.sy, 0, g.sx, g.sy, R * 2.4);
      aura.addColorStop(0, `rgba(${cr},${cg},${cb},${.2 + g.glow * .25})`);
      aura.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
      ptx.fillStyle = aura;
      ptx.beginPath(); ptx.arc(g.sx, g.sy, R * 2.4, 0, Math.PI * 2); ptx.fill();

      g.faces.map(f => {
        const [a, b, c] = f.map(i => pts[i]);
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
        const len = Math.hypot(nx, ny, nz) || 1;
        // siguraduhing palabas ang normal
        if (nx * (a[0] + b[0] + c[0]) + ny * (a[1] + b[1] + c[1]) + nz * (a[2] + b[2] + c[2]) < 0) { nx = -nx; ny = -ny; nz = -nz; }
        return { pts: [a, b, c], z: a[2] + b[2] + c[2], nx: nx / len, ny: ny / len, nz: nz / len };
      }).sort((p, q) => p.z - q.z).forEach(f => {
        // ilaw galing sa kaliwang itaas
        const diffuse = Math.max(0, f.nx * -.55 + f.ny * -.6 + f.nz * .58);
        const spec = Math.pow(diffuse, 18) * 210;
        const k = .18 + diffuse * .85 + g.glow * .2;
        ptx.beginPath();
        f.pts.forEach((p, i) => i ? ptx.lineTo(p[3], p[4]) : ptx.moveTo(p[3], p[4]));
        ptx.closePath();
        ptx.fillStyle = `rgba(${Math.min(255, cr * k + spec)},${Math.min(255, cg * k + spec)},${Math.min(255, cb * k + spec)},${f.nz > 0 ? .86 : .4})`;
        ptx.fill();
        ptx.strokeStyle = `rgba(255,246,215,${.16 + diffuse * .4 + g.glow * .3})`;
        ptx.lineWidth = .8;
        ptx.stroke();
      });

      // pangalan (laging kita kapag naka-hover)
      if (g.data && g.glow > .05) {
        ptx.font = '700 12px system-ui, sans-serif';
        ptx.textAlign = 'center'; ptx.textBaseline = 'middle';
        const tw = ptx.measureText(g.data.name).width + 24;
        const lx = clamp(g.sx, tw / 2 + 6, W - tw / 2 - 6), ly = g.sy + R * 1.6 + 18;
        ptx.globalAlpha = g.glow;
        ptx.fillStyle = 'rgba(10,8,3,.88)';
        ptx.strokeStyle = 'rgba(245,197,66,.55)';
        ptx.beginPath();
        if (ptx.roundRect) ptx.roundRect(lx - tw / 2, ly - 13, tw, 26, 13); else ptx.rect(lx - tw / 2, ly - 13, tw, 26);
        ptx.fill(); ptx.stroke();
        ptx.fillStyle = '#FFF6C9';
        ptx.fillText(g.data.name, lx, ly);
        ptx.globalAlpha = 1;
      }
    }
  }


  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);   // sapat na linaw, mas magaan sa phone
    sizeCanvas(space, sctx); sizeCanvas(starC, stx); sizeCanvas(matC, mtx); sizeCanvas(polyC, ptx);
    paintSpace(); buildStars(); buildGems();
    drops = Array.from({ length: Math.ceil(W / 18) }, () => Math.floor(rand(-40, H / 16)));
    if (opt.onResize) opt.onResize(space);
  }

  function render(now) {
    cam.x += (pointer.px - cam.x) * .04;
    cam.y += (pointer.py - cam.y) * .04;
    if (warping) warp = Math.min(1, warp + .022);
    space.style.transform = `scale(1.06) translate(${-cam.x * 8}px, ${-cam.y * 8}px)`;
    drawStars();
    drawGems();
    if (!still && now - matrixAt > 70) { matrixAt = now; drawMatrix(); }
  }

  function loop(now) {
    requestAnimationFrame(loop);
    if (now - last < 15 || (opt.paused && opt.paused())) return;
    last = now;
    render(now);
  }

  window.addEventListener('pointermove', e => {
    pointer.x = e.clientX; pointer.y = e.clientY;
    if (!still) { pointer.px = e.clientX / W * 2 - 1; pointer.py = e.clientY / H * 2 - 1; }
  }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; });
  window.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') pointer.x = pointer.y = -9999; });

  resize();
  if (still) render(0); else requestAnimationFrame(loop);

  let timer;
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      // huwag i-rebuild kapag keyboard o address bar lang ng phone
      if (document.body.classList.contains('modal-open')) return;
      if (window.innerWidth !== W || Math.abs(window.innerHeight - H) > 150) { resize(); if (still) render(0); }
    }, 250);
  });

  // warp transition kapag lumilipat ng page
  document.querySelectorAll(opt.warpLinks).forEach(link => link.addEventListener('click', e => {
    if (still || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (warping) return;
    warping = true;
    document.body.classList.add('warping');
    setTimeout(() => { window.location.href = link.href; }, 850);
  }));
  window.addEventListener('pageshow', () => {   // kapag nag-Back ang user
    warping = false; warp = 0;
    document.body.classList.remove('warping');
  });

  return { gemAt, canvas: polyC };
};
