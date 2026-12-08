<?php
declare(strict_types=1);

require_once __DIR__ . '/../../../kuinuCore/Backend.php';

\Kuinu\Backend::serve(
    __DIR__ . '/../../../config/backend.php',
    __DIR__ . '/../../../config/environment.local.php',
    'demo'
);
