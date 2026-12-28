-- Para sa bagong server. Ligtas patakbuhin kahit may laman na ang database.
CREATE DATABASE IF NOT EXISTS record_data CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE record_data;

CREATE TABLE IF NOT EXISTS library_items (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(120) NOT NULL,
  category    VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  sides       TINYINT UNSIGNED NOT NULL DEFAULT 5,
  color_r     TINYINT UNSIGNED NOT NULL DEFAULT 150,
  color_g     TINYINT UNSIGNED NOT NULL DEFAULT 120,
  color_b     TINYINT UNSIGNED NOT NULL DEFAULT 255,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS record_data (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  email       VARCHAR(255) NOT NULL,
  name        VARCHAR(120) DEFAULT NULL,
  subject     VARCHAR(180) DEFAULT NULL,
  message     TEXT NOT NULL,
  item_id     INT DEFAULT NULL,
  ip_address  VARCHAR(45) DEFAULT NULL,
  user_agent  VARCHAR(255) DEFAULT NULL,
  is_read     TINYINT(1) NOT NULL DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY idx_email (email),
  KEY idx_created (created_at),
  KEY idx_item (item_id),
  CONSTRAINT fk_record_item FOREIGN KEY (item_id) REFERENCES library_items(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- sample items, ilalagay lang kapag walang laman ang table
INSERT INTO library_items (name, category, description, sides, color_r, color_g, color_b)
SELECT * FROM (
  SELECT '' AS c1, '' AS c2, '' AS c3, 0 AS c4, 0 AS c5, 0 AS c6, 0 AS c7 FROM DUAL WHERE 1 = 0 UNION ALL
  SELECT 'Nebula UI',       'Component Library', 'A collection of glowing, space-themed UI components with smooth animations and glassmorphism effects.', 5, 150, 120, 255 UNION ALL
  SELECT 'Prism Icons',     'Icon Set',           'Over 500 geometric vector icons designed for modern interfaces. Scalable, customizable, and lightweight.', 4, 120, 160, 255 UNION ALL
  SELECT 'Quantum Grid',    'Layout System',      'A responsive 12-column grid system with advanced breakpoint controls and fluid typography support.', 6, 200, 130, 255 UNION ALL
  SELECT 'Aether Charts',   'Data Visualization', 'Interactive charts and graphs with real-time data binding, animated transitions, and dark-mode support.', 5, 130, 200, 255 UNION ALL
  SELECT 'Flux Motion',     'Animation Toolkit',  'A physics-based animation library for creating smooth, natural motion effects with minimal code.', 3, 255, 150, 220 UNION ALL
  SELECT 'Vertex Forms',    'Form Builder',       'Drag-and-drop form builder with validation, conditional logic, and accessibility built-in.', 4, 180, 180, 255 UNION ALL
  SELECT 'Chromatic Theme', 'Theme Engine',       'Dynamic theming system with CSS variable support, live preview, and automatic dark/light mode.', 6, 150, 120, 255 UNION ALL
  SELECT 'Polygon UI',      'Design System',      'A complete design system featuring geometric components, tokens, and documentation.', 5, 120, 160, 255 UNION ALL
  SELECT 'Strata CSS',      'CSS Framework',      'Utility-first CSS framework with built-in dark mode, responsive helpers, and zero config.', 4, 200, 130, 255 UNION ALL
  SELECT 'Orbit Router',    'Navigation',         'Lightweight client-side router with nested routes, lazy loading, and smooth page transitions.', 6, 130, 200, 255
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM library_items);
