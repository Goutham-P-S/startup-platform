CREATE TABLE startups (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    owner_email VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'provisioning', -- provisioning, active, failed, paused
    db_schema VARCHAR(255),
    n8n_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE startup_logs (
    id SERIAL PRIMARY KEY,
    startup_id UUID REFERENCES startups(id),
    log_level VARCHAR(20),
    message TEXT,
    context JSONB, -- For storing AI feedback loop context
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
