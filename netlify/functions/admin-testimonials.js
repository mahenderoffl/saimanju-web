const { getPool, ensureSchema } = require('./lib/db');
const { getAdminFromEvent } = require('./lib/auth');
const { json, corsHeaders, handleOptions } = require('./lib/http');

exports.handler = async (event) => {
    const preflight = handleOptions(event);
    if (preflight) return preflight;

    const admin = getAdminFromEvent(event);
    if (!admin) return json(401, { error: 'Unauthorized' }, corsHeaders(event));

    try {
        await ensureSchema();
        const result = await getPool().query('SELECT id, name, phone, rating, text, approved, created_at FROM testimonials ORDER BY created_at DESC');
        return json(200, { items: result.rows }, corsHeaders(event));
    } catch (err) {
        return json(500, { error: 'Database error fetching testimonials' }, corsHeaders(event));
    }
};
