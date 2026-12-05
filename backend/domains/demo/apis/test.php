<?php
declare(strict_types=1);

// Demo only: no database connection, credentials or authentication.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $data): never {
    http_response_code($status);
    echo json_encode($data, JSON_THROW_ON_ERROR);
    exit;
}

// Server-owned allowlist: the client never chooses a stored procedure directly.
$services = [
    'demo_getEmpty' => [
        'procedure' => 'demo_getEmpty',
        'inputArgs' => ['id' => 'string'],
    ],
    'demo_getApps' => [
        'procedure' => 'demo_getApps',
        'inputArgs' => ['id' => 'string'],
    ],
];

function callStoredProcedure(string $procedure, array $args): array {
    // Replace this adapter with a prepared PDO call when MariaDB is integrated.
    return match ($procedure) {
        'demo_getEmpty' => [],
        'demo_getApps' => [
            ['id' => 'demo-1', 'name' => 'Kuinu Demo', 'groupId' => $args['id']],
            ['id' => 'demo-2', 'name' => 'Pizza Manager', 'groupId' => $args['id']],
        ],
        default => throw new LogicException('Unknown demo procedure'),
    };
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['error' => 'Method not allowed']);
}

try {
    $payload = json_decode(file_get_contents('php://input'), false, 512, JSON_THROW_ON_ERROR);
    if (!$payload instanceof stdClass) {
        respond(400, ['error' => 'Expected a JSON object']);
    }
    $payload = (array) $payload;
    $serviceName = $payload['api'] ?? null;
    if (!is_string($serviceName) || !isset($services[$serviceName])) {
        respond(404, ['error' => 'Unknown service']);
    }
    $service = $services[$serviceName];
    $args = [];
    foreach ($service['inputArgs'] as $name => $type) {
        if ($type !== 'string' || !isset($payload[$name]) || !is_string($payload[$name]) || trim($payload[$name]) === '') {
            respond(400, ['error' => 'Invalid or missing argument: ' . $name]);
        }
        $args[$name] = $payload[$name];
    }
    if (array_diff_key($payload, ['api' => true] + $service['inputArgs'])) {
        respond(400, ['error' => 'Unexpected argument']);
    }
    respond(200, callStoredProcedure($service['procedure'], $args));
} catch (JsonException $error) {
    respond(400, ['error' => 'Invalid JSON']);
} catch (Throwable $error) {
    error_log($error->getMessage());
    respond(500, ['error' => 'Internal server error']);
}
