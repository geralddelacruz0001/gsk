<?php
require __DIR__ . '/includes/bootstrap.php';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="robots" content="noindex,nofollow,noarchive">
  <title>Good Source Key — Portfolio</title>
  <link rel="stylesheet" href="<?= asset('css/portfolio.css') ?>">
  <script src="<?= asset('js/portfolio/boot.js') ?>"></script>
</head>
<body>

  <canvas class="layer" id="space-canvas"></canvas>
  <canvas class="layer" id="star-canvas"></canvas>
  <canvas class="layer" id="matrix-canvas"></canvas>
  <canvas class="layer" id="polygon-canvas"></canvas>
  <div class="scrim" id="scrim"></div>
  <div class="flash"></div>
  <div class="cursor-glow" id="cursorGlow"></div>
  <div class="progress" id="progress"></div>
  <div class="topfade" id="topfade"></div>

  <a class="company-logo" href="index.php" title="Back to Galaxy" aria-label="Back to Galaxy">
    <canvas id="logo-canvas" width="420" height="200"></canvas>
  </a>

  <nav class="nav" id="nav">
    <span class="nav__pill" id="navPill"></span>
    <a href="#home" class="active">Home</a>
    <a href="#work">Work</a>
    <a href="#services">Services</a>
    <a href="#team">Team</a>
    <a href="#contact">Contact</a>
  </nav>

  <main class="page">

    <?php
    // bawat section ay nasa sariling file sa folder na sections/
    foreach (['hero', 'featured-work', 'services', 'team', 'contact'] as $section) {
        require __DIR__ . "/sections/{$section}.php";
    }
    ?>

    <div class="footer">© <?= date('Y') ?> Good Source Key — All rights reserved.</div>
  </main>

  <?php require __DIR__ . '/sections/detail-view.php'; ?>

  <script src="<?= asset('js/space.js') ?>" defer></script>
  <script src="<?= asset('js/portfolio/page.js') ?>" defer></script>
  <script src="<?= asset('js/portfolio/fx.js') ?>" defer></script>
  <script src="<?= asset('js/portfolio/detail.js') ?>" defer></script>
  <script src="<?= asset('js/portfolio/carousel.js') ?>" defer></script>
  <script src="<?= asset('js/logo.js') ?>" defer></script>
</body>
</html>
