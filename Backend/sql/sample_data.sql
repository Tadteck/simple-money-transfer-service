
INSERT INTO customers (id, full_name, email) VALUES
(1, 'John Moyo', 'john@example.com'),
(2, 'Mary Ndlovu', 'mary@example.com'),
(3, 'Peter Dube', 'peter@example.com');

INSERT INTO recipients (id, customer_id, full_name, account_reference) VALUES
(1, 1, 'Alice Banda', 'ACC001'),
(2, 1, 'David Ncube', 'ACC002'),
(3, 2, 'Grace Sibanda', 'ACC003'),
(4, 3, 'Michael Phiri', 'ACC004');

INSERT INTO transfers
(customer_id, recipient_id, amount, fee, total, status, created_at)
VALUES
(1, 1, 100.00, 3.00, 103.00, 'PAID', CURRENT_TIMESTAMP - INTERVAL '2 days'),
(1, 2, 50.00, 2.00, 52.00, 'PENDING', CURRENT_TIMESTAMP - INTERVAL '2 hours'),
(1, 1, 200.00, 6.00, 206.00, 'FAILED', CURRENT_TIMESTAMP - INTERVAL '5 days'),
(2, 3, 10.00, 2.00, 12.00, 'PAID', CURRENT_TIMESTAMP - INTERVAL '1 day'),
(2, 3, 500.00, 15.00, 515.00, 'PENDING', CURRENT_TIMESTAMP - INTERVAL '3 hours'),
(2, 3, 75.00, 2.25, 77.25, 'CANCELLED', CURRENT_TIMESTAMP - INTERVAL '7 days'),
(3, 4, 1000.00, 30.00, 1030.00, 'PAID', CURRENT_TIMESTAMP - INTERVAL '10 days'),
(3, 4, 25.00, 2.00, 27.00, 'PENDING', CURRENT_TIMESTAMP - INTERVAL '30 minutes'),
(1, 2, 150.00, 4.50, 154.50, 'CANCELLED', CURRENT_TIMESTAMP - INTERVAL '4 days'),
(2, 3, 300.00, 9.00, 309.00, 'FAILED', CURRENT_TIMESTAMP - INTERVAL '15 days');

SELECT setval(
    pg_get_serial_sequence('customers', 'id'),
    (SELECT MAX(id) FROM customers)
);

SELECT setval(
    pg_get_serial_sequence('recipients', 'id'),
    (SELECT MAX(id) FROM recipients)
);

INSERT INTO customers (id, full_name, email) VALUES (4, 'Alice Chirwa', 'alice@example.com');
