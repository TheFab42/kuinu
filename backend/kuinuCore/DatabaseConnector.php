<?php
declare(strict_types=1);

namespace Kuinu;

final class DatabaseConnector
{
    private ?\PDO $connection = null;

    public function __construct(private readonly array $config) {}

    public function connection(): \PDO
    {
        if ($this->connection !== null) return $this->connection;
        $dsn = $this->config['dsn'] ?? null;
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
