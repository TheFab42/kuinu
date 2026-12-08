<?php
return [
    'application' => 'kuinu_demo',
    'authentication' => [
        'identityProvider' => ['database' => 'demo', 'procedure' => 'demo_getIdentity'],
        'session' => ['database' => 'demo', 'lifetime' => 3600, 'idleTimeout' => 900],
        'rateLimit' => ['database' => 'demo', 'sourceAttempts' => 30, 'accountAttempts' => 5, 'windowSeconds' => 60],
        'cookieName' => 'kuinu_demo_session',
        'dummyPasswordHash' => '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.',
    ],
    'domains' => [
        'demo' => ['path' => '../domains/demo/services.php'],
    ],
    'databases' => [
        'demo' => [
            'engine' => 'mariadb',
            'minimumVersion' => '10.11',
            'charset' => 'utf8mb4',
            'migrations' => [
                'path' => '../../database/migrations',
                'historyTable' => 'schema_migrations',
                'attemptsTable' => 'schema_migration_attempts',
            ],
        ],
    ],
];
