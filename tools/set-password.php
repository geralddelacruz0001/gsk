<?php
// Pagtakda ng admin password. Sa command line lang gumagana.
// Windows/XAMPP:  C:\xampp\php\php.exe tools\set-password.php
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }

$file = dirname(__DIR__) . '/includes/config.php';
echo "Bagong admin password (12 character o higit pa): ";
$password = rtrim((string)fgets(STDIN), "\r\n");
if (strlen($password) < 12) exit("Masyadong maikli. Walang binago.\n");

$line  = "'admin_password_hash' => " . var_export(password_hash($password, PASSWORD_DEFAULT), true) . ',';
$count = 0;
$new = preg_replace_callback("/'admin_password_hash'\s*=>\s*'[^']*',/", function () use ($line) { return $line; },
    (string)file_get_contents($file), 1, $count);
if (!$count || file_put_contents($file, $new) === false) exit("Hindi na-update ang includes/config.php.\n");
echo "Tapos na. Puwede ka nang mag-login. Isara ang window na ito.\n";
