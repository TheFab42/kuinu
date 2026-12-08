CREATE TABLE kuinu_sessions (
    tokenHash BINARY(32) NOT NULL,
    userId VARCHAR(255) NOT NULL,
    createdAt DATETIME(6) NOT NULL,
    lastActivityAt DATETIME(6) NOT NULL,
    expiresAt DATETIME(6) NOT NULL,
    PRIMARY KEY (tokenHash),
    INDEX kuinu_sessions_expiration (expiresAt),
    INDEX kuinu_sessions_activity (lastActivityAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
