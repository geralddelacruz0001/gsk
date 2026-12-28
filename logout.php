<?php
require __DIR__ . '/includes/bootstrap.php';
require __DIR__ . '/includes/auth.php';

$done = !admin_is_logged_in();
if (!$done && $_SERVER['REQUEST_METHOD'] === 'POST' && csrf_valid()) {
    admin_logout();
    $done = true;
}
if ($done) header('Refresh: 3; url=login.php');   // balik sa login pagkalipas ng 3 segundo
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex,nofollow,noarchive">
<title>Logged out</title>
<link rel="stylesheet" href="<?= asset('css/admin-base.css') ?>">
<link rel="stylesheet" href="<?= asset('css/logout.css') ?>">
</head>
<body>
<canvas id="stars"></canvas>

<main class="box">
  <canvas id="logo-canvas" width="420" height="200"></canvas>
<?php if ($done): ?>
  <h1>Logged out</h1>
  <p>Naka-logout ka na. Ingat!</p>
  <div class="bar"></div>
  <a href="login.php">Bumalik sa login →</a>
<?php else: ?>
  <h1>Logout</h1>
  <p>Sigurado ka bang mag-logout?</p>
  <form method="post" action="logout.php">
    <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
    <button type="submit" class="out">Oo, mag-logout</button>
  </form>
<?php endif; ?>
</main>
<script src="<?= asset('js/stars.js') ?>" defer></script>
<script src="<?= asset('js/logo.js') ?>" defer></script>
</body>
</html>