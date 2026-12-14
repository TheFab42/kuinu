<?php
/**
 * @kuinuComponent
 * @name ServiceHandler
 * @file backend/kuinuCore/ServiceHandler.php
 *
 * @purpose
 * Dispatches declared backend services and returns HTTP status and response bodies.
 *
 * @responsibilities
 * - Resolve service and validate HTTP method
 * - Validate required and optional arguments and defaults
 * - Enforce authenticated access and declared policies
 * - Map trusted identity and input arguments to procedure calls
 * - Transform and validate successful results
 * - Handle HTTP request and response serialization
 *
 * @interfaces
 * - Backend: validated service definitions, policies and trusted identity
 * - ProcedureExecutor: database execution
 * - Frontend API: HTTP request and result contract
 * - Developer policies and transforms: service-specific behavior
 *
 * @architecturalContext
 * Dispatch is independent of global HTTP state except developer policies and database execution. Payload cannot supply trusted identity. HTTP failure remains distinct from successful result validation.
 *
 * @internalStructure
 * - Service and executor configuration
 * - Dispatch validation pipeline
 * - Policy evaluation
 * - Procedure argument mapping and result transformation
 * - Type validator
 * - HTTP adapter
 */

declare(strict_types=1);

namespace Kuinu;

require_once __DIR__ . '/ProcedureExecutor.php';

final class ServiceHandler
{
    public function __construct(
        private readonly ?ProcedureExecutor $executor,
        private readonly array $services,
        private readonly array $policies = [],
        private readonly bool $debug = false,
        private readonly array $executors = []
    ) {}

    // Pure request dispatch apart from developer policies and database execution.
    // Returns HTTP status and response body; no global request state is required.
    public function dispatch(string $method, array $payload, ?array $identity = null): array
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
        foreach ($definition as $key => $rule) {
            $rule = is_string($rule) ? ['dataType' => $rule] : $rule;
            $type = $rule['dataType'];
            if (!array_key_exists($key, $payload)) {
                if (!($rule['optional'] ?? false)) {
                    return [400, ['error' => 'Missing argument: ' . $key]];
                }
                $value = $rule['defaultValue'];
                if (!$this->valid($value, $type)) throw new \LogicException('Invalid parameter default: ' . $key);
            } else {
                $value = $payload[$key];
                if (!$this->valid($value, $type)) return [400, ['error' => 'Invalid argument: ' . $key]];
            }
            $arguments[$key] = $value;
        }
        // Identity is supplied exclusively by trusted backend code, never by the payload.
        if (($service['access'] ?? null) === 'authenticated' &&
            (!is_string($identity['userId'] ?? null) || $identity['userId'] === '')) {
            return [401, ['error' => 'Authentication required']];
        }
        foreach ($service['policies'] ?? [] as $policy) {
            if (!isset($this->policies[$policy]) || !is_callable($this->policies[$policy])) {
                throw new \LogicException('Undefined service policy');
            }
            // A policy must explicitly allow access or return a denial response.
            $decision = ($this->policies[$policy])($arguments, $name, $identity);
            if ($decision === true) continue;
            if (is_array($decision) && isset($decision['status'], $decision['body'])
                && is_int($decision['status']) && $decision['status'] >= 400 && $decision['status'] <= 499) {
                $body = $decision['body'];
                if (!is_array($body) || !is_string($body['error'] ?? null) || trim($body['error']) === '') {
                    throw new \LogicException('Policy denial requires an error message');
                }
                return [$decision['status'], $body];
            }
            return [403, ['error' => 'Access denied']];
        }
        $procedureArguments = $arguments;
        if (isset($service['arguments'])) {
            $procedureArguments = [];
            foreach ($service['arguments'] as $mapping) {
                if (array_keys($mapping) === ['parameter']) {
                    $procedureArguments[] = $arguments[$mapping['parameter']];
                } elseif ($mapping === ['context' => 'identity.userId']
                    && ($service['access'] ?? null) === 'authenticated') {
                    $procedureArguments[] = $identity['userId'];
                } else {
                    throw new \LogicException('Invalid trusted argument mapping');
                }
            }
        }
        $executor = isset($service['database']) ? ($this->executors[$service['database']] ?? null) : $this->executor;
        if (!$executor instanceof ProcedureExecutor) throw new \LogicException('Missing procedure executor');
        $resultSets = $executor->execute($service['procedure'], $procedureArguments);
        $result = match ($service['result'] ?? 'first') {
            'first' => $resultSets[0] ?? [],
            'all' => $resultSets,
            default => throw new \LogicException('Unknown result mode'),
        };
        if (isset($service['transform'])) {
            $result = ($service['transform'])($result, $arguments);
        }
        if (isset($service['resultType']) && !$this->valid($result, $service['resultType'])) {
            throw new \LogicException('Service result does not match contract');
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
            'array' => is_array($value) && array_is_list($value),
            'object' => $value instanceof \stdClass,
            default => throw new \LogicException('Unknown input type'),
        };
    }

    public function handle(?array $identity = null): void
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
                            ? $this->dispatch($method, (array) $payload, $identity)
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
            error_log($message);
            http_response_code(500);
            echo '{"error":"Internal server error"}';
        }
    }
}
