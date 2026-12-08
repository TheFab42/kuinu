<?php
declare(strict_types=1);

namespace Kuinu;

require_once __DIR__ . '/SessionManager.php';

final class AuthenticationManager
{
    private readonly \Closure $identityProvider;
    private readonly \Closure $allowAttempt;

    public function __construct(
        private readonly SessionManager $sessions,
        callable $identityProvider,
        callable $allowAttempt,
        private readonly string $dummyPasswordHash
    ) {
        $this->identityProvider = \Closure::fromCallable($identityProvider);
        $this->allowAttempt = \Closure::fromCallable($allowAttempt);
        if (password_get_info($dummyPasswordHash)['algo'] === null) {
            throw new \InvalidArgumentException('Invalid dummy password hash');
        }
    }

    // The trusted caller supplies an attempt limiter that atomically consumes
    // an attempt, including unsuccessful attempts, before identity lookup.
    public function authenticate(string $identifier, #[\SensitiveParameter] string $password): ?string
    {
        if ($identifier === '' || strlen($identifier) > 1024
            || $password === '' || strlen($password) > 1024
            || str_contains($password, "\0")) {
            return null;
        }

        if (($this->allowAttempt)($identifier) !== true) return null;

        $identity = ($this->identityProvider)($identifier);
        if ($identity !== null && (
            !is_array($identity)
            || !isset($identity['userId'], $identity['passwordHash'])
            || !is_string($identity['userId'])
            || $identity['userId'] === ''
            || !is_string($identity['passwordHash'])
            || password_get_info($identity['passwordHash'])['algo'] === null
        )) {
            throw new \UnexpectedValueException('Invalid identity provider result');
        }

        $passwordHash = $identity['passwordHash'] ?? $this->dummyPasswordHash;
        // bcrypt truncates passwords at 72 bytes; do not accept truncated input.
        $tooLongForBcrypt = password_get_info($passwordHash)['algoName'] === 'bcrypt'
            && strlen($password) > 72;
        $verified = password_verify($password, $passwordHash);

        if ($identity === null || !$verified || $tooLongForBcrypt) return null;

        return $this->sessions->create($identity['userId']);
    }
}
