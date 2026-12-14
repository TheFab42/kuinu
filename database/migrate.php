<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once __DIR__ . '/../backend/kuinuCore/MigrationManager.php';
exit(\Kuinu\MigrationManager::run(
    __DIR__ . '/../backend/config/backend.php',
    __DIR__ . '/../backend/config/environment.local.php',
    $argv[2] ?? 'demo',
    $argv[1] ?? 'status'
));
