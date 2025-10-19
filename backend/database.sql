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
    status ENUM('available', 'occupied', 'reserved') DEFAULT 'available'
);

INSERT INTO `TABLE` (table_number, capacity) VALUES
(1, 2), (2, 2), (3, 4), (4, 4),
(5, 4), (6, 6), (7, 6), (8, 2);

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
