<?php
/**
 * @kuinuComponent
 * @name Backend
 * @file backend/kuinuCore/Backend.php
 *
 * @purpose
 * Server-side composition root for configured Kuinu services and HTTP request handling.
 *
 * @responsibilities
 * - Load backend and environment configuration
 * - Resolve logical databases and runtime accounts
 * - Validate service contracts, definitions and policies
 * - Construct service handlers and procedure executors
 * - Coordinate authenticated HTTP handling and session endpoints
 *
 * @interfaces
 * - Backend and environment PHP configuration: domain and connection declarations
 * - DatabaseConnector and ProcedureExecutor: database access
 * - ServiceHandler: dispatch
 * - AuthenticationManager, SessionManager and RateLimiter: authentication infrastructure
 * - Frontend API: HTTP boundary
 *
 * @architecturalContext
 * Owns server-side configuration and HTTP composition, not application UI. Trusted identity and procedure mappings originate on the server. Migration administration is separate.
 *
 * @internalStructure
 * - Configuration loader
 * - Logical database factory
 * - Domain service validation and handler construction
 * - Authenticated HTTP handling
 * - Static serve entry point
 */

declare(strict_types=1);

namespace Kuinu;

require_once __DIR__ . '/ServiceHandler.php';
require_once __DIR__ . '/AuthenticationManager.php';
require_once __DIR__ . '/RateLimiter.php';

final class Backend
{
    private array $configuration;
    private array $environment;

    public function __construct(string $configurationPath, string $environmentPath)
    {
        $this->configuration = self::load($configurationPath);
        $this->environment = self::load($environmentPath);
        $this->configuration['basePath'] = dirname($configurationPath);
        if (!is_array($this->configuration['domains'] ?? null)
            || !is_array($this->configuration['databases'] ?? null)
            || !is_array($this->environment['databases'] ?? null)) {
            throw new \InvalidArgumentException('Invalid backend configuration');
        }
    }

    private static function load(string $path): array
    {
        if (!is_file($path)) throw new \InvalidArgumentException('Missing backend configuration file');
        $configuration = require $path;
        if (!is_array($configuration)) throw new \InvalidArgumentException('Expected configuration array');
        return $configuration;
    }

    private function database(string $name): DatabaseConnector
    {
        $declaration = $this->configuration['databases'][$name] ?? null;
        $environment = $this->environment['databases'][$name] ?? null;
        if (!is_array($declaration) || !is_array($environment)
            || ($declaration['engine'] ?? null) !== 'mariadb') {
            throw new \InvalidArgumentException('Unknown or unsupported logical database: ' . $name);
        }
        $connection = $environment['connection'] ?? null;
        $account = $environment['accounts']['runtime'] ?? null;
        if (!is_array($connection) || !is_array($account)
            || array_diff(array_keys($connection), ['host', 'port', 'socket'])
            || !is_string($environment['databaseName'] ?? null) || $environment['databaseName'] === ''
            || !is_string($account['username'] ?? null) || $account['username'] === ''
            || !is_string($account['password'] ?? null)) {
            throw new \InvalidArgumentException('Invalid runtime database configuration: ' . $name);
        }
        return new DatabaseConnector(array_merge($connection, [
            'database' => $environment['databaseName'],
            'charset' => $declaration['charset'] ?? 'utf8mb4',
            'username' => $account['username'],
            'password' => $account['password'],
        ]));
    }

