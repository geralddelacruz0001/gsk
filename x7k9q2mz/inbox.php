<?php
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/../includes/auth.php';
admin_require_login();   // guard: hindi makakapasok kung hindi naka-login
$csrf = csrf_token();    // para hindi ma-trigger ng ibang website ang delete / mark read

// ------------------------------------------------------------
// Filters
// ------------------------------------------------------------
$q      = is_string($_GET['q'] ?? null) ? trim($_GET['q']) : '';
$filter = $_GET['filter'] ?? 'all';
if (!in_array($filter, ['all', 'unread', 'read'], true)) $filter = 'all';

function inbox_url(string $filter, string $q): string {
    $args = [];
    if ($filter !== 'all') $args['filter'] = $filter;
    if ($q !== '')         $args['q'] = $q;
    return 'inbox.php' . ($args ? '?' . http_build_query($args) : '');
}

// ------------------------------------------------------------
// POST actions: mark read / unread / delete
// ------------------------------------------------------------
$pdo = db();
if (!$pdo) { http_response_code(500); exit('Hindi maka-connect sa database. Tingnan ang includes/config.php.'); }

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_valid()) {
        http_response_code(403);
        exit('Expired na ang page. Bumalik at i-refresh.');
    }
    $act = $_POST['action'] ?? '';
    $id  = (int)($_POST['id'] ?? 0);

    if ($act === 'mark_read' && $id > 0) {
        $pdo->prepare("UPDATE record_data SET is_read = 1 WHERE id = ?")->execute([$id]);
    } elseif ($act === 'mark_unread' && $id > 0) {
        $pdo->prepare("UPDATE record_data SET is_read = 0 WHERE id = ?")->execute([$id]);
    } elseif ($act === 'delete' && $id > 0) {
        $pdo->prepare("DELETE FROM record_data WHERE id = ?")->execute([$id]);
    }
    header('Location: ' . inbox_url($filter, $q));
    exit;
}

$where  = [];
$params = [];

if ($q !== '') {
    $where[] = "(r.email LIKE :q1 OR r.name LIKE :q2 OR r.subject LIKE :q3 OR r.message LIKE :q4)";
    foreach ([':q1', ':q2', ':q3', ':q4'] as $key) $params[$key] = '%' . $q . '%';
}
if ($filter === 'unread') $where[] = "r.is_read = 0";
if ($filter === 'read')   $where[] = "r.is_read = 1";

$sql = "SELECT r.*, i.name AS item_name, i.category AS item_category
        FROM record_data r
        LEFT JOIN library_items i ON i.id = r.item_id";
if ($where) $sql .= " WHERE " . implode(' AND ', $where);
$sql .= " ORDER BY r.created_at DESC LIMIT 300";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$rows = $stmt->fetchAll();

$total  = (int)$pdo->query("SELECT COUNT(*) FROM record_data")->fetchColumn();
$unread = (int)$pdo->query("SELECT COUNT(*) FROM record_data WHERE is_read = 0")->fetchColumn();
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex,nofollow,noarchive">
<title>Inbox — record_data</title>
<link rel="stylesheet" href="<?= asset('css/admin-base.css') ?>">
<link rel="stylesheet" href="<?= asset('css/inbox.css') ?>">
</head>
<body>
<canvas id="stars"></canvas>

<header class="top">
  <div>
    <a href="../index.php" aria-label="Galaxy"><canvas id="logo-canvas" width="420" height="200"></canvas></a>
    <nav>
      <a class="btn" href="../index.php">← Galaxy</a>
      <form method="post" action="../logout.php">
        <input type="hidden" name="csrf" value="<?= e($csrf) ?>">
        <button type="submit" class="btn">Logout</button>
      </form>
    </nav>
  </div>
</header>

