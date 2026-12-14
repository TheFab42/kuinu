<?php
/**
 * @kuinuComponent
 * @name MigrationManager
 * @file backend/kuinuCore/MigrationManager.php
 *
 * @purpose
 * CLI-only manager for controlled database schema migration and migration history.
 *
 * @responsibilities
 * - Validate local development migration configuration
 * - Prompt for migration credentials
 * - Inspect migration files and journal state
 * - Support doctor, status, plan, verify, baseline and apply commands
 * - Coordinate database locking, checksums and attempt tracking
 * - Execute SQL files through the native MariaDB client
 *
 * @interfaces
 * - database/migrate.php: CLI entry point
 * - Backend and environment configuration: logical database and migration account
 * - DatabaseConnector and PDO: journal and locking
 * - MariaDB client: SQL execution
 * - Migration files: ordered schema changes
 *
 * @architecturalContext
 * Separate from HTTP runtime and runtime database accounts. Requires explicit development enablement and supported local connection. SQL execution and journal updates are not a universal atomic DDL transaction.
 *
 * @internalStructure
 * - Configuration and command validation
 * - Password prompt
 * - Migration discovery and journal checks
 * - Locking and command execution
 * - Temporary client configuration and SQL file runner
 */

declare(strict_types=1);
namespace Kuinu;

use PDO;
use RuntimeException;
use Throwable;

require_once __DIR__ . '/DatabaseConnector.php';