    public function handler(string $domain): ServiceHandler
    {
        $path = $this->configuration['domains'][$domain]['path'] ?? null;
        if (!is_string($path) || $path === '') throw new \InvalidArgumentException('Unknown backend domain');
        $definition = self::load($this->configuration['basePath'] . '/' . $path);
        $contracts = $definition['serviceContract'] ?? null;
        $implementations = $definition['serviceDefinition'] ?? null;
        $policies = $definition['policies'] ?? [];
        if (!is_array($contracts) || !is_array($implementations) || !is_array($policies)
            || array_diff_key($contracts, $implementations) || array_diff_key($implementations, $contracts)) {
            throw new \InvalidArgumentException('Service contracts and definitions must match');
        }
        $services = [];
        $executors = [];
        foreach ($contracts as $name => $contract) {
            $implementation = $implementations[$name];
            $parameters = $contract['parameters'] ?? null;
            $result = $contract['result']['dataType'] ?? null;
            $types = ['string', 'integer', 'number', 'boolean', 'null'];
            if (!is_string($name) || !is_array($parameters)
                || !in_array($result, [...$types, 'array', 'object'], true)
                || ($implementation['method'] ?? null) !== 'POST'
                || !in_array($implementation['access'] ?? null, ['public', 'authenticated'], true)
                || !is_string($implementation['database'] ?? null)
                || !is_string($implementation['procedure'] ?? null)
                || !preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/D', $implementation['procedure'])
                || !is_array($implementation['arguments'] ?? null)
                || !array_is_list($implementation['arguments'])
                || !in_array($implementation['resultMode'] ?? 'first', ['first', 'all'], true)
                || (isset($implementation['transform']) && !is_callable($implementation['transform']))) {
                throw new \InvalidArgumentException('Invalid service definition: ' . $name);
            }
            $inputArgs = [];
            foreach ($parameters as $parameter => $rule) {
                if (!is_string($parameter) || $parameter === 'api' || !is_array($rule)
                    || !in_array($rule['dataType'] ?? null, $types, true)) {
                    throw new \InvalidArgumentException('Invalid service parameter');
                }
                if (isset($rule['optional']) && !is_bool($rule['optional'])) {
                    throw new \InvalidArgumentException('Invalid optional parameter declaration');
                }
                if (($rule['optional'] ?? false) && !array_key_exists('defaultValue', $rule)) {
                    throw new \InvalidArgumentException('Optional backend parameter requires defaultValue');
                }
                $inputArgs[$parameter] = $rule;
            }
            foreach ($implementation['arguments'] as $argument) {
                if ($argument === ['context' => 'identity.userId']
                    && $implementation['access'] === 'authenticated') continue;
                if (!is_array($argument) || array_keys($argument) !== ['parameter']
                    || !is_string($argument['parameter']) || !array_key_exists($argument['parameter'], $inputArgs)) {
                    throw new \InvalidArgumentException('Invalid procedure argument mapping');
                }
            }
            $servicePolicies = $implementation['policies'] ?? [];
            if (!is_array($servicePolicies) || !array_is_list($servicePolicies)) throw new \InvalidArgumentException('Invalid policies');
            foreach ($servicePolicies as $policy) {
                if (!is_string($policy) || !is_callable($policies[$policy] ?? null)) throw new \InvalidArgumentException('Undefined policy');
            }
            $database = $implementation['database'];
            $executors[$database] ??= new ProcedureExecutor($this->database($database));
            $services[$name] = array_merge($implementation, [
                'inputArgs' => $inputArgs,
                'result' => $implementation['resultMode'] ?? 'first',
                'resultType' => $result,
            ]);
        }
        return new ServiceHandler(null, $services, $policies,
            debug: getenv('KUINU_BACKEND_DEBUG') === '1', executors: $executors);
    }