<main>
  <h1>Inbox</h1>
  <p class="subtitle">Lahat ng nag-send ng email at message</p>

  <div class="stats">
    <?php foreach (['all' => ['Total', $total], 'unread' => ['Unread', $unread], 'read' => ['Read', $total - $unread]] as $key => [$label, $n]): ?>
      <a class="stat <?= $filter === $key ? 'active' : '' ?>" href="<?= e(inbox_url($key, $q)) ?>">
        <b data-count="<?= (int)$n ?>"><?= (int)$n ?></b><span><?= $label ?></span>
      </a>
    <?php endforeach; ?>
  </div>

  <form class="search" method="get" action="inbox.php" role="search">
    <?php if ($filter !== 'all'): ?><input type="hidden" name="filter" value="<?= e($filter) ?>"><?php endif; ?>
    <input type="search" name="q" value="<?= e($q) ?>" placeholder="Search email, name, subject, message…" aria-label="Search">
    <button type="submit" class="btn gold">Search</button>
    <?php if ($q !== '' || $filter !== 'all'): ?><a class="btn" href="inbox.php">Clear</a><?php endif; ?>
  </form>

  <div class="list">
    <?php if (!$rows): ?>
      <div class="empty"><b>🌌</b><?= ($q !== '' || $filter !== 'all') ? 'Walang tumugmang record.' : 'Wala pang records.' ?></div>
    <?php else: foreach ($rows as $n => $r):
      $id    = (int)$r['id'];
      $label = trim((string)($r['name'] ?? '')) !== '' ? $r['name'] : $r['email'];
      preg_match('/./u', (string)$label, $first);
    ?>
      <article class="card <?= $r['is_read'] ? '' : 'unread' ?>" style="--delay:<?= min($n, 8) * 0.06 ?>s">
        <div class="head">
          <div class="avatar" aria-hidden="true"><?= e(strtoupper($first[0] ?? '?')) ?></div>
          <div class="who">
            <strong><?= e($label) ?></strong>
            <a href="mailto:<?= e($r['email']) ?>"><?= e($r['email']) ?></a>
          </div>
          <div class="when">
            <?php if (!$r['is_read']): ?><span class="new">NEW</span><br><?php endif; ?>
            <?= e($r['created_at']) ?>
          </div>
        </div>
        <div class="meta">
          <?php if (!empty($r['item_name'])): ?><span class="tag">◆ <?= e($r['item_name']) ?></span><?php endif; ?>
          <?php if (!empty($r['subject'])): ?><span>✉️ <?= e($r['subject']) ?></span><?php endif; ?>
          <span>🌐 <?= e($r['ip_address'] ?? '—') ?></span>
          <span>#<?= $id ?></span>
        </div>
        <div class="msg"><?= e($r['message']) ?></div>
        <div class="actions">
          <a class="btn gold" href="mailto:<?= e($r['email']) ?>">Reply</a>
          <button type="button" class="btn copy" data-email="<?= e($r['email']) ?>">Copy email</button>
          <form method="post" action="<?= e(inbox_url($filter, $q)) ?>">
            <input type="hidden" name="csrf" value="<?= e($csrf) ?>">
            <input type="hidden" name="action" value="<?= $r['is_read'] ? 'mark_unread' : 'mark_read' ?>">
            <input type="hidden" name="id" value="<?= $id ?>">
            <button class="btn" type="submit"><?= $r['is_read'] ? '↺ Mark unread' : '✓ Mark read' ?></button>
          </form>
          <form method="post" action="<?= e(inbox_url($filter, $q)) ?>" class="delete last" data-id="<?= $id ?>">
            <input type="hidden" name="csrf" value="<?= e($csrf) ?>">
            <input type="hidden" name="action" value="delete">
            <input type="hidden" name="id" value="<?= $id ?>">
            <button class="btn danger" type="submit">Delete</button>
          </form>
        </div>
      </article>
    <?php endforeach; endif; ?>
  </div>
</main>

<dialog id="confirm">
  <h2>Burahin?</h2>
  <p id="confirmText"></p>
  <div class="actions">
    <button type="button" class="btn" id="no">Cancel</button>
    <button type="button" class="btn danger" id="yes">Delete</button>
  </div>
</dialog>
<script src="<?= asset('js/stars.js') ?>" defer></script>
<script src="<?= asset('js/inbox.js') ?>" defer></script>
<script src="<?= asset('js/logo.js') ?>" defer></script>
</body>
</html>