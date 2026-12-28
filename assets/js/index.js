/* Galaxy landing page: crystals at contact form */
(() => {
  const $ = id => document.getElementById(id);
  let items = [];
  try { items = JSON.parse($('libraryData').textContent) || []; } catch (err) {}

  const space = GSK.space({ items, planet: true, pickable: true, density: [80000, 5, 16], warpLinks: '.company-logo' });
  space.canvas.addEventListener('click', e => { const g = space.gemAt(e.clientX, e.clientY); if (g) openModal(g); });

  // ===================== MODAL + FORM -> api.php =====================
  const backdrop = $('modalBackdrop'), form = $('contactForm'), status = $('formStatus'), send = $('modalSend');
  let closeTimer;

  function openModal(gem) {
    const d = gem.data || {};
    clearTimeout(closeTimer);
    $('modalTitle').textContent = d.name || 'Item';
    $('modalSubtitle').textContent = d.category || 'Category';
    $('modalDesc').textContent = d.description || '';
    $('modalShape').setAttribute('points', Array.from({ length: gem.n }, (_, i) => {
      const a = i / gem.n * Math.PI * 2 - Math.PI / 2;
      return `${12 + Math.cos(a) * 10},${12 + Math.sin(a) * 10}`;
    }).join(' '));
    form.reset();
    $('itemId').value = d.id ?? '';
    status.textContent = ''; status.className = 'form-status';
    backdrop.classList.add('active');
    document.body.classList.add('modal-open');
    if (window.matchMedia('(pointer: fine)').matches) setTimeout(() => $('email').focus(), 80);
  }
  function closeModal() {
    clearTimeout(closeTimer);
    backdrop.classList.remove('active');
    document.body.classList.remove('modal-open');
    if (document.activeElement) document.activeElement.blur();
  }
  $('modalClose').addEventListener('click', closeModal);
  backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    status.textContent = 'Sending...'; status.className = 'form-status';
    send.disabled = true;
    const payload = {
      email: $('email').value.trim(),
      name: $('name').value.trim(),
      message: $('message').value.trim(),
      item_id: $('itemId').value || null
    };
    try {
      const res = await fetch('api.php?action=save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.ok) {
        status.textContent = '✔ Message saved. Salamat!'; status.className = 'form-status ok';
        form.reset();
        closeTimer = setTimeout(closeModal, 1400);
      } else {
        status.textContent = '✖ ' + (data.error || 'Failed to save.'); status.className = 'form-status err';
      }
    } catch (err) {
      status.textContent = '✖ Network error.'; status.className = 'form-status err';
    } finally {
      send.disabled = false;
    }
  });
})();