    private function handleAuthenticatedHttp(ServiceHandler $handler): void
    {
        $auth = $this->configuration['authentication'];
        $http = $this->environment['authentication'] ?? [];
        $origin = $http['origin'] ?? '';
        $secure = $http['secure'] ?? true;
        $cookie = $auth['cookieName'];
        if (!is_string($origin) || !preg_match('~^https?://[^/]+$~D', $origin)
            || !is_bool($secure) || !is_string($cookie)
            || !preg_match('/^[A-Za-z0-9_-]+$/D', $cookie)
            || ($secure && !str_starts_with($origin, 'https://'))
            || (!$secure && (($this->environment['environment'] ?? '') !== 'development'
                || !preg_match('~^http://(?:localhost|127\\.0\\.0\\.1)(?::[0-9]+)?$~D', $origin)))) {
            throw new \InvalidArgumentException('Invalid authentication HTTP configuration');
        }
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        $respond = static function(int $status, mixed $body): void {
            http_response_code($status);
            echo json_encode($body, JSON_THROW_ON_ERROR);
        };
        if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
            header('Allow: POST');
            $respond(405, ['error' => 'Method not allowed']); return;
        }
        // Exact trusted Origin and a non-simple request header protect all POSTs,
        // including login and logout. No cross-origin CORS permission is granted.
        if (($_SERVER['HTTP_ORIGIN'] ?? '') !== $origin
            || ($_SERVER['HTTP_X_KUINU_REQUEST'] ?? '') !== '1') {
            $respond(403, ['error' => 'Request origin rejected']); return;
        }
        if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
            $respond(415, ['error' => 'Expected application/json']); return;
        }
        $raw = file_get_contents('php://input', false, null, 0, 1048577);
        if ($raw === false || strlen($raw) > 1048576) {
            $respond(413, ['error' => 'Request too large']); return;
        }
        try { $payload = json_decode($raw, false, 64, JSON_THROW_ON_ERROR); }
        catch (\JsonException) { $respond(400, ['error' => 'Invalid JSON']); return; }
        if (!$payload instanceof \stdClass) {
            $respond(400, ['error' => 'Expected JSON object']); return;
        }
        $payload = (array) $payload;
        $session = $auth['session'];
        $sessions = new SessionManager($this->database($session['database']), $session['lifetime'], $session['idleTimeout']);
        $token = $_COOKIE[$cookie] ?? '';
        if (!is_string($token)) $token = '';
        $options = ['path' => '/', 'secure' => $secure, 'httponly' => true, 'samesite' => 'Strict'];
        $api = $payload['api'] ?? null;
        if ($api === 'kuinu_login') {
            if (array_diff_key($payload, array_flip(['api','identifier','password']))
                || !is_string($payload['identifier'] ?? null) || !is_string($payload['password'] ?? null)) {
                $respond(400, ['error' => 'Invalid credentials request']); return;
            }
            $limits = $auth['rateLimit'];
            $db = $this->database($limits['database']);
            $source = new RateLimiter($db, $limits['sourceAttempts'], $limits['windowSeconds']);
            $account = new RateLimiter($db, $limits['accountAttempts'], $limits['windowSeconds']);
            $ip = $_SERVER['REMOTE_ADDR'] ?? '';
            if (!filter_var($ip, FILTER_VALIDATE_IP)) throw new \RuntimeException('Missing trusted source address');
            if (!$source->consume('login-source', $ip)) {
                $respond(429, ['error' => 'Too many attempts']); return;
            }
            $provider = $auth['identityProvider'];
            $executor = new ProcedureExecutor($this->database($provider['database']));
            $manager = new AuthenticationManager($sessions,
                static function(string $identifier) use ($executor, $provider): ?array {
                    $rows = $executor->execute($provider['procedure'], [$identifier])[0] ?? [];
                    if (count($rows) > 1) throw new \UnexpectedValueException('Ambiguous identity');
                    return $rows[0] ?? null;
                },
                static fn(string $identifier): bool => $account->consume('login-account', strtolower(trim($identifier))),
                $auth['dummyPasswordHash']
            );
            $newToken = $manager->authenticate($payload['identifier'], $payload['password']);
            if ($newToken === null) { $respond(401, ['error' => 'Invalid credentials']); return; }
            $sessions->revoke($token);
            if (!setcookie($cookie, $newToken, $options)) {
                $sessions->revoke($newToken);
                throw new \RuntimeException('Cookie delivery failed');
            }
            $respond(200, ['authenticated' => true]); return;
        }
        if ($api === 'kuinu_logout') {
            if (count($payload) !== 1) { $respond(400, ['error' => 'Unexpected argument']); return; }
            $sessions->revoke($token);
            setcookie($cookie, '', array_merge($options, ['expires' => 1]));
            $respond(200, ['authenticated' => false]); return;
        }
        $identity = $sessions->validate($token);
        [$status, $body] = $handler->dispatch('POST', $payload, $identity);
        $respond($status, $body);
    }

    public static function serve(string $configurationPath, string $environmentPath, string $domain): void
    {
        try {
            $backend = new self($configurationPath, $environmentPath);
            $handler = $backend->handler($domain);
            if (isset($backend->configuration['authentication'])) $backend->handleAuthenticatedHttp($handler);
            else $handler->handle();
        } catch (\Throwable $error) {
            error_log('Kuinu backend initialization failure: ' . get_class($error));
            http_response_code(500);
            header('Content-Type: application/json; charset=utf-8');
            header('Cache-Control: no-store');
            echo '{"error":"Internal server error"}';
        }
    }
}
