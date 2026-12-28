<?php
// Login, session at CSRF. I-require lang sa mga admin page.
declare(strict_types=1);
defined('APP_ROOT') || exit;

const IDLE_LIMIT    = 30 * 60;      // auto logout kapag 30 minutong walang galaw
const SESSION_LIMIT = 8 * 60 * 60;  // at pagkalipas ng 8 oras kahit aktibo
const MAX_ATTEMPTS  = 5;            // 5 maling login...
const LOCK_WINDOW   = 15 * 60;      // ...sa loob ng 15 minuto = naka-lock

header('Cache-Control: no-store');  // huwag i-cache ang admin pages

if (session_status() === PHP_SESSION_NONE) {
    session_name('gsk_admin');
    ini_set('session.use_only_cookies', '1');
    session_start([
        'cookie_path'     => url(),
        'cookie_httponly' => true,
        'cookie_samesite' => 'Strict',
        'cookie_secure'   => is_https(),
        'use_strict_mode' => true,
    ]);
}

function admin_fingerprint(): string {
    return hash('sha256', $_SERVER['HTTP_USER_AGENT'] ?? '');
}

function admin_ip_allowed(): bool {
    global $config;
    return $config['allowed_ips'] === [] || in_array($_SERVER['REMOTE_ADDR'] ?? '', $config['allowed_ips'], true);
}

function admin_require_ip(): void {
    if (!admin_ip_allowed()) {
        http_response_code(403);
        exit('403 Forbidden');
    }
}

function admin_is_logged_in(): bool {
    global $config;
    if (($_SESSION['admin_ok'] ?? false) !== true) return false;
    $now = time();
    // kapag pinalitan ang password, matatanggal ang lahat ng lumang session
    $ok = $now - ($_SESSION['last_seen'] ?? 0) <= IDLE_LIMIT
       && $now - ($_SESSION['login_at'] ?? 0) <= SESSION_LIMIT
       && hash_equals((string)($_SESSION['agent'] ?? ''), admin_fingerprint())
       && hash_equals((string)($_SESSION['pw'] ?? ''), hash('sha256', $config['admin_password_hash']));
    if (!$ok) { admin_logout(); return false; }
    $_SESSION['last_seen'] = $now;
    return true;
}

// '' kapag pumasok, kung hindi ay ang error message
function admin_login(string $username, string $password): string {
    global $config;
    $hash = (string)$config['admin_password_hash'];
    if ($hash === '') return 'Wala pang admin password. Patakbuhin muna ang tools/set-password.php.';

    $wait = rate_limit('login', MAX_ATTEMPTS, LOCK_WINDOW);
    if ($wait > 0) return 'Masyadong maraming subok. Maghintay ng ' . ceil($wait / 60) . ' minuto.';

    // laging i-verify ang password para hindi mahulaan kung tama ang username
    $passOk = password_verify($password, $hash);
    $userOk = hash_equals((string)$config['admin_user'], $username);
    if (!$passOk || !$userOk) {
        usleep(400000);
        error_log('[auth] maling login mula sa ' . ($_SERVER['REMOTE_ADDR'] ?? '?'));
        return 'Mali ang username o password.';
    }

    rate_limit_clear('login');
    session_regenerate_id(true);
    $_SESSION = [
        'admin_ok'  => true,
        'login_at'  => time(),
        'last_seen' => time(),
        'agent'     => admin_fingerprint(),
        'pw'        => hash('sha256', $hash),
    ];
    return '';
}

function admin_logout(): void {
    $_SESSION = [];
    if (session_status() !== PHP_SESSION_ACTIVE) return;
    $p = session_get_cookie_params();
    setcookie(session_name(), '', [
        'expires' => time() - 42000, 'path' => $p['path'], 'domain' => $p['domain'],
        'secure' => $p['secure'], 'httponly' => $p['httponly'], 'samesite' => 'Strict',
    ]);
    session_destroy();
}

function admin_require_login(): void {
    admin_require_ip();
    if (!admin_is_logged_in()) {
        header('Location: ' . url('login.php'));
        exit;
    }
}

function csrf_token(): string {
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
    return $_SESSION['csrf'];
}

function csrf_valid(): bool {
    $sent = $_POST['csrf'] ?? '';
    return is_string($sent) && !empty($_SESSION['csrf']) && hash_equals($_SESSION['csrf'], $sent);
}
