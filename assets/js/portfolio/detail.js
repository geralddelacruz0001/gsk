/* Popup na detalye ng services, team at projects */
(() => {
  const still = GSK.still;
  const paintFx = GSK.paintFx;
  const $ = id => document.getElementById(id);

  const teamCards = [...document.querySelectorAll('.team-card')];
  const serviceCards = [...document.querySelectorAll('.card[data-service]')];
  const text = (el, q) => el.querySelector(q).textContent;
  const list = json => { try { return JSON.parse(json) || []; } catch (err) { return []; } };
  const has = name => (GSK.FX[name] ? name : 'web');   // fallback kung mali ang fx sa data file
  const detail = $('detail');
  let view = null;

  function show(kind, index) {
    const slides = document.querySelectorAll('.carousel__slide');
    const total = { team: teamCards.length, service: serviceCards.length, project: slides.length }[kind];
    index = (index + total) % total;
    let tag, title, desc, chips = [], fx, look = kind;
    if (kind === 'service') {
      const card = serviceCards[index];
      fx = look = has(card.dataset.service);
      title = text(card, '.card__title'); desc = text(card, '.card__desc'); chips = list(card.dataset.items);
      tag = 'Service ' + text(card, '.card__num');
    } else if (kind === 'team') {
      const card = teamCards[index];
      fx = 'team'; title = text(card, '.team-card__name'); tag = text(card, '.team-card__role'); chips = list(card.dataset.skills);
      desc = `${title} is our ${tag} at Good Source Key.`;
      $('dInitial').textContent = title.charAt(0);
    } else {
      const slide = slides[index];
      fx = has(slide.querySelector('.fx').dataset.fx);
      tag = text(slide, '.carousel__slide__tag'); title = text(slide, '.carousel__slide__title'); desc = text(slide, '.carousel__slide__desc');
    }
    view = { kind, index, fx };
    $('dTag').textContent = tag; $('dTitle').textContent = title; $('dDesc').textContent = desc;
    $('dChips').replaceChildren(...chips.map(text => Object.assign(document.createElement('li'), { textContent: text })));
    // i-restart ang opening animation
    if (detail.open) detail.close();
    detail.dataset.kind = look;
    detail.showModal();
    detail.scrollTop = 0;
    if (still) paintFx($('dCanvas'), fx, 2, index);
  }

  function clickable(el, open) {
    el.addEventListener('click', open);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  }
  serviceCards.forEach((card, i) => clickable(card, () => show('service', i)));
  teamCards.forEach((card, i) => clickable(card, () => show('team', i)));

  $('dClose').addEventListener('click', () => detail.close());
  $('dPrev').addEventListener('click', () => { show(view.kind, view.index - 1); $('dPrev').focus(); });
  $('dNext').addEventListener('click', () => { show(view.kind, view.index + 1); $('dNext').focus(); });
  $('dCta').addEventListener('click', () => detail.close());
  detail.addEventListener('click', e => { if (e.target === detail) detail.close(); });

  GSK.detail = { el: detail, show, view: () => view };
})();
