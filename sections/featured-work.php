<?php defined('APP_ROOT') || exit; ?>
    <section class="section" id="work">
      <div class="section__head reveal">
        <div class="section__eyebrow">Featured Work</div>
        <h2 class="section__title">Projects That Orbit Around Ideas</h2>
        <p class="section__desc">Swipe, drag, or use the arrows to explore our latest creations.</p>
      </div>

      <div class="carousel reveal" id="carousel" aria-roledescription="carousel">
        <div class="carousel__viewport" id="carouselViewport">

<?php foreach (require APP_ROOT . '/data/projects.php' as $p): ?>
          <article class="carousel__slide">
            <div class="art">
              <canvas class="fx" data-fx="<?= e($p['fx']) ?>" aria-hidden="true"></canvas>
              <span class="art__open">View project ↗</span>
            </div>
            <div class="carousel__slide__content">
              <span class="carousel__slide__tag"><?= e($p['tag']) ?></span>
              <h3 class="carousel__slide__title"><?= e($p['title']) ?></h3>
              <p class="carousel__slide__desc"><?= e($p['desc']) ?></p>
            </div>
          </article>
<?php endforeach; ?>

        </div>

        <div class="carousel__controls">
          <button type="button" class="carousel__btn" id="carouselPrev" aria-label="Previous slide">‹</button>
          <div class="carousel__dots" id="carouselDots"></div>
          <button type="button" class="carousel__btn" id="carouselNext" aria-label="Next slide">›</button>
        </div>
      </div>
    </section>
