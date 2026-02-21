USE platera;

INSERT INTO CART (table_id, waiter_id) VALUES
(1, 2),
(3, 3);

INSERT INTO CART_ITEM (cart_id, menu_item_id, quantity, note, unit_price) VALUES
(1, 1,  2, NULL,              1800),
(1, 5,  1, 'Kevés só',         3200),
(1, 9,  1, NULL,              2600),
(2, 2,  1, NULL,              2400),
(2, 11, 1, 'Extra csípős',    3100);

INSERT INTO `ORDER` (table_id, waiter_id, status, ordered_at, completed_at) VALUES
(2, 2, 'served',    NOW() - INTERVAL 2 HOUR,   NOW() - INTERVAL 1 HOUR),
(4, 3, 'served',    NOW() - INTERVAL 3 HOUR,   NOW() - INTERVAL 2 HOUR),
(5, 2, 'ready',     NOW() - INTERVAL 30 MINUTE, NULL),
(6, 3, 'preparing', NOW() - INTERVAL 20 MINUTE, NULL),
(7, 2, 'pending',   NOW() - INTERVAL 5 MINUTE,  NULL),
(1, 2, 'served', NOW() - INTERVAL 1 DAY - INTERVAL 5 HOUR, NOW() - INTERVAL 1 DAY - INTERVAL 4 HOUR),
(3, 3, 'served', NOW() - INTERVAL 1 DAY - INTERVAL 6 HOUR, NOW() - INTERVAL 1 DAY - INTERVAL 5 HOUR),
(4, 2, 'served', NOW() - INTERVAL 1 DAY - INTERVAL 3 HOUR, NOW() - INTERVAL 1 DAY - INTERVAL 2 HOUR),
(2, 3, 'served', NOW() - INTERVAL 2 DAY - INTERVAL 4 HOUR, NOW() - INTERVAL 2 DAY - INTERVAL 3 HOUR),
(5, 2, 'served', NOW() - INTERVAL 2 DAY - INTERVAL 7 HOUR, NOW() - INTERVAL 2 DAY - INTERVAL 6 HOUR),
(1, 2, 'served', NOW() - INTERVAL 5 DAY - INTERVAL 3 HOUR, NOW() - INTERVAL 5 DAY - INTERVAL 2 HOUR),
(3, 3, 'served', NOW() - INTERVAL 6 DAY - INTERVAL 5 HOUR, NOW() - INTERVAL 6 DAY - INTERVAL 4 HOUR),
(6, 2, 'served', NOW() - INTERVAL 7 DAY - INTERVAL 2 HOUR, NOW() - INTERVAL 7 DAY - INTERVAL 1 HOUR);

INSERT INTO ORDER_ITEM (order_id, menu_item_id, quantity, note, unit_price, status) VALUES
(1, 1,  2, NULL,         1800, 'served'),
(1, 5,  2, NULL,         3200, 'served'),
(1, 13, 2, NULL,         1800, 'served'),
(2, 9,  1, NULL,         2600, 'served'),
(2, 10, 1, NULL,         3400, 'served'),
(2, 14, 1, NULL,         1600, 'served'),
(3, 2,  1, NULL,         2400, 'ready'),
(3, 6,  1, 'Kevés chili', 2900, 'ready'),
(4, 3,  1, NULL,         3200, 'preparing'),
(4, 11, 2, NULL,         3100, 'preparing'),
(5, 7,  1, NULL,         4500, 'pending'),
(5, 12, 1, NULL,         3600, 'pending'),
(6, 4,  2, NULL,         2100, 'served'),
(6, 8,  1, NULL,         3500, 'served'),
(6, 15, 1, NULL,         1900, 'served'),
(7, 9,  2, NULL,         2600, 'served'),
(7, 5,  1, NULL,         3200, 'served'),
(8, 10, 1, NULL,         3400, 'served'),
(8, 11, 1, NULL,         3100, 'served'),
(8, 13, 2, NULL,         1800, 'served'),
(9, 1,  3, NULL,         1800, 'served'),
(9, 2,  1, NULL,         2400, 'served'),
(9, 16, 2, NULL,         1400, 'served'),
(10, 6, 2, NULL,         2900, 'served'),
(10, 12, 1, NULL,        3600, 'served'),
(11, 9, 1, NULL,         2600, 'served'),
(11, 5, 1, NULL,         3200, 'served'),
(11, 14, 1, NULL,        1600, 'served'),
(12, 3, 1, NULL,         3200, 'served'),
(12, 7, 1, NULL,         4500, 'served'),
(13, 11, 2, NULL,        3100, 'served'),
(13, 13, 2, NULL,        1800, 'served');

