<?php
// Kumokonekta lang kapag kailangan. null ang balik kapag down ang database.
declare(strict_types=1);
defined('APP_ROOT') || exit;

function db(): ?PDO {
    global $config;
    static $pdo = null, $tried = false;
    if ($tried) return $pdo;
    $tried = true;
    try {
        $pdo = new PDO(
            "mysql:host={$config['db_host']};dbname={$config['db_name']};charset=utf8mb4",
            $config['db_user'],
            $config['db_pass'],
            [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]
        );
    } catch (PDOException $e) {
        error_log('[db] ' . $e->getMessage());
    }
    return $pdo;
}
