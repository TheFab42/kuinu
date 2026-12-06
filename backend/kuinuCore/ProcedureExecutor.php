<?php
declare(strict_types=1);

namespace Kuinu;

require_once __DIR__ . '/DatabaseConnector.php';

final class ProcedureExecutor
{
    public function __construct(private readonly DatabaseConnector $database) {}

    public function execute(string $procedure, array $arguments): array
    {
        // Procedure identifiers originate exclusively in server-owned definitions.
        if (!preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/D', $procedure)) {
            throw new \InvalidArgumentException('Invalid procedure identifier');
        }
        $placeholders = implode(', ', array_fill(0, count($arguments), '?'));
        $statement = $this->database->connection()->prepare("CALL `$procedure`($placeholders)");
        try {
            foreach (array_values($arguments) as $index => $value) {
                $type = match (true) {
                    $value === null => \PDO::PARAM_NULL,
                    is_int($value) => \PDO::PARAM_INT,
                    is_bool($value) => \PDO::PARAM_BOOL,
                    is_string($value), is_float($value) => \PDO::PARAM_STR,
                    default => throw new \InvalidArgumentException('Unsupported procedure argument'),
                };
                $statement->bindValue($index + 1, $value, $type);
            }
            $statement->execute();
            $resultSets = [];
            do {
                if ($statement->columnCount() > 0) {
                    $resultSets[] = $statement->fetchAll();
                }
            } while ($statement->nextRowset());
            return $resultSets;
        } finally {
            $statement->closeCursor();
        }
    }
}
