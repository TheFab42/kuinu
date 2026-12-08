<?php
declare(strict_types=1);

namespace Kuinu;

require_once __DIR__ . '/ServiceHandler.php';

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
                $inputArgs[$parameter] = $rule['dataType'];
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

    public static function serve(string $configurationPath, string $environmentPath, string $domain): void
    {
        try {
            (new self($configurationPath, $environmentPath))->handler($domain)->handle();
        } catch (\Throwable $error) {
            error_log('Kuinu backend initialization failure: ' . get_class($error));
            http_response_code(500);
            header('Content-Type: application/json; charset=utf-8');
            header('Cache-Control: no-store');
            echo '{"error":"Internal server error"}';
        }
    }
}
