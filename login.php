<?php
require __DIR__ . '/includes/bootstrap.php';
require __DIR__ . '/includes/auth.php';
admin_require_ip();

$inbox = url($config['secret_path'] . '/inbox.php');
if (admin_is_logged_in()) { header('Location: ' . $inbox); exit; }

$err = '';
$u   = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $u = is_string($_POST['username'] ?? null) ? trim($_POST['username']) : '';
    $p = is_string($_POST['password'] ?? null) ? $_POST['password'] : '';
    $err = csrf_valid() ? admin_login($u, $p) : 'Expired na ang page. Subukan ulit.';
    if ($err === '') { header('Location: ' . $inbox); exit; }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex,nofollow,noarchive">
<title>Login</title>
<link rel="stylesheet" href="<?= asset('css/admin-base.css') ?>">
<link rel="stylesheet" href="<?= asset('css/login.css') ?>">
</head>
<body>
<canvas id="stars"></canvas>

<form class="box<?= $err ? ' shake' : '' ?>" method="post" id="loginForm">
  <canvas id="logo-canvas" width="420" height="200"></canvas>
  <h1>Admin Login</h1>
  <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
  <?php if ($err): ?><div class="err" role="alert"><?= htmlspecialchars($err) ?></div><?php endif; ?>
  <div class="field">
    <input type="text" id="username" name="username" placeholder=" " value="<?= htmlspecialchars($u, ENT_QUOTES, 'UTF-8') ?>" autocomplete="username" required <?= $err ? '' : 'autofocus' ?>>
    <label for="username">Username</label>
  </div>
  <div class="field pw">
    <input type="password" id="password" name="password" placeholder=" " autocomplete="current-password" required <?= $err ? 'autofocus' : '' ?>>
    <label for="password">Password</label>
    <button type="button" class="toggle" id="toggle" aria-label="Show password">Show</button>
  </div>
  <button type="submit" class="enter" id="enter">Enter</button>
</form>
<script src="<?= asset('js/stars.js') ?>" defer></script>
<script src="<?= asset('js/login.js') ?>" defer></script>
<script src="<?= asset('js/logo.js') ?>" defer></script>
</body>
</html>