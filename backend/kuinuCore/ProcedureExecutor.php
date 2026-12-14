<?php
/**
 * @kuinuComponent
 * @name ProcedureExecutor
 * @file backend/kuinuCore/ProcedureExecutor.php
 *
 * @purpose
 * Executes server-selected stored procedures with bound arguments and collects result sets.
 *
 * @responsibilities
 * - Validate procedure identifiers
 * - Build positional placeholders
 * - Bind supported scalar and null arguments
 * - Execute stored procedure calls
 * - Collect result-bearing rowsets and close cursors
 *
 * @interfaces
 * - ServiceHandler: procedure name and mapped arguments
 * - DatabaseConnector: PDO connection
 * - MariaDB stored procedures: execution and result sets
 *
 * @architecturalContext
 * Does not select services or authorize requests. Procedure identifiers must originate from server-owned definitions. Result transformation belongs to ServiceHandler.
 *
 * @internalStructure
 * - Identifier validation
 * - Prepared CALL statement
 * - Argument binding
 * - Rowset iteration
 * - Cursor cleanup
 */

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
