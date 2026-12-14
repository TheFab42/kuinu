<?php
/**
 * @kuinuComponent
 * @name RateLimiter
 * @file backend/kuinuCore/RateLimiter.php
 *
 * @purpose
 * Database-backed fixed-window attempt limiter for trusted backend callers.
 *
 * @responsibilities
 * - Validate limit configuration and scoped keys
 * - Hash scope and key
 * - Atomically initialize or reset expired counters
 * - Consume an attempt only below the configured limit
 * - Purge expired counters
 *
 * @interfaces
 * - Backend and authentication attempt policy: consume calls
 * - DatabaseConnector: PDO transaction
 * - kuinu_rate_limits table: counter persistence
 *
 * @architecturalContext
 * Technical admission control, not identity verification or business authorization. Caller determines scope and key. Database errors propagate.
 *
 * @internalStructure
 * - Configuration validation
 * - Scoped hash generation
 * - Transactional upsert and conditional updates
 * - Commit or rollback
 * - Expiry cleanup
 */

declare(strict_types=1);

namespace Kuinu;

require_once __DIR__ . '/DatabaseConnector.php';

final class RateLimiter
{
    public function __construct(
        private readonly DatabaseConnector $database,
        private readonly int $maxAttempts,
        private readonly int $windowSeconds
    ) {
        if ($maxAttempts < 1 || $maxAttempts > 1000000
            || $windowSeconds < 1 || $windowSeconds > 86400) {
            throw new \InvalidArgumentException('Invalid rate limit configuration');
        }
    }

    public function consume(string $scope, #[\SensitiveParameter] string $key): bool
    {
        if (!preg_match('/^[a-zA-Z0-9_-]{1,64}$/D', $scope)
            || $key === '' || strlen($key) > 4096) {
            throw new \InvalidArgumentException('Invalid rate limit key');
        }

        $keyHash = hash('sha256', $scope . "\0" . $key);
        $connection = $this->database->connection();
        $connection->beginTransaction();
        try {
            $statement = $connection->prepare(
                'INSERT INTO kuinu_rate_limits (keyHash, attempts, expiresAt)
                 VALUES (UNHEX(?), 0, UTC_TIMESTAMP(6))
                 ON DUPLICATE KEY UPDATE keyHash = keyHash'
            );
            $statement->execute([$keyHash]);

            // The insert/upsert holds the row lock until commit.
            $statement = $connection->prepare(
                'UPDATE kuinu_rate_limits
                 SET attempts = 0, expiresAt = TIMESTAMPADD(SECOND, ?, UTC_TIMESTAMP(6))
                 WHERE keyHash = UNHEX(?) AND expiresAt <= UTC_TIMESTAMP(6)'
            );
            $statement->execute([$this->windowSeconds, $keyHash]);

            $statement = $connection->prepare(
                'UPDATE kuinu_rate_limits SET attempts = attempts + 1
                 WHERE keyHash = UNHEX(?) AND attempts < ?'
            );
            $statement->execute([$keyHash, $this->maxAttempts]);
            $allowed = $statement->rowCount() === 1;
            $connection->commit();
            return $allowed;
        } catch (\Throwable $error) {
            if ($connection->inTransaction()) $connection->rollBack();
            throw $error;
        }
    }

    public function purgeExpired(): int
    {
        return $this->database->connection()->exec(
            'DELETE FROM kuinu_rate_limits WHERE expiresAt <= UTC_TIMESTAMP(6)'
        );
    }
}
