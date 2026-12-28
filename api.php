<?php
// Tumatanggap ng message mula sa contact form. Walang ibang ginagawa.
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';

header('Content-Type: application/json; charset=utf-8');

function respond(array $data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function cut(string $s, int $max): string {
    return function_exists('mb_substr') ? mb_substr($s, 0, $max) : substr($s, 0, $max);
}

if (($_GET['action'] ?? '') !== 'save') respond(['ok' => false, 'error' => 'Unknown action'], 404);
if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(['ok' => false, 'error' => 'POST required'], 405);
// JSON lang: hindi ito magagawa ng simpleng form mula sa ibang website
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) respond(['ok' => false, 'error' => 'JSON required'], 415);

$in = json_decode((string)file_get_contents('php://input', false, null, 0, 30000), true);
if (!is_array($in)) respond(['ok' => false, 'error' => 'Invalid request.'], 400);

$text    = function (string $key) use ($in): string { return is_string($in[$key] ?? null) ? trim($in[$key]) : ''; };
$email   = $text('email');
$name    = cut($text('name'), 120);
$message = $text('message');
$itemId  = filter_var($in['item_id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]) ?: null;

if (strlen($email) > 255 || !filter_var($email, FILTER_VALIDATE_EMAIL)) respond(['ok' => false, 'error' => 'Invalid email address.'], 422);
if ($message === '') respond(['ok' => false, 'error' => 'Message is required.'], 422);
if (strlen($message) > 5000) respond(['ok' => false, 'error' => 'Message too long.'], 422);

// panlaban sa spam: 5 message kada 10 minuto
if (rate_limit('contact', 5, 600) > 0) respond(['ok' => false, 'error' => 'Masyadong maraming message. Subukan ulit mamaya.'], 429);

$pdo = db();
if (!$pdo) respond(['ok' => false, 'error' => 'Server error'], 500);

try {
    $subject = null;
    if ($itemId !== null) {
        $st = $pdo->prepare('SELECT name FROM library_items WHERE id = ?');
        $st->execute([$itemId]);
        $item = $st->fetchColumn();
        if ($item === false) $itemId = null;
        else $subject = cut('Inquiry: ' . $item, 180);
    }
    $pdo->prepare(
        'INSERT INTO record_data (email, name, subject, message, item_id, ip_address, user_agent)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    )->execute([$email, $name !== '' ? $name : null, $subject, $message, $itemId,
        $_SERVER['REMOTE_ADDR'] ?? null, cut($_SERVER['HTTP_USER_AGENT'] ?? '', 255)]);
    respond(['ok' => true]);
} catch (Throwable $ex) {
    error_log('[api] ' . $ex->getMessage());
    respond(['ok' => false, 'error' => 'Server error'], 500);
}
