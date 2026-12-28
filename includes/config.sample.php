<?php
// Kopyahin ito bilang config.php. ISA LANG ito sa kailangan mong baguhin pag nag-deploy.
return [
    'db_host' => 'localhost',
    'db_name' => 'record_data',
    'db_user' => 'root',        // sa live server: gumawa ng sariling DB user, huwag root
    'db_pass' => '',

    'admin_user' => 'admin',
    // Huwag i-type dito ang password mismo. Patakbuhin: php tools/set-password.php
    'admin_password_hash' => '',

    'secret_path' => 'x7k9q2mz', // dapat kapareho ng pangalan ng folder ng inbox
    'allowed_ips' => [],         // hal. ['203.0.113.10'] para IP mo lang ang makapag-login
];
