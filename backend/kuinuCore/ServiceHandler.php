<?php
declare(strict_types=1);

namespace Kuinu;

require_once __DIR__ . '/ProcedureExecutor.php';

final class ServiceHandler
{
    public function __construct(
        private readonly ProcedureExecutor $executor,
        private readonly array $services,
        private readonly array $policies = [],
        private readonly bool $debug = false
    ) {}

    // Pure request dispatch apart from developer policies and database execution.
    // Returns HTTP status and response body; no global request state is required.
    public function dispatch(string $method, array $payload): array
    {
        $name = $payload['api'] ?? null;
        if (!is_string($name) || !array_key_exists($name, $this->services)) {
            return [404, ['error' => 'Unknown service']];
        }
        $service = $this->services[$name];
        if ($method !== ($service['method'] ?? 'POST')) {
            return [405, ['error' => 'Method not allowed']];
        }
        unset($payload['api']);
        $definition = $service['inputArgs'] ?? [];
        if (array_diff_key($payload, $definition)) {
            return [400, ['error' => 'Unexpected argument']];
        }
        $arguments = [];
        foreach ($definition as $key => $type) {
            if (!array_key_exists($key, $payload) || !$this->valid($payload[$key], $type)) {
                return [400, ['error' => 'Invalid or missing argument: ' . $key]];
            }
            $arguments[$key] = $payload[$key];
        }
        foreach ($service['policies'] ?? [] as $policy) {
            if (!isset($this->policies[$policy]) || !is_callable($this->policies[$policy])) {
                throw new \LogicException('Undefined service policy');
            }
            // A policy must explicitly allow access or return a denial response.
            $decision = ($this->policies[$policy])($arguments, $name);
            if ($decision === true) continue;
            if (is_array($decision) && isset($decision['status'], $decision['body'])
                && is_int($decision['status']) && $decision['status'] >= 400 && $decision['status'] <= 499) {
                return [$decision['status'], $decision['body']];
            }
            return [403, ['error' => 'Access denied']];
        }
        $resultSets = $this->executor->execute($service['procedure'], $arguments);
        $result = match ($service['result'] ?? 'first') {
            'first' => $resultSets[0] ?? [],
            'all' => $resultSets,
            default => throw new \LogicException('Unknown result mode'),
        };
        if (isset($service['transform'])) {
            $result = ($service['transform'])($result, $arguments);
        }
        return [200, $result];
    }

    private function valid(mixed $value, string $type): bool
    {
        return match ($type) {
            'string' => is_string($value),
            'integer' => is_int($value),
            'number' => is_int($value) || is_float($value),
            'boolean' => is_bool($value),
            'null' => $value === null,
            default => throw new \LogicException('Unknown input type'),
        };
    }

    public function handle(): void
    {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        try {
            $method = $_SERVER['REQUEST_METHOD'] ?? '';
            if ($method !== 'POST') {
                header('Allow: POST');
                $response = [405, ['error' => 'Method not allowed']];
            } else {
                $raw = file_get_contents('php://input', false, null, 0, 1048577);
                if ($raw === false || strlen($raw) > 1048576) {
                    $response = [413, ['error' => 'Request too large']];
                } else {
                    try {
                        $payload = json_decode($raw, false, 64, JSON_THROW_ON_ERROR);
                        $response = $payload instanceof \stdClass
                            ? $this->dispatch($method, (array) $payload)
                            : [400, ['error' => 'Expected a JSON object']];
                    } catch (\JsonException $error) {
                        $response = [400, ['error' => 'Invalid JSON']];
                    }
                }
            }
            $json = json_encode($response[1], JSON_THROW_ON_ERROR);
            http_response_code($response[0]);
            echo $json;
        } catch (\Throwable $error) {
            $message = 'Kuinu backend failure: ' . get_class($error);
            if ($this->debug) $message .= ' | ' . str_replace(["\r", "\n"], ' ', $error->getMessage());
            error_log($message);
            http_response_code(500);
            echo '{"error":"Internal server error"}';
        }
    }
}
