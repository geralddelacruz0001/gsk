<?php defined('APP_ROOT') || exit; ?>
  <dialog class="detail" id="detail" aria-labelledby="dTitle">
    <button type="button" class="detail__round detail__close" id="dClose" aria-label="Close">✕</button>
    <div class="detail__grid">
      <div class="detail__visual">
        <canvas id="dCanvas" aria-hidden="true"></canvas>
        <div class="detail__initial" id="dInitial" aria-hidden="true"></div>
      </div>
      <div class="detail__body" id="dBody">
        <div class="detail__tag" id="dTag"></div>
        <h2 class="detail__title" id="dTitle"></h2>
        <p class="detail__desc" id="dDesc"></p>
        <ul class="detail__chips" id="dChips"></ul>
        <div class="detail__actions">
          <button type="button" class="detail__round" id="dPrev" aria-label="Previous">‹</button>
          <button type="button" class="detail__round" id="dNext" aria-label="Next">›</button>
          <a href="#contact" class="btn-primary" id="dCta">Get in Touch</a>
        </div>
      </div>
    </div>
  </dialog>
