<?php
return [
    'application' => 'kuinu_demo',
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
