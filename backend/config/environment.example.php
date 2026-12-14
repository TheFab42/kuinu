<?php
// Copy to environment.local.php outside the document root. Never commit credentials.
return [
    'environment' => 'development',
    'authentication' => ['origin' => 'http://localhost:8080', 'secure' => false],
    'databases' => [
        'demo' => [
            'databaseName' => 'kuinu_demo',
            'connection' => ['host' => '127.0.0.1'],
            'accounts' => [
                'runtime' => ['username' => 'kuinu_demo_app', 'password' => getenv('KUINU_DB_PASSWORD')],
                'migration' => ['username' => 'kuinu_demo_admin'],
            ],
            'migration' => ['enabled' => false, 'client' => 'mariadb'],
        ],
    ],
];
