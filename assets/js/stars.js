  (() => {
    const c = document.getElementById('stars'), x = c.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let s = [];
    function size() {
      c.width = innerWidth; c.height = innerHeight;
      s = Array.from({ length: Math.min(260, Math.floor(c.width * c.height / 6000)) }, () => ({
        x: Math.random() * c.width, y: Math.random() * c.height, r: Math.random() * 1.3 + .3, t: Math.random() * 6.28
      }));
    }
    function draw() {
      x.clearRect(0, 0, c.width, c.height);
      x.fillStyle = '#fff6c9';
      for (const p of s) {
        p.t += .02; p.y -= p.r * .06; if (p.y < 0) p.y = c.height;
        x.globalAlpha = .4 + Math.sin(p.t) * .3;
        x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.29); x.fill();
      }
      if (!still) requestAnimationFrame(draw);
    }
    size(); draw();
    addEventListener('resize', () => { size(); if (still) draw(); });
  })();
