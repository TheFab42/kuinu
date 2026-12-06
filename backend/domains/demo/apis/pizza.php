<?php
declare(strict_types=1);

require_once __DIR__ . '/../../../kuinuCore/ServiceHandler.php';

try {
    $config = require __DIR__ . '/../../../config/database.local.php';
    $database = new \Kuinu\DatabaseConnector($config);
    $executor = new \Kuinu\ProcedureExecutor($database);
    $handler = new \Kuinu\ServiceHandler($executor, [
        'demo_getPizza' => [
            'method' => 'POST',
            'procedure' => 'demo_getPizza',
            'inputArgs' => [],
            'policies' => ['demoEnabled'],
        ],
    ], [
        'demoEnabled' => static fn(array $args, string $service): bool => true,
    ]);
    $handler->handle();
} catch (\Throwable $error) {
    error_log('Kuinu demo configuration failure: ' . $error->getMessage());
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo '{"error":"Internal server error"}';
}
