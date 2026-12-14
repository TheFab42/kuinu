CREATE TABLE demo_users (
    userId VARCHAR(255) NOT NULL,
    identifier VARCHAR(255) COLLATE utf8mb4_bin NOT NULL,
    passwordHash VARCHAR(255) NOT NULL,
    PRIMARY KEY (userId),
    UNIQUE KEY demo_users_identifier (identifier)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DELIMITER //
CREATE PROCEDURE demo_getIdentity(IN loginIdentifier VARCHAR(1024))
READS SQL DATA SQL SECURITY DEFINER
BEGIN
    SELECT userId, passwordHash FROM demo_users
    WHERE identifier = LOWER(TRIM(loginIdentifier));
END//
CREATE PROCEDURE demo_getAuthenticatedIdentity(IN trustedUserId VARCHAR(255))
READS SQL DATA SQL SECURITY DEFINER
BEGIN
    SELECT trustedUserId AS userId;
END//
DELIMITER ;