final class MigrationManager
{

private static function fail(string $message): never {
    throw new RuntimeException($message);
}

private static function promptPassword(): string {
    if (!stream_isatty(STDIN)) self::fail('Interactive terminal required.');
    $settings = trim((string) shell_exec('stty -g'));
    if ($settings === '') self::fail('Cannot read terminal settings.');
    fwrite(STDERR, 'Database admin password: ');
    exec('stty -echo', $output, $status);
    if ($status !== 0) self::fail('Cannot disable terminal echo.');
    try {
        $password = fgets(STDIN);
        if ($password === false) self::fail('Cannot read password.');
        return rtrim($password, "\r\n");
    } finally {
        exec('stty ' . escapeshellarg($settings));
        fwrite(STDERR, PHP_EOL);
    }
}

private static function runSqlFile(string $client, array $config, string $password, string $file, string $database): void {
    $options = tempnam(sys_get_temp_dir(), 'kuinu-db-');
    if ($options === false) self::fail('Cannot create client configuration.');
    try {
        if (!chmod($options, 0600)) self::fail('Cannot secure client configuration.');
        $quote = static fn(string $value): string => '"' . strtr($value, [
            "\\" => "\\\\", '"' => '\\"', "\n" => "\\n", "\r" => "\\r", "\t" => "\\t"
        ]) . '"';
        $content = "[client]\nuser=" . $quote($config['username']) . "\npassword=" . $quote($password) . "\n";
        $socket = $config['socket'] ?? null;
        $content .= $socket !== null
            ? "socket=" . $quote($socket) . "\n"
            : "host=" . $quote($config['host']) . "\nport=" . ($config['port'] ?? 3306) . "\n";
        if (file_put_contents($options, $content) !== strlen($content)) self::fail('Cannot write client configuration.');
        $process = proc_open([$client, '--defaults-file=' . $options, ($socket !== null ? '--protocol=SOCKET' : '--protocol=TCP'),
            '--batch', '--default-character-set=utf8mb4', '--database=' . $database],
            [0 => ['file', $file, 'r'], 1 => STDOUT, 2 => STDERR], $pipes);
        if (!is_resource($process)) self::fail('Cannot launch MariaDB client.');
        $status = proc_close($process);
        if ($status !== 0) self::fail("MariaDB client exited with status $status.");
    } finally {
        unlink($options);
    }
}

public static function run(string $configurationPath, string $environmentPath, string $logicalDatabase, string $action): int
{
if (PHP_SAPI !== 'cli') throw new RuntimeException('CLI only');
$connection = null;
$locked = false;
$exitCode = 0;
try {
    if (!in_array($action, ['doctor', 'status', 'plan', 'verify', 'baseline', 'apply'], true)) {
        self::fail('Unknown migration command');
    }
    $declaration = require $configurationPath;
    $environment = require $environmentPath;
    $definition = $declaration['databases'][$logicalDatabase] ?? [];
    $target = $environment['databases'][$logicalDatabase] ?? [];
    $migration = $definition['migrations'] ?? [];
    $database = $target['databaseName'] ?? '';
    $account = $target['accounts']['migration'] ?? [];
    $network = $target['connection'] ?? [];
    if (($definition['engine'] ?? null) !== 'mariadb'
        || ($environment['environment'] ?? null) !== 'development'
        || ($target['migration']['enabled'] ?? false) !== true
        || !preg_match('/^[A-Za-z0-9_]+$/D', $database)
        || !is_string($account['username'] ?? null) || $account['username'] === ''
        || !is_array($network) || array_diff(array_keys($network), ['socket','host','port'])
        || (!isset($network['socket']) && ($network['host'] ?? null) !== '127.0.0.1')
        || (isset($network['socket']) && (isset($network['host']) || isset($network['port'])))) {
        self::fail('Migration requires an explicitly enabled local development target and migration account');
    }
    if (($migration['historyTable'] ?? null) !== 'schema_migrations'
        || ($migration['attemptsTable'] ?? null) !== 'schema_migration_attempts'
        || ($definition['charset'] ?? 'utf8mb4') !== 'utf8mb4') self::fail('Unsupported migration table names or charset');
    $directory = realpath(dirname($configurationPath) . '/' . ($migration['path'] ?? ''));
    if ($directory === false || !is_dir($directory)) self::fail('Missing migration directory');
    $baselineName = $migration['baseline'] ?? null;
    if ($baselineName !== null && $baselineName !== '0000_baseline.sql') self::fail('Unsupported baseline filename');
    echo "Migration target: $logicalDatabase -> $database\n";
    $password = self::promptPassword();
    $config = array_merge($network, ['database' => $database, 'charset' => 'utf8mb4',
        'username' => $account['username'], 'password' => $password]);
    $connection = (new DatabaseConnector($config))->connection();
    $version = (string) $connection->query('SELECT VERSION()')->fetchColumn();
    if (!str_contains(strtolower($version), 'mariadb') || version_compare($version, $definition['minimumVersion'] ?? '10.11', '<')) self::fail('Unsupported database version: ' . $version);
    echo "MariaDB: $version\n";
    if ($action === 'doctor') {
        echo "Migration account connected. Grants:\n";
        foreach ($connection->query('SHOW GRANTS')->fetchAll(PDO::FETCH_COLUMN) as $grant) {
            echo preg_replace("/ IDENTIFIED.*$/i", " [authentication details omitted]", $grant) . PHP_EOL;
        }
        echo "Runtime account and native client execution not verified.\n";
        return 0;
    }
    $locked = (int) $connection->query("SELECT GET_LOCK('$database.schema_migrations', 0)")->fetchColumn() === 1;
    if (!$locked) self::fail('Another migration process holds the lock.');
    if (in_array($action, ['apply', 'baseline'], true)) {
    $connection->exec("CREATE TABLE IF NOT EXISTS schema_migrations (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        checksum CHAR(64) NOT NULL,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB");
    $connection->exec("CREATE TABLE IF NOT EXISTS schema_migration_attempts (
        filename VARCHAR(255) NOT NULL PRIMARY KEY,
        checksum CHAR(64) NOT NULL,
        started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB");
    }
    $files = [];
    $numbers = [];
    foreach (glob($directory . '/*.sql') ?: [] as $file) {
        $name = basename($file);
        if (!preg_match('/^(\d{4})_[a-zA-Z0-9_-]+\.sql$/D', $name, $match)) self::fail("Invalid migration filename: $name");
        if (isset($numbers[$match[1]])) self::fail("Duplicate migration number: {$match[1]}");
        $numbers[$match[1]] = true;
        $checksum = hash_file('sha256', $file);
        if ($checksum === false) self::fail("Cannot hash $name.");
        $files[$name] = ['path' => $file, 'checksum' => $checksum];
    }
    ksort($files, SORT_STRING);
    if ($baselineName !== null && !isset($files[$baselineName])) self::fail('Missing baseline migration.');
    $tables = $connection->query("SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()")->fetchAll(PDO::FETCH_COLUMN);
    $hasHistory = in_array('schema_migrations', $tables, true);
    $hasAttempts = in_array('schema_migration_attempts', $tables, true);
    if ($hasHistory !== $hasAttempts) self::fail('Incomplete migration journal');
    $applied = $hasHistory ? $connection->query('SELECT filename, checksum FROM schema_migrations ORDER BY filename')->fetchAll(PDO::FETCH_KEY_PAIR) : [];
    foreach ($applied as $name => $checksum) {
        if (!isset($files[$name]) || $files[$name]['checksum'] !== $checksum) self::fail("Missing or changed applied migration: $name");
    }
    $attempts = $hasAttempts ? $connection->query('SELECT filename FROM schema_migration_attempts')->fetchAll(PDO::FETCH_COLUMN) : [];
    foreach ($files as $name => $file) {
        echo (in_array($name, $attempts, true) ? 'UNRESOLVED' : (isset($applied[$name]) ? 'APPLIED   ' : 'PENDING   ')) . " $name\n";
    }
    if ($attempts) self::fail('Unresolved migration attempt: ' . implode(', ', $attempts) . '. Inspect and repair manually before clearing the journal.');
    $pending = array_diff_key($files, $applied);
    if ($applied && $pending && strcmp(array_key_first($pending), array_key_last($applied)) < 0) {
        self::fail('Out-of-order migration detected.');
    }
    if (in_array($action, ['status', 'plan', 'verify'], true)) return 0;
    $record = $connection->prepare('INSERT INTO schema_migrations (filename, checksum) VALUES (?, ?)');
    if ($action === 'baseline') {
        if ($baselineName === null) self::fail('No baseline declared');
        if ($applied) self::fail('Baseline registration requires an empty migration registry.');
        $baseline = $files['0000_baseline.sql'];
        $sql = file_get_contents($baseline['path']);
        if ($sql === false) self::fail('Cannot read baseline.');
        preg_match_all('/^CREATE TABLE\s+\x60([^\x60]+)\x60/mi', $sql, $matches);
        $actual = $connection->query("SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE'")->fetchAll(PDO::FETCH_COLUMN);
        $actual = array_values(array_diff($actual, ['schema_migrations', 'schema_migration_attempts']));
        $expected = $matches[1];
        sort($actual);
        sort($expected);
        if (!$expected || $actual !== $expected) self::fail('Existing table names do not match the baseline.');
        echo "Table names match. Verify columns and indexes separately.\n";
        echo "Type BASELINE to confirm the existing schema matches the SQL file: ";
        if (trim((string) fgets(STDIN)) !== 'BASELINE') self::fail('Baseline registration cancelled.');
        $record->execute(['0000_baseline.sql', $baseline['checksum']]);
        echo "Baseline registered without executing SQL.\n";
    }
    if ($action === 'apply') {
        if ($baselineName !== null && !isset($applied[$baselineName])) {
            $count = (int) $connection->query("SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME NOT IN ('schema_migrations','schema_migration_attempts')")->fetchColumn();
            if ($count !== 0) self::fail('Existing schema detected. Verify it and use baseline instead.');
        }
        $client = $target['migration']['client'] ?? 'mariadb';
        if (!is_string($client) || $client === '') self::fail('Invalid native client');
        if (!$applied && $baselineName === null) {
            $objects = array_diff($tables, ['schema_migrations','schema_migration_attempts']);
            $routines = (int) $connection->query("SELECT COUNT(*) FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA = DATABASE()")->fetchColumn();
            if ($objects || $routines) self::fail('Existing database objects without migration history; reconcile manually before applying');
        }
        $begin = $connection->prepare('INSERT INTO schema_migration_attempts (filename, checksum) VALUES (?, ?)');
        $finish = $connection->prepare('DELETE FROM schema_migration_attempts WHERE filename = ?');
        foreach ($pending as $name => $file) {
            if (hash_file('sha256', $file['path']) !== $file['checksum']) self::fail("Migration changed during execution: $name");
            echo "Applying $name\n";
            $begin->execute([$name, $file['checksum']]);
            self::runSqlFile($client, $config, $password, $file['path'], $database);
            $connection->beginTransaction();
            $record->execute([$name, $file['checksum']]);
            $finish->execute([$name]);
            $connection->commit();
            echo "Applied $name\n";
        }
        echo "No outstanding migrations.\n";
    }
} catch (Throwable $error) {
    if ($connection && $connection->inTransaction()) $connection->rollBack();
    fwrite(STDERR, 'Migration error: ' . $error->getMessage() . PHP_EOL);
    $exitCode = 1;
} finally {
    if ($locked && $connection) $connection->query("SELECT RELEASE_LOCK('$database.schema_migrations')");
}
return $exitCode;
}
}
