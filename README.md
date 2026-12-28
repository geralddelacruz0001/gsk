# Good Source Key (tes_web)

## Saan ie-edit
| Gusto mong baguhin | File |
|---|---|
| Featured Work | `data/projects.php` (laman), `sections/featured-work.php` (ayos) |
| Services | `data/services.php`, `sections/services.php` |
| Meet the Team | `data/team.php`, `sections/team.php` |
| Contact | `sections/contact.php` |
| Hero (unang bahagi ng portfolio) | `sections/hero.php` |
| Contact form sa crystals | `sections/inquiry-modal.php` |
| Kulay at ayos | `assets/css/` |
| Animations at effects | `assets/js/` |
| Database at admin settings | `includes/config.php` |

## Paglipat mula sa lumang tes_web (XAMPP)
1. I-backup ang lumang folder at **ilipat sa labas ng htdocs**.
2. Ilagay ang bagong `tes_web` sa `C:\xampp\htdocs\`.
3. Kung may sarili kang DB username/password, ilagay sa `includes/config.php`.
4. Gumawa ng bagong admin password (12+ character). Sa Command Prompt, sa loob ng tes_web:
   `C:\xampp\php\php.exe tools\set-password.php`
5. Buksan ang http://localhost/tes_web/ at mag-login sa http://localhost/tes_web/login.php

## Pag nag-deploy sa live server
- Gumamit ng HTTPS.
- Huwag `root` ang database user; gumawa ng user na para lang sa database na ito.
- Bagong server: i-import ang `database/schema.sql`. Sa shared hosting, alisin muna ang linyang
  `CREATE DATABASE` at `USE` kung may ibinigay nang database sa iyo.
- Dapat writable ang folder na `storage/` (dito binibilang ang maling login).
- Gumagana ang mga `.htaccess` sa Apache. Kung **Nginx** ang server, hindi ito binabasa:
  kailangang i-block sa Nginx config ang `includes, data, sections, storage, database, tools` at mga nakatagong file.
- Huwag i-upload ang `.git` folder.

## Security na nakalagay
- 5 maling login = 15 minutong lock (kada IP)
- auto logout: 30 minutong walang galaw, o 8 oras
- CSRF token sa login, logout, delete at mark read
- 5 message kada 10 minuto sa contact form
- optional: `allowed_ips` sa config para IP mo lang ang makapasok sa admin
"# gsk" 
