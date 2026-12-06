<?php
declare(strict_types=1);

require_once __DIR__ . '/../../../kuinuCore/ServiceHandler.php';

try {
    $debug = getenv('KUINU_BACKEND_DEBUG') === '1';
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
        'demo_getPizzaDenied' => [
            'method' => 'POST',
            // Intentionally nonexistent: a denial must never reach the executor.
            'procedure' => 'demo_policyMustNotExecute',
            'inputArgs' => [],
            'policies' => ['demoDenied'],
        ],
    ], [
        'demoEnabled' => static fn(array $args, string $service): bool => true,
        'demoDenied' => static fn(array $args, string $service): array => [
            'status' => 401,
            'body' => ['muh'],
        ],
    ], debug: $debug);
    $handler->handle();
} catch (\Throwable $error) {
    error_log('Kuinu demo configuration failure: ' . get_class($error)
        . (($debug ?? false) ? ' | ' . str_replace(["\r", "\n"], ' ', $error->getMessage()) : ''));
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo '{"error":"Internal server error"}';
}
