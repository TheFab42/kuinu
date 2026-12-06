DELIMITER //
CREATE PROCEDURE demo_getPizza()
    READS SQL DATA
    SQL SECURITY DEFINER
BEGIN
    SELECT 'Margherita' AS pizza, 2 AS quantity
    UNION ALL
    SELECT 'Prosciutto' AS pizza, 3 AS quantity;
END//
DELIMITER ;
