<?php
// Unang nilo-load ng bawat page: config, database, mga helper at security headers
declare(strict_types=1);

define('APP_ROOT', dirname(__DIR__));
ini_set('display_errors', '0');   // huwag ipakita sa visitor ang error at file path
ini_set('log_errors', '1');

$config = require __DIR__ . '/config.php';
require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

security_headers();
