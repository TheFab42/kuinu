CREATE TABLE kuinu_rate_limits (
    keyHash BINARY(32) NOT NULL,
    attempts INT UNSIGNED NOT NULL,
    expiresAt DATETIME(6) NOT NULL,
    PRIMARY KEY (keyHash),
    INDEX kuinu_rate_limits_expiration (expiresAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
