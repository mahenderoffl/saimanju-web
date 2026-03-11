const { getPool, ensureSchema } = require('./lib/db');
const { getAdminFromEvent } = require('./lib/auth');
const { json, corsHeaders, handleOptions } = require('./lib/http');

exports.handler = async (event) => {
    const preflight = handleOptions(event);
    if (preflight) return preflight;
    if (event.httpMethod !== 'POST' && event.httpMethod !== 'DELETE') {
        return json(405, { error: 'Method not allowed' }, corsHeaders(event));
    }

    const admin = getAdminFromEvent(event);
    if (!admin) return json(401, { error: 'Unauthorized' }, corsHeaders(event));

    try {
        await ensureSchema();
        const data = JSON.parse(event.body || '{}');
        const id = data.testimonial_id;
        if (!id) return json(400, { error: 'Missing testimonial_id' }, corsHeaders(event));

        await getPool().query('DELETE FROM testimonials WHERE id = $1', [id]);
        return json(200, { success: true }, corsHeaders(event));
    } catch (err) {
        return json(500, { error: 'Database error deleting testimonial' }, corsHeaders(event));
    }
};
