CREATE DATABASE IF NOT EXISTS platera DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE platera;

CREATE TABLE RESTAURANT_INFO (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) DEFAULT 'Platera Olasz Étterem',
    address VARCHAR(255),
    phone VARCHAR(50),
    email VARCHAR(255),
    openhours VARCHAR(255)
);

INSERT INTO RESTAURANT_INFO (address, phone, email, openhours)
VALUES ('Budapest, Andrássy út 12.', '+36 1 234 5678', 'info@platera.hu', 'H-V: 11:00 - 23:00');

CREATE TABLE EMPLOYEE (
    id INT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'waiter', 'chef') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO EMPLOYEE (full_name, email, password, role) VALUES
('Giuseppe Manager', 'admin@platera.hu', 'admin123', 'admin'),
('Mario Pincér', 'mario@platera.hu', 'waiter123', 'waiter'),
('Luigi Pincér', 'luigi@platera.hu', 'waiter123', 'waiter'),
('Antonio Séf', 'antonio@platera.hu', 'chef123', 'chef');

CREATE TABLE `TABLE` (
    id INT PRIMARY KEY AUTO_INCREMENT,
    table_number INT NOT NULL UNIQUE,
    capacity INT NOT NULL,
    status ENUM('available', 'occupied', 'reserved', 'out_of_service') DEFAULT 'available',
    x_pos INT DEFAULT 0,
    y_pos INT DEFAULT 0,
    width INT DEFAULT 60,
    height INT DEFAULT 60,
    type VARCHAR(50) DEFAULT 'table'
);

INSERT INTO `TABLE` (table_number, capacity, x_pos, y_pos, width, height) VALUES
(1, 2, 40,  40,  80, 80),
(2, 2, 160, 40,  80, 80),
(3, 4, 280, 40,  100, 80),
(4, 4, 420, 40,  100, 80),
(5, 4, 40,  180, 100, 80),
(6, 6, 180, 180, 120, 80),
(7, 6, 340, 180, 120, 80),
(8, 2, 500, 180, 80, 80);

CREATE TABLE CATEGORY (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    description TEXT
);

INSERT INTO CATEGORY (id, name, description) VALUES
(1, 'Előételek', 'Könnyű olasz fogások kezdésnek'),
(2, 'Tészták', 'Hagyományos pasta ételek'),
(3, 'Pizzák', 'Nápolyi stílusú pizzák'),
(4, 'Desszertek', 'Édes befejezés');

CREATE TABLE MENU_ITEM (
    id INT PRIMARY KEY AUTO_INCREMENT,
    category_id INT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    image VARCHAR(255),
    available BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (category_id) REFERENCES CATEGORY(id) ON DELETE SET NULL
);

INSERT INTO MENU_ITEM (category_id, name, description, price, available) VALUES
(1, 'Bruschetta Classica',     'Pirított kenyér, friss paradicsom, bazsalikom', 1800, 1),
(1, 'Caprese Salata',          'Buffalo mozzarella, paradicsom, bazsalikom',    2400, 1),
(1, 'Antipasto Misto',         'Olasz felvágottak, sajt, olajbogyó',            3200, 1),
(1, 'Arancini',                'Töltött rizsgombóc, marinara szósz',            2100, 1),
(2, 'Spaghetti Carbonara',     'Tojás, pancetta, pecorino sajt',                3200, 1),
(2, 'Penne Arrabbiata',        'Csípős paradicsom szósz, fokhagyma',            2900, 1),
(2, 'Tagliatelle al Tartufo',  'Friss szarvasgomba, vaj, parmezán',             4500, 1),
(2, 'Lasagne Bolognese',       'Rétegelt tészta, bolognai ragu, besamel',       3500, 1),
(3, 'Margherita',              'Paradicsom, mozzarella, bazsalikom',            2600, 1),
(3, 'Quattro Formaggi',        'Mozzarella, gorgonzola, parmezán, ricotta',     3400, 1),
(3, 'Diavola',                 'Csípős szalámi, mozzarella, chili',             3100, 1),
(3, 'Prosciutto e Rucola',     'Pármai sonka, rukkola, parmezán',               3600, 1),
(4, 'Tiramisu',                'Mascarpone, babapiskóta, kávé',                 1800, 1),
(4, 'Panna Cotta',             'Vaníliás tejszínhab, erdei gyümölcs',           1600, 1),
(4, 'Cannoli Siciliani',       'Ricottás töltelék, pisztácia',                  1900, 1),
(4, 'Gelato Trio',             'Három gombóc olasz fagylalt',                   1400, 1);

CREATE TABLE CART (
    id INT PRIMARY KEY AUTO_INCREMENT,
    table_id INT,
    waiter_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (table_id) REFERENCES `TABLE`(id) ON DELETE CASCADE,
    FOREIGN KEY (waiter_id) REFERENCES EMPLOYEE(id) ON DELETE SET NULL
);

CREATE TABLE CART_ITEM (
    id INT PRIMARY KEY AUTO_INCREMENT,
    cart_id INT,
    menu_item_id INT,
    quantity INT NOT NULL DEFAULT 1,
    note TEXT,
    unit_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (cart_id) REFERENCES CART(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES MENU_ITEM(id) ON DELETE CASCADE
);

CREATE TABLE `ORDER` (
    id INT PRIMARY KEY AUTO_INCREMENT,
    table_id INT,
    waiter_id INT,
    status ENUM('pending', 'preparing', 'ready', 'served', 'cancelled') DEFAULT 'pending',
    ordered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (table_id) REFERENCES `TABLE`(id),
    FOREIGN KEY (waiter_id) REFERENCES EMPLOYEE(id)
);

CREATE TABLE ORDER_ITEM (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT,
    menu_item_id INT,
    quantity INT NOT NULL DEFAULT 1,
    note TEXT,
    unit_price DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'preparing', 'ready', 'served', 'cancelled') DEFAULT 'pending',
    FOREIGN KEY (order_id) REFERENCES `ORDER`(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES MENU_ITEM(id)
);

CREATE TABLE BILL (
    id INT PRIMARY KEY AUTO_INCREMENT,
    table_id INT,
    waiter_id INT,
    bill_number VARCHAR(50) UNIQUE NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('cash', 'card', 'transfer') NOT NULL,
    status ENUM('unpaid', 'paid', 'cancelled') DEFAULT 'unpaid',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    paid_at TIMESTAMP NULL,
    FOREIGN KEY (table_id) REFERENCES `TABLE`(id),
    FOREIGN KEY (waiter_id) REFERENCES EMPLOYEE(id)
);

CREATE TABLE BILL_ITEM (
    id INT PRIMARY KEY AUTO_INCREMENT,
    bill_id INT,
    item_name VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    note TEXT,
    FOREIGN KEY (bill_id) REFERENCES BILL(id) ON DELETE CASCADE
);

CREATE TABLE SPLIT_BILL (
    id INT PRIMARY KEY AUTO_INCREMENT,
    original_bill_id INT,
    part_number INT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('cash', 'card', 'transfer') DEFAULT 'card',
    status ENUM('unpaid', 'paid', 'cancelled') DEFAULT 'unpaid',
    paid_at TIMESTAMP NULL,
    FOREIGN KEY (original_bill_id) REFERENCES BILL(id) ON DELETE CASCADE
);

CREATE TABLE SPLIT_BILL_ITEM (
    id INT PRIMARY KEY AUTO_INCREMENT,
    split_bill_id INT,
    item_name VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    note TEXT,
    FOREIGN KEY (split_bill_id) REFERENCES SPLIT_BILL(id) ON DELETE CASCADE
);
