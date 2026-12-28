<?php
declare(strict_types=1);
defined('APP_ROOT') || exit;

function e($v): string { return htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8'); }

function is_https(): bool {
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';   // ngrok / proxy
}

// Kusang hinahanap kung nasaang folder ang site, kaya gagana sa /tes_web/ o sa domain mismo
function url(string $path = ''): string {
    static $base = null;
    if ($base === null) {
        $root   = str_replace('\\', '/', (string)realpath(APP_ROOT));
        $file   = str_replace('\\', '/', (string)realpath($_SERVER['SCRIPT_FILENAME'] ?? ''));
        $script = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? '/');
        $rel    = substr($file, strlen($root));                       // hal. /x7k9q2mz/inbox.php
        $base   = $rel !== '' && strcasecmp(substr($script, -strlen($rel)), $rel) === 0
                ? substr($script, 0, -strlen($rel))
                : rtrim(dirname($script), '/');
        $base   = '/' . trim($base, '/');
        $base   = rtrim($base, '/') . '/';
    }
    return $base . ltrim($path, '/');
}

// CSS/JS na may version, para hindi maluma sa cache kapag in-update mo ang file
function asset(string $path): string {
    $file = APP_ROOT . '/assets/' . $path;
    return e(url('assets/' . $path) . (is_file($file) ? '?v=' . filemtime($file) : ''));
}

function security_headers(): void {
    header('Content-Type: text/html; charset=utf-8');
    header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
    header('X-Frame-Options: DENY');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: same-origin');
    header_remove('X-Powered-By');
}

// Limitasyon sa dami ng subok. Ibinabalik ang segundong hihintayin (0 = puwede pa).
function rate_limit(string $name, int $max, int $window): int {
    $dir = APP_ROOT . '/storage';
    if (!is_dir($dir) || !is_writable($dir)) $dir = sys_get_temp_dir();
    $file = $dir . '/rl_' . hash('sha256', APP_ROOT . $name . ($_SERVER['REMOTE_ADDR'] ?? ''));

    $fh = @fopen($file, 'c+');
    if (!$fh) { error_log('[rate_limit] hindi makasulat sa ' . $dir); return 0; }
    flock($fh, LOCK_EX);
    $now  = time();
    $hits = json_decode((string)stream_get_contents($fh), true);
    $hits = array_values(array_filter(is_array($hits) ? $hits : [], function ($t) use ($now, $window) { return $t > $now - $window; }));
    $wait = 0;
    if (count($hits) >= $max) {
        $wait = max(1, $hits[0] + $window - $now);
    } else {
        $hits[] = $now;
    }
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($hits));
    flock($fh, LOCK_UN);
    fclose($fh);
    return $wait;
}

function rate_limit_clear(string $name): void {
    $hash = 'rl_' . hash('sha256', APP_ROOT . $name . ($_SERVER['REMOTE_ADDR'] ?? ''));
    @unlink(APP_ROOT . '/storage/' . $hash);
    @unlink(sys_get_temp_dir() . '/' . $hash);
}
