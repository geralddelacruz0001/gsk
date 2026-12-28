<?php
require __DIR__ . '/includes/bootstrap.php';

// Mga crystal galing database. Kapag down ang DB, bubukas pa rin ang page.
$items = [];
if ($pdo = db()) {
    try {
        $items = $pdo->query('SELECT id, name, category, description, sides, color_r, color_g, color_b FROM library_items ORDER BY id LIMIT 40')->fetchAll();
    } catch (PDOException $ex) {
        error_log('[index] ' . $ex->getMessage());
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="robots" content="noindex,nofollow,noarchive">
  <title>Galaxy Library — Landing</title>
  <link rel="stylesheet" href="<?= asset('css/index.css') ?>">
</head>
<body>

  <canvas class="layer" id="space-canvas"></canvas>
  <canvas class="layer" id="star-canvas"></canvas>
  <canvas class="layer" id="matrix-canvas"></canvas>
  <canvas class="layer" id="polygon-canvas"></canvas>
  <div class="vignette"></div>

  <a class="company-logo" href="portfolio.php" title="Visit our company portfolio" aria-label="Good Source Key — View Portfolio">
    <span class="halo halo--glow"></span>
    <span class="halo halo--ring"></span>
    <span class="halo halo--ring halo--ring2"></span>
    <canvas id="logo-canvas" width="420" height="200"></canvas>
  </a>

  <div class="hint">Tap a crystal to inquire · Tap the logo for our portfolio</div>
  <div class="flash"></div>

  <?php require __DIR__ . '/sections/inquiry-modal.php'; ?>

  <script type="application/json" id="libraryData"><?= json_encode($items, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?: '[]' ?></script>
  <script src="<?= asset('js/space.js') ?>" defer></script>
  <script src="<?= asset('js/index.js') ?>" defer></script>
  <script src="<?= asset('js/logo.js') ?>" defer></script>
</body>
</html>
