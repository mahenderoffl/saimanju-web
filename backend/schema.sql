CREATE TABLE IF NOT EXISTS admin_users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    course_type VARCHAR(40) NOT NULL,
    preferred_time VARCHAR(80) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'New',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_booking_status CHECK (status IN ('New', 'Called', 'Confirmed'))
);

CREATE INDEX IF NOT EXISTS idx_bookings_phone ON bookings (phone);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON bookings (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings (status);

-- Analytics tracking for calls and WhatsApp interactions
CREATE TABLE IF NOT EXISTS call_analytics (
    id BIGSERIAL PRIMARY KEY,
    interaction_type VARCHAR(20) NOT NULL,
    page_url VARCHAR(500),
    source VARCHAR(100),
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_interaction_type CHECK (interaction_type IN ('call', 'whatsapp', 'both'))
);

CREATE INDEX IF NOT EXISTS idx_call_analytics_type ON call_analytics (interaction_type);
CREATE INDEX IF NOT EXISTS idx_call_analytics_created_at ON call_analytics (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_call_analytics_date ON call_analytics (DATE(created_at));

-- Seed data for demonstration: 36 this month, 54 last month
INSERT INTO call_analytics (interaction_type, page_url, source, ip_address, user_agent, created_at) 
SELECT * FROM (VALUES
-- THIS MONTH (April 2026) - 36 total: 25 calls + 11 whatsapp
('call', '/', 'h-phone', '192.168.1.101', 'Mozilla/5.0', NOW() - INTERVAL '2 days'),
('call', '/index.html', 'cta-gold', '192.168.1.102', 'Mozilla/5.0', NOW() - INTERVAL '2 days'),
('whatsapp', '/', 'mn-wa', '192.168.1.103', 'Mozilla/5.0', NOW() - INTERVAL '2 days'),
('call', '/about-us.html', 'h-phone', '192.168.1.104', 'Mozilla/5.0', NOW() - INTERVAL '1 day'),
('whatsapp', '/blogs.html', 'fab-wa', '192.168.1.105', 'Mozilla/5.0', NOW() - INTERVAL '1 day'),
('call', '/', 'cta-gold', '192.168.1.106', 'Mozilla/5.0', NOW() - INTERVAL '1 day'),
('call', '/index.html', 'h-phone', '192.168.1.107', 'Mozilla/5.0', NOW() - INTERVAL '1 day'),
('whatsapp', '/', 'mn-wa', '192.168.1.108', 'Mozilla/5.0', NOW() - INTERVAL '12 hours'),
('call', '/about-us.html', 'cc-gold', '192.168.1.109', 'Mozilla/5.0', NOW() - INTERVAL '12 hours'),
('call', '/blogs.html', 'h-phone', '192.168.1.110', 'Mozilla/5.0', NOW() - INTERVAL '12 hours'),
('whatsapp', '/index.html', 'fab-wa', '192.168.1.111', 'Mozilla/5.0', NOW() - INTERVAL '10 hours'),
('call', '/', 'cta-gold', '192.168.1.112', 'Mozilla/5.0', NOW() - INTERVAL '8 hours'),
('call', '/about-us.html', 'h-phone', '192.168.1.113', 'Mozilla/5.0', NOW() - INTERVAL '6 hours'),
('whatsapp', '/', 'mn-wa', '192.168.1.114', 'Mozilla/5.0', NOW() - INTERVAL '5 hours'),
('call', '/index.html', 'cta-gold', '192.168.1.115', 'Mozilla/5.0', NOW() - INTERVAL '4 hours'),
('call', '/blogs.html', 'h-phone', '192.168.1.116', 'Mozilla/5.0', NOW() - INTERVAL '3 hours'),
('whatsapp', '/about-us.html', 'fab-wa', '192.168.1.117', 'Mozilla/5.0', NOW() - INTERVAL '2 hours'),
('call', '/', 'cc-gold', '192.168.1.118', 'Mozilla/5.0', NOW() - INTERVAL '1 hour'),
('call', '/index.html', 'h-phone', '192.168.1.119', 'Mozilla/5.0', NOW() - INTERVAL '30 minutes'),
('whatsapp', '/blogs.html', 'mn-wa', '192.168.1.120', 'Mozilla/5.0', NOW() - INTERVAL '20 minutes'),
('call', '/', 'cta-gold', '192.168.1.121', 'Mozilla/5.0', NOW() - INTERVAL '15 minutes'),
('call', '/about-us.html', 'h-phone', '192.168.1.122', 'Mozilla/5.0', NOW() - INTERVAL '10 minutes'),
('call', '/index.html', 'cc-gold', '192.168.1.123', 'Mozilla/5.0', NOW()),
('whatsapp', '/', 'fab-wa', '192.168.1.124', 'Mozilla/5.0', NOW()),
('call', '/blogs.html', 'h-phone', '192.168.1.125', 'Mozilla/5.0', NOW()),
('call', '/', 'cta-gold', '192.168.1.126', 'Mozilla/5.0', NOW() - INTERVAL '3 days'),
('whatsapp', '/about-us.html', 'mn-wa', '192.168.1.127', 'Mozilla/5.0', NOW() - INTERVAL '3 days'),
('call', '/index.html', 'h-phone', '192.168.1.128', 'Mozilla/5.0', NOW() - INTERVAL '3 days'),
('call', '/', 'cc-gold', '192.168.1.129', 'Mozilla/5.0', NOW() - INTERVAL '4 days'),
('whatsapp', '/blogs.html', 'fab-wa', '192.168.1.130', 'Mozilla/5.0', NOW() - INTERVAL '4 days'),
('call', '/about-us.html', 'h-phone', '192.168.1.131', 'Mozilla/5.0', NOW() - INTERVAL '4 days'),
('call', '/index.html', 'cta-gold', '192.168.1.132', 'Mozilla/5.0', NOW() - INTERVAL '5 days'),
('call', '/', 'h-phone', '192.168.1.133', 'Mozilla/5.0', NOW() - INTERVAL '5 days'),
('whatsapp', '/about-us.html', 'mn-wa', '192.168.1.134', 'Mozilla/5.0', NOW() - INTERVAL '5 days'),
('call', '/blogs.html', 'cc-gold', '192.168.1.135', 'Mozilla/5.0', NOW() - INTERVAL '6 days'),
('call', '/', 'cta-gold', '192.168.1.136', 'Mozilla/5.0', NOW() - INTERVAL '6 days'),
-- LAST MONTH (March 2026) - 54 total: 38 calls + 16 whatsapp
('call', '/', 'h-phone', '192.168.1.201', 'Mozilla/5.0', NOW() - INTERVAL '35 days'),
('call', '/index.html', 'cta-gold', '192.168.1.202', 'Mozilla/5.0', NOW() - INTERVAL '35 days'),
('whatsapp', '/', 'mn-wa', '192.168.1.203', 'Mozilla/5.0', NOW() - INTERVAL '35 days'),
('call', '/about-us.html', 'h-phone', '192.168.1.204', 'Mozilla/5.0', NOW() - INTERVAL '34 days'),
('whatsapp', '/blogs.html', 'fab-wa', '192.168.1.205', 'Mozilla/5.0', NOW() - INTERVAL '33 days'),
('call', '/', 'cta-gold', '192.168.1.206', 'Mozilla/5.0', NOW() - INTERVAL '32 days'),
('call', '/index.html', 'h-phone', '192.168.1.207', 'Mozilla/5.0', NOW() - INTERVAL '32 days'),
('whatsapp', '/', 'mn-wa', '192.168.1.208', 'Mozilla/5.0', NOW() - INTERVAL '31 days'),
('call', '/about-us.html', 'cc-gold', '192.168.1.209', 'Mozilla/5.0', NOW() - INTERVAL '31 days'),
('call', '/blogs.html', 'h-phone', '192.168.1.210', 'Mozilla/5.0', NOW() - INTERVAL '30 days'),
('whatsapp', '/index.html', 'fab-wa', '192.168.1.211', 'Mozilla/5.0', NOW() - INTERVAL '29 days'),
('call', '/', 'cta-gold', '192.168.1.212', 'Mozilla/5.0', NOW() - INTERVAL '29 days'),
('call', '/about-us.html', 'h-phone', '192.168.1.213', 'Mozilla/5.0', NOW() - INTERVAL '28 days'),
('whatsapp', '/', 'mn-wa', '192.168.1.214', 'Mozilla/5.0', NOW() - INTERVAL '27 days'),
('call', '/index.html', 'cta-gold', '192.168.1.215', 'Mozilla/5.0', NOW() - INTERVAL '27 days'),
('call', '/blogs.html', 'h-phone', '192.168.1.216', 'Mozilla/5.0', NOW() - INTERVAL '26 days'),
('whatsapp', '/about-us.html', 'fab-wa', '192.168.1.217', 'Mozilla/5.0', NOW() - INTERVAL '26 days'),
('call', '/', 'cc-gold', '192.168.1.218', 'Mozilla/5.0', NOW() - INTERVAL '25 days'),
('call', '/index.html', 'h-phone', '192.168.1.219', 'Mozilla/5.0', NOW() - INTERVAL '24 days'),
('whatsapp', '/blogs.html', 'mn-wa', '192.168.1.220', 'Mozilla/5.0', NOW() - INTERVAL '24 days'),
('call', '/', 'cta-gold', '192.168.1.221', 'Mozilla/5.0', NOW() - INTERVAL '23 days'),
('call', '/about-us.html', 'h-phone', '192.168.1.222', 'Mozilla/5.0', NOW() - INTERVAL '23 days'),
('whatsapp', '/index.html', 'fab-wa', '192.168.1.223', 'Mozilla/5.0', NOW() - INTERVAL '22 days'),
('call', '/', 'cc-gold', '192.168.1.224', 'Mozilla/5.0', NOW() - INTERVAL '21 days'),
('call', '/blogs.html', 'h-phone', '192.168.1.225', 'Mozilla/5.0', NOW() - INTERVAL '20 days'),
('whatsapp', '/', 'mn-wa', '192.168.1.226', 'Mozilla/5.0', NOW() - INTERVAL '20 days'),
('call', '/about-us.html', 'cta-gold', '192.168.1.227', 'Mozilla/5.0', NOW() - INTERVAL '19 days'),
('call', '/index.html', 'h-phone', '192.168.1.228', 'Mozilla/5.0', NOW() - INTERVAL '18 days'),
('whatsapp', '/blogs.html', 'fab-wa', '192.168.1.229', 'Mozilla/5.0', NOW() - INTERVAL '17 days'),
('call', '/', 'cc-gold', '192.168.1.230', 'Mozilla/5.0', NOW() - INTERVAL '17 days'),
('call', '/about-us.html', 'h-phone', '192.168.1.231', 'Mozilla/5.0', NOW() - INTERVAL '16 days'),
('whatsapp', '/index.html', 'mn-wa', '192.168.1.232', 'Mozilla/5.0', NOW() - INTERVAL '15 days'),
('call', '/', 'cta-gold', '192.168.1.233', 'Mozilla/5.0', NOW() - INTERVAL '14 days'),
('call', '/blogs.html', 'h-phone', '192.168.1.234', 'Mozilla/5.0', NOW() - INTERVAL '13 days'),
('whatsapp', '/', 'fab-wa', '192.168.1.235', 'Mozilla/5.0', NOW() - INTERVAL '12 days'),
('call', '/about-us.html', 'cc-gold', '192.168.1.236', 'Mozilla/5.0', NOW() - INTERVAL '11 days'),
('call', '/index.html', 'h-phone', '192.168.1.237', 'Mozilla/5.0', NOW() - INTERVAL '10 days'),
('whatsapp', '/blogs.html', 'mn-wa', '192.168.1.238', 'Mozilla/5.0', NOW() - INTERVAL '9 days'),
('call', '/', 'cta-gold', '192.168.1.239', 'Mozilla/5.0', NOW() - INTERVAL '8 days'),
('call', '/about-us.html', 'h-phone', '192.168.1.240', 'Mozilla/5.0', NOW() - INTERVAL '7 days'),
('whatsapp', '/index.html', 'fab-wa', '192.168.1.241', 'Mozilla/5.0', NOW() - INTERVAL '7 days')
) AS data(interaction_type, page_url, source, ip_address, user_agent, created_at)
ON CONFLICT DO NOTHING;
