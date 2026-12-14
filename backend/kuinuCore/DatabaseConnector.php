<?php
/**
 * @kuinuComponent
 * @name DatabaseConnector
 * @file backend/kuinuCore/DatabaseConnector.php
 *
 * @purpose
 * Lazy PDO connection provider for MySQL or MariaDB databases.
 *
 * @responsibilities
 * - Validate database, charset and connection parameters
 * - Build TCP or Unix socket DSN
 * - Accept configured MySQL DSN
 * - Create and reuse a PDO connection with native prepared statements and exception handling
 *
 * @interfaces
 * - Backend and MigrationManager: connection configuration
 * - ProcedureExecutor, SessionManager and RateLimiter: connection consumers
 * - PHP PDO and MySQL driver: database connection
 *
 * @architecturalContext
 * Handles connectivity rather than service authorization, SQL business logic or migration policy. Runtime and migration account selection belongs to callers.
 *
 * @internalStructure
 * - Immutable configuration
 * - DSN builder
 * - Cached PDO connection
 * - Connection options
 */

declare(strict_types=1);

namespace Kuinu;

final class DatabaseConnector
{
    private ?\PDO $connection = null;

    public function __construct(private readonly array $config) {}

    private function buildDsn(): string
    {
        $database = $this->config['database'] ?? null;
        $charset = $this->config['charset'] ?? 'utf8mb4';
        if (!is_string($database) || $database === '' || preg_match('/[;\x00-\x1f]/', $database)
            || !is_string($charset) || !preg_match('/^[A-Za-z0-9_]+$/D', $charset)) {
            throw new \InvalidArgumentException('Invalid database or charset configuration');
        }
        $socket = $this->config['socket'] ?? null;
        if ($socket !== null) {
            if (!is_string($socket) || $socket === '' || preg_match('/[;\x00-\x1f]/', $socket)
                || isset($this->config['host']) || isset($this->config['port'])) {
                throw new \InvalidArgumentException('Invalid or conflicting socket configuration');
            }
            return "mysql:unix_socket=$socket;dbname=$database;charset=$charset";
        }
        $host = $this->config['host'] ?? 'localhost';
        $port = $this->config['port'] ?? 3306;
        if (!is_string($host) || $host === '' || preg_match('/[;\x00-\x1f]/', $host)
            || !is_int($port) || $port < 1 || $port > 65535) {
            throw new \InvalidArgumentException('Invalid host or port configuration');
        }
        return "mysql:host=$host;port=$port;dbname=$database;charset=$charset";
    }

    public function connection(): \PDO
    {
        if ($this->connection !== null) return $this->connection;
        $dsn = $this->config['dsn'] ?? $this->buildDsn();
        if (!is_string($dsn) || !str_starts_with($dsn, 'mysql:')) {
            throw new \InvalidArgumentException('A MySQL/MariaDB PDO DSN is required');
        }
        $this->connection = new \PDO(
            $dsn,
            $this->config['username'],
            $this->config['password'],
            [
                \PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION,
                \PDO::ATTR_EMULATE_PREPARES => false,
                \PDO::ATTR_DEFAULT_FETCH_MODE => \PDO::FETCH_ASSOC,
                \PDO::ATTR_STRINGIFY_FETCHES => false,
                \PDO::MYSQL_ATTR_MULTI_STATEMENTS => false,
            ]
        );
        return $this->connection;
    }
}
