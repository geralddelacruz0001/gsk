/* Portfolio: background, nav, scroll effects at card tilt */
(() => {
  const still = GSK.still;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const space = GSK.space({
    density: [130000, 4, 9],
    palette: [[245,197,66], [255,226,122], [212,160,23], [190,140,60]],
    warpLinks: 'a[href="index.php"]',
    paused: () => $('detail').open,
    // maliit na kopya ng nebula para sa loob ng carousel
    onResize: source => {
      const small = document.createElement('canvas');
      small.width = 640; small.height = Math.round(640 * source.height / source.width);
      small.getContext('2d').drawImage(source, 0, 0, small.width, small.height);
      document.documentElement.style.setProperty('--nebula', `url(${small.toDataURL('image/jpeg', .7)})`);
    }
  });
  const polyC = space.canvas;

  // ===================== NAV + SCROLL PROGRESS =====================
  const links = [...document.querySelectorAll('.nav a')];
  const pill = document.getElementById('navPill');
  const sections = links.map(a => document.querySelector(a.getAttribute('href')));
  const progress = document.getElementById('progress');
  let active = links[0];

  function movePill() {
    pill.style.width = active.offsetWidth + 'px';
    pill.style.transform = `translateX(${active.offsetLeft}px)`;
  }
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    const down = clamp(window.scrollY / window.innerHeight, 0, 1);
    $('scrim').style.setProperty('--dim', down * .55);
    polyC.style.opacity = 1 - down * .6;
    $('topfade').style.setProperty('--top', clamp(window.scrollY / 120, 0, 1));
    let idx = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top < window.innerHeight * .4) idx = i; });
    if (max > 0 && window.scrollY >= max - 4) idx = sections.length - 1;
    if (links[idx] !== active) {
      active.classList.remove('active');
      active = links[idx];
      active.classList.add('active');
      movePill();
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  movePill(); onScroll();
  window.addEventListener('load', movePill);

  // ===================== SCROLL REVEAL =====================
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .15 });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  // ===================== CURSOR GLOW + CARD TILT =====================
  if (finePointer && !still) {
    const glow = document.getElementById('cursorGlow');
    window.addEventListener('pointermove', e => {
      glow.style.opacity = 1;
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    }, { passive: true });

    document.querySelectorAll('.card, .team-card').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', x * 100 + '%');
        card.style.setProperty('--my', y * 100 + '%');
        card.style.setProperty('--rx', (.5 - y) * 10 + 'deg');
        card.style.setProperty('--ry', (x - .5) * 10 + 'deg');
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  window.addEventListener('resize', movePill);
})();
