  // confirm bago mag-delete
  const dlg = document.getElementById('confirm');
  let pending = null;
  document.querySelectorAll('form.delete').forEach(form => form.addEventListener('submit', ev => {
    const text = 'Permanenteng mabubura ang message #' + form.dataset.id + '.';
    if (!dlg.showModal) { if (!confirm(text)) ev.preventDefault(); return; }
    ev.preventDefault();
    pending = form;
    document.getElementById('confirmText').textContent = text;
    dlg.showModal();
  }));
  document.getElementById('no').addEventListener('click', () => dlg.close());
  document.getElementById('yes').addEventListener('click', () => { dlg.close(); if (pending) pending.submit(); });

  // copy email (gumagana lang ang clipboard sa https o localhost)
  document.querySelectorAll('.copy').forEach(btn => {
    if (!navigator.clipboard) { btn.hidden = true; return; }
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(btn.dataset.email); btn.textContent = '✓ Copied'; }
      catch (err) { btn.textContent = 'Hindi na-copy'; }
      setTimeout(() => btn.textContent = 'Copy email', 1600);
    });
  });

  // mahahabang message
  document.querySelectorAll('.msg').forEach(msg => {
    if (msg.scrollHeight < 200) return;
    msg.classList.add('clamp');
    const more = document.createElement('button');
    more.type = 'button'; more.className = 'more'; more.textContent = 'Show more';
    more.addEventListener('click', () => { more.textContent = msg.classList.toggle('clamp') ? 'Show more' : 'Show less'; });
    msg.after(more);
  });

  // count-up ng stats
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('[data-count]').forEach(el => {
      const end = +el.dataset.count, t0 = performance.now();
      const step = now => { const p = Math.min(1, (now - t0) / 900); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }
