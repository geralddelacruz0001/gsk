<?php defined('APP_ROOT') || exit; ?>
    <section class="section" id="services">
      <div class="section__head reveal">
        <div class="section__eyebrow">What We Do</div>
        <h2 class="section__title">Services</h2>
      </div>
      <div class="grid">
<?php foreach (require APP_ROOT . '/data/services.php' as $i => $s): ?>
        <div class="card reveal" data-service="<?= e($s['fx']) ?>" data-items="<?= e(json_encode($s['items'])) ?>" role="button" tabindex="0" style="--delay:<?= ($i % 4) / 10 ?>s">
          <span class="card__fx" aria-hidden="true"></span>
          <span class="card__num"><?= sprintf('%02d', $i + 1) ?></span>
          <div class="card__icon"><svg viewBox="0 0 24 24"><?= $s['icon'] /* SVG na galing sa sarili nating data file */ ?></svg></div>
          <div class="card__title"><?= e($s['title']) ?></div>
          <div class="card__desc"><?= e($s['desc']) ?></div>
          <span class="card__more">Explore →</span>
        </div>
<?php endforeach; ?>
      </div>
    </section>
