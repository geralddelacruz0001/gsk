/* 3D carousel ng Featured Work at ang animation loop nito */
(() => {
  const still = GSK.still;
  const paintFx = GSK.paintFx;
  const detail = GSK.detail.el;

  // ===================== 3D CAROUSEL =====================
  const carousel = document.getElementById('carousel');
  const viewport = document.getElementById('carouselViewport');
  const slides = [...viewport.querySelectorAll('.carousel__slide')];
  const dotsWrap = document.getElementById('carouselDots');
  const total = slides.length;
  let current = 0, startX = null, dragged = false, hover = false, visible = false;

  const dots = slides.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel__dot';
    dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
    return dot;
  });

  function goTo(i) {
    current = (i + total) % total;
    slides.forEach((slide, n) => {
      let off = (n - current + total) % total;
      if (off > total / 2) off -= total;
      const dist = Math.abs(off);
      slide.style.transform = `translateX(${off * 62}%) translateZ(${-dist * 220}px) rotateY(${off * -28}deg)`;
      slide.style.opacity = dist > 1 ? 0 : 1;
      slide.style.zIndex = total - dist;
      slide.style.pointerEvents = dist > 1 ? 'none' : '';
      slide.classList.toggle('is-active', off === 0);
      slide.setAttribute('aria-hidden', off !== 0);
    });
    dots.forEach((d, n) => d.classList.toggle('active', n === current));
  }

  const setPaused = () => carousel.classList.toggle('paused', hover || !visible || detail.open || startX !== null);

  // autoplay: lilipat kapag puno na ang progress bar ng dot
  dotsWrap.addEventListener('animationend', () => goTo(current + 1));

  document.getElementById('carouselPrev').addEventListener('click', () => goTo(current - 1));
  document.getElementById('carouselNext').addEventListener('click', () => goTo(current + 1));
  slides.forEach((s, i) => s.addEventListener('click', () => {
    if (dragged) return;
    if (i !== current) goTo(i); else GSK.detail.show('project', i);
  }));

  viewport.addEventListener('pointerdown', e => { startX = e.clientX; dragged = false; setPaused(); });
  window.addEventListener('pointerup', e => {
    if (startX === null) return;
    const diff = e.clientX - startX;
    startX = null;
    if (Math.abs(diff) > 45) { dragged = true; goTo(current + (diff < 0 ? 1 : -1)); }
    setPaused();
  });
  window.addEventListener('pointercancel', () => { startX = null; setPaused(); });

  carousel.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = true; setPaused(); } });
  carousel.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { hover = false; setPaused(); } });

  document.addEventListener('keydown', e => {
    if (!visible || detail.open) return;
    if (e.key === 'ArrowLeft') goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; setPaused(); }, { threshold: .4 }).observe(carousel);
  } else {
    visible = true;
  }
  goTo(0); setPaused();
  detail.addEventListener('close', setPaused);
  document.querySelectorAll('.card, .team-card, .carousel__slide').forEach(el => el.addEventListener('click', setPaused));

  // isang loop lang: ang nakikitang animation lang ang iginuguhit
  const artCanvases = slides.map(slide => slide.querySelector('.fx'));
  function fxLoop(now) {
    const t = now / 1000;
    if (detail.open) paintFx(document.getElementById('dCanvas'), GSK.detail.view().fx, t, GSK.detail.view().index);
    else if (visible) artCanvases.forEach((canvas, i) => {
      const off = Math.min((i - current + total) % total, (current - i + total) % total);
      if (off <= 1) paintFx(canvas, canvas.dataset.fx, off ? 2 : t);
    });
    if (!still) requestAnimationFrame(fxLoop);
  }
  if (still) { artCanvases.forEach(canvas => paintFx(canvas, canvas.dataset.fx, 2)); window.addEventListener('scroll', () => artCanvases.forEach(canvas => paintFx(canvas, canvas.dataset.fx, 2)), { passive: true }); }
  else requestAnimationFrame(fxLoop);
})();
