<?php defined('APP_ROOT') || exit; ?>
    <section class="section" id="team">
      <div class="section__head reveal">
        <div class="section__eyebrow">The Crew</div>
        <h2 class="section__title">Meet the Team</h2>
      </div>
      <div class="team-grid">
<?php foreach (require APP_ROOT . '/data/team.php' as $i => $m): ?>
        <div class="team-card reveal" data-skills="<?= e(json_encode($m['skills'])) ?>" role="button" tabindex="0" style="--delay:<?= ($i % 4) / 10 ?>s">
          <div class="team-card__avatar"><?= e(function_exists('mb_substr') ? mb_substr($m['name'], 0, 1) : substr($m['name'], 0, 1)) ?></div>
          <div class="team-card__name"><?= e($m['name']) ?></div>
          <div class="team-card__role"><?= e($m['role']) ?></div>
          <span class="card__more">View profile →</span>
        </div>
<?php endforeach; ?>
      </div>
    </section>
