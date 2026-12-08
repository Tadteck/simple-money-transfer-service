
CREATE TABLE IF NOT EXISTS customers (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS recipients (
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    full_name VARCHAR(100) NOT NULL,
    account_reference VARCHAR(50) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (id, customer_id),
    UNIQUE (customer_id, account_reference)
);

CREATE TABLE IF NOT EXISTS transfers (
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    recipient_id BIGINT NOT NULL,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount BETWEEN 10 AND 1000),
    fee NUMERIC(12, 2) NOT NULL CHECK (fee >= 0),
    total NUMERIC(12, 2) NOT NULL CHECK (total = amount + fee),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'PAID', 'FAILED', 'CANCELLED')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (customer_id)
        REFERENCES customers(id),

    FOREIGN KEY (recipient_id, customer_id)
        REFERENCES recipients(id, customer_id)
);

CREATE INDEX IF NOT EXISTS idx_transfers_status_created
ON transfers(status, created_at);

CREATE INDEX IF NOT EXISTS idx_transfers_customer_created
ON transfers(customer_id, created_at DESC);
