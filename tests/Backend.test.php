<?php
declare(strict_types=1);
require_once __DIR__ . '/../backend/kuinuCore/ServiceHandler.php';

use Kuinu\ServiceHandler;

function check(bool $condition, string $message): void {
    if (!$condition) throw new RuntimeException($message);
    echo "PASS: $message\n";
}

$services = [
    'demo' => [
        'method' => 'POST', 'access' => 'public',
        'inputArgs' => [
            'name' => ['dataType' => 'string'],
            'limit' => ['dataType' => 'integer', 'optional' => true, 'defaultValue' => 100],
        ],
        'policies' => ['deny'],
    ],
];
$seen = [];
$handler = new ServiceHandler(null, $services, [
    'deny' => static function(array $args) use (&$seen): array {
        $seen = $args;
        return ['status' => 403, 'body' => ['error' => 'Access denied']];
    },
]);
check($handler->dispatch('POST', ['api' => 'demo', 'name' => 'pizza']) === [403, ['error' => 'Access denied']], 'Policy denial has error body');
check($seen === ['name' => 'pizza', 'limit' => 100], 'Optional default reaches policy');
$handler->dispatch('POST', ['api' => 'demo', 'name' => 'pizza', 'limit' => 5]);
check($seen['limit'] === 5, 'Explicit optional value retained');
check($handler->dispatch('POST', ['api' => 'demo'])[0] === 400, 'Missing required parameter rejected');
check($handler->dispatch('POST', ['api' => 'demo', 'name' => 'pizza', 'limit' => null])[0] === 400, 'Explicit null is not omission');
check($handler->dispatch('POST', ['api' => 'demo', 'name' => 'pizza', 'extra' => true])[0] === 400, 'Unknown parameter rejected');
$invalid = new ServiceHandler(null, $services, ['deny' => static fn() => ['status' => 403, 'body' => ['muh']]]);
$rejected = false;
try { $invalid->dispatch('POST', ['api' => 'demo', 'name' => 'pizza']); }
catch (LogicException $error) { $rejected = $error->getMessage() === 'Policy denial requires an error message'; }
check($rejected, 'Malformed policy denial rejected');
echo "7 backend checks passed\n";