INSERT INTO BILL (table_id, waiter_id, bill_number, total_amount, payment_method, status, created_at, paid_at) VALUES
(2, 2, 'Platera-1001', 7600,  'card', 'paid', NOW() - INTERVAL 1 HOUR,   NOW() - INTERVAL 1 HOUR),
(4, 3, 'Platera-1002', 7600,  'cash', 'paid', NOW() - INTERVAL 2 HOUR,   NOW() - INTERVAL 2 HOUR),
(1, 2, 'Platera-1003', 13800, 'card', 'paid', NOW() - INTERVAL 1 DAY - INTERVAL 4 HOUR, NOW() - INTERVAL 1 DAY - INTERVAL 4 HOUR),
(3, 3, 'Platera-1004', 8400,  'cash', 'paid', NOW() - INTERVAL 1 DAY - INTERVAL 5 HOUR, NOW() - INTERVAL 1 DAY - INTERVAL 5 HOUR),
(4, 2, 'Platera-1005', 10100, 'card', 'paid', NOW() - INTERVAL 1 DAY - INTERVAL 2 HOUR, NOW() - INTERVAL 1 DAY - INTERVAL 2 HOUR),
(2, 3, 'Platera-1006', 8200,  'cash', 'paid', NOW() - INTERVAL 2 DAY - INTERVAL 3 HOUR, NOW() - INTERVAL 2 DAY - INTERVAL 3 HOUR),
(5, 2, 'Platera-1007', 9400,  'card', 'paid', NOW() - INTERVAL 2 DAY - INTERVAL 6 HOUR, NOW() - INTERVAL 2 DAY - INTERVAL 6 HOUR),
(1, 2, 'Platera-1008', 7400,  'card', 'paid', NOW() - INTERVAL 5 DAY - INTERVAL 2 HOUR, NOW() - INTERVAL 5 DAY - INTERVAL 2 HOUR),
(3, 3, 'Platera-1009', 7700,  'cash', 'paid', NOW() - INTERVAL 6 DAY - INTERVAL 4 HOUR, NOW() - INTERVAL 6 DAY - INTERVAL 4 HOUR),
(6, 2, 'Platera-1010', 9800,  'card', 'paid', NOW() - INTERVAL 7 DAY - INTERVAL 1 HOUR, NOW() - INTERVAL 7 DAY - INTERVAL 1 HOUR);

INSERT INTO BILL_ITEM (bill_id, item_name, quantity, unit_price, total) VALUES
(1, 'Margherita',           1, 2600, 2600),
(1, 'Quattro Formaggi',     1, 3400, 3400),
(1, 'Panna Cotta',          1, 1600, 1600),
(2, 'Bruschetta Classica',  2, 1800, 3600),
(2, 'Spaghetti Carbonara',  2, 3200, 6400),
(2, 'Tiramisu',             2, 1800, 3600),
(3, 'Arancini',             2, 2100, 4200),
(3, 'Lasagne Bolognese',    1, 3500, 3500),
(3, 'Cannoli Siciliani',    1, 1900, 1900),
(4, 'Margherita',           2, 2600, 5200),
(4, 'Spaghetti Carbonara',  1, 3200, 3200),
(5, 'Quattro Formaggi',     1, 3400, 3400),
(5, 'Diavola',              1, 3100, 3100),
(5, 'Tiramisu',             2, 1800, 3600),
(6, 'Bruschetta Classica',  3, 1800, 5400),
(6, 'Caprese Salata',       1, 2400, 2400),
(6, 'Gelato Trio',          2, 1400, 2800),
(7, 'Penne Arrabbiata',     2, 2900, 5800),
(7, 'Prosciutto e Rucola',  1, 3600, 3600),
(8, 'Margherita',           1, 2600, 2600),
(8, 'Spaghetti Carbonara',  1, 3200, 3200),
(8, 'Panna Cotta',          1, 1600, 1600),
(9, 'Antipasto Misto',      1, 3200, 3200),
(9, 'Tagliatelle al Tartufo', 1, 4500, 4500),
(10, 'Diavola',             2, 3100, 6200),
(10, 'Tiramisu',            2, 1800, 3600);

UPDATE `TABLE` SET status = 'occupied' WHERE id IN (1, 3, 5, 6, 7);
UPDATE `TABLE` SET status = 'available' WHERE id IN (2, 4, 8);
