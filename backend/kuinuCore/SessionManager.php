<?php
/**
 * @kuinuComponent
 * @name SessionManager
 * @file backend/kuinuCore/SessionManager.php
 *
 * @purpose
 * Creates, validates and revokes persistent server-side sessions using opaque random tokens.
 *
 * @responsibilities
 * - Validate absolute and idle timeout configuration
 * - Generate random session tokens and store hashes
 * - Validate sessions under a database row lock
 * - Enforce expiration and update activity
 * - Revoke sessions and purge expired records
 *
 * @interfaces
 * - AuthenticationManager: session creation
 * - Backend: session validation and revocation
 * - DatabaseConnector: PDO connection
 * - kuinu_sessions table: persistent session records
 *
 * @architecturalContext
 * Does not verify passwords or manage HTTP cookie attributes. Raw tokens are returned to trusted callers while hashes are persisted. Session identity is server-derived.
 *
 * @internalStructure
 * - Timeout configuration
 * - Token format and hashing
 * - Session insertion
 * - Transactional validation and activity update
 * - Revocation and expiry cleanup
 */

declare(strict_types=1);

namespace Kuinu;

require_once __DIR__ . '/DatabaseConnector.php';

final class SessionManager
{
    public function __construct(
        private readonly DatabaseConnector $database,
        private readonly int $lifetime,
        private readonly int $idleTimeout
    ) {
        if ($lifetime <= 0 || $idleTimeout <= 0 || $idleTimeout > $lifetime) {
            throw new \InvalidArgumentException('Invalid session timeouts');
        }
    }

    private function tokenHash(string $token): ?string
    {
        if (!preg_match('/^[a-f0-9]{64}$/D', $token)) return null;
        return hash('sha256', $token);
    }

    public function create(string $userId): string
    {
        if ($userId === '' || !preg_match('/^.{1,255}$/usD', $userId)) {
            throw new \InvalidArgumentException('Invalid session identity');
        }
        $token = bin2hex(random_bytes(32));
        $statement = $this->database->connection()->prepare(
            'INSERT INTO kuinu_sessions (tokenHash, userId, createdAt, lastActivityAt, expiresAt)
             VALUES (UNHEX(?), ?, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6),
                     TIMESTAMPADD(SECOND, ?, UTC_TIMESTAMP(6)))'
        );
        $statement->execute([$this->tokenHash($token), $userId, $this->lifetime]);
        return $token;
    }

    public function validate(string $token): ?array
    {
        $tokenHash = $this->tokenHash($token);
        if ($tokenHash === null) return null;
        $connection = $this->database->connection();
        $connection->beginTransaction();
        try {
            $statement = $connection->prepare(
                'SELECT userId FROM kuinu_sessions WHERE tokenHash = UNHEX(?) FOR UPDATE'
            );
            $statement->execute([$tokenHash]);
            $session = $statement->fetch(\PDO::FETCH_ASSOC);
            $statement->closeCursor();
            if ($session === false) {
                $connection->commit();
                return null;
            }

            // Evaluate the clock after acquiring the row lock.
            $statement = $connection->prepare(
                'SELECT 1 FROM kuinu_sessions WHERE tokenHash = UNHEX(?)
                 AND expiresAt > UTC_TIMESTAMP(6)
                 AND TIMESTAMPADD(SECOND, ?, lastActivityAt) > UTC_TIMESTAMP(6)'
            );
            $statement->execute([$tokenHash, $this->idleTimeout]);
            $valid = $statement->fetchColumn() !== false;
            $statement->closeCursor();
            if (!$valid) {
                $statement = $connection->prepare('DELETE FROM kuinu_sessions WHERE tokenHash = UNHEX(?)');
                $statement->execute([$tokenHash]);
                $connection->commit();
                return null;
            }

            $statement = $connection->prepare(
                'UPDATE kuinu_sessions SET lastActivityAt = GREATEST(lastActivityAt, UTC_TIMESTAMP(6))
                 WHERE tokenHash = UNHEX(?)'
            );
            $statement->execute([$tokenHash]);
            $connection->commit();
            return ['userId' => $session['userId']];
        } catch (\Throwable $error) {
            if ($connection->inTransaction()) $connection->rollBack();
            throw $error;
        }
    }

    public function revoke(string $token): void
    {
        $tokenHash = $this->tokenHash($token);
        if ($tokenHash === null) return;
        $statement = $this->database->connection()->prepare(
            'DELETE FROM kuinu_sessions WHERE tokenHash = UNHEX(?)'
        );
        $statement->execute([$tokenHash]);
    }

    public function purgeExpired(): int
    {
        $statement = $this->database->connection()->prepare(
            'DELETE FROM kuinu_sessions WHERE expiresAt <= UTC_TIMESTAMP(6)
             OR lastActivityAt <= TIMESTAMPADD(SECOND, -?, UTC_TIMESTAMP(6))'
        );
        $statement->execute([$this->idleTimeout]);
        return $statement->rowCount();
    }
}
