<?php
return [
    'serviceContract' => [
        'demo_getAuthenticatedIdentity' => [
            'parameters' => [], 'result' => ['dataType' => 'array'],
        ],
        'demo_getPizza' => [
            'semantics' => ['purpose' => 'Return demo pizza rows'],
            'parameters' => [],
            'result' => ['dataType' => 'array'],
        ],
        'demo_getPizzaDenied' => [
            'semantics' => ['purpose' => 'Exercise policy denial'],
            'parameters' => [],
            'result' => ['dataType' => 'array'],
        ],
    ],
    'serviceDefinition' => [
        'demo_getAuthenticatedIdentity' => [
            'method' => 'POST', 'database' => 'demo', 'procedure' => 'demo_getAuthenticatedIdentity',
            'arguments' => [['context' => 'identity.userId']], 'access' => 'authenticated',
        ],
        'demo_getPizza' => [
            'method' => 'POST', 'database' => 'demo', 'procedure' => 'demo_getPizza',
            'arguments' => [], 'access' => 'public', 'policies' => ['demoEnabled'], 'resultMode' => 'first',
        ],
        'demo_getPizzaDenied' => [
            'method' => 'POST', 'database' => 'demo', 'procedure' => 'demo_policyMustNotExecute',
            'arguments' => [], 'access' => 'public', 'policies' => ['demoDenied'], 'resultMode' => 'first',
        ],
    ],
    'policies' => [
        'demoEnabled' => static fn(array $args, string $service): bool => true,
        'demoDenied' => static fn(array $args, string $service): array => ['status' => 401, 'body' => ['error' => 'Access denied']],
    ],
];
