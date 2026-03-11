const bcrypt = require('bcryptjs');
const { getPool, ensureSchema } = require('./lib/db');
const { signAdminToken, buildAuthCookie } = require('./lib/auth');
const { json, corsHeaders, handleOptions } = require('./lib/http');

async function ensureDefaultAdmin() {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || '';
  if (!password) { throw new Error('ADMIN_PASSWORD environment variable is entirely missing in Netlify'); }

  const hash = await bcrypt.hash(password, 10);
  const existing = await getPool().query('SELECT id FROM admin_users WHERE username = $1', [username]);

  if (existing.rows.length) {
    await getPool().query('UPDATE admin_users SET password_hash = $1 WHERE username = $2', [hash, username]);
  } else {
    await getPool().query('INSERT INTO admin_users (username, password_hash) VALUES ($1, $2)', [username, hash]);
  }
}

exports.handler = async (event) => {
  const preflight = handleOptions(event);
  if (preflight) return preflight;
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' }, corsHeaders(event));

  try {
    await ensureSchema();
    await ensureDefaultAdmin();

    const data = JSON.parse(event.body || '{}');
    const username = (data.username || '').trim();
    const password = data.password || '';

    const result = await getPool().query('SELECT id, username, password_hash FROM admin_users WHERE username = $1', [username]);
    const user = result.rows[0];
    if (!user) return json(401, { error: 'Invalid credentials' }, corsHeaders(event));

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return json(401, { error: 'Invalid credentials' }, corsHeaders(event));

    const token = signAdminToken({ id: user.id, username: user.username });
    return json(200, { ok: true, username: user.username }, {
      ...corsHeaders(event),
      'Set-Cookie': buildAuthCookie(token)
    });
  } catch (err) {
    return json(500, { error: err.message || 'Login failed' }, corsHeaders(event));
  }
};

