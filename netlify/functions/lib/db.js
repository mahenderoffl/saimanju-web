const { Pool } = require('pg');

let pool;
let schemaReady = false;

function getPool() {
  if (!pool) {
    const connectionString = process.env.NETLIFY_DATABASE_URL_UNPOOLED || process.env.NETLIFY_DATABASE_URL || process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('Database URL is missing');
    }
    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false }
    });
  }
  return pool;
}

async function ensureSchema() {
  if (schemaReady) return;
  const sql = `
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

    CREATE TABLE IF NOT EXISTS testimonials (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      phone VARCHAR(15),
      rating SMALLINT NOT NULL,
      text TEXT NOT NULL,
      approved BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_testimonials_approved_created_at ON testimonials (approved, created_at DESC);
  `;

  try {
    await getPool().query(sql);
    schemaReady = true;
  } catch (err) {
    // If schema creation is restricted, continue and let runtime queries report exact missing-table issues.
    if (err && err.code === '42501') {
      schemaReady = true;
      return;
    }
    throw err;
  }
}

module.exports = { getPool, ensureSchema };

