const { getPool, ensureSchema } = require('./lib/db');
const { json, corsHeaders, handleOptions } = require('./lib/http');

exports.handler = async (event) => {
  const preflight = handleOptions(event);
  if (preflight) return preflight;
  if (event.httpMethod !== 'GET') return json(405, { error: 'Method not allowed' }, corsHeaders(event));

  try {
    await ensureSchema();
    const id = (event.queryStringParameters && event.queryStringParameters.booking_id) || '';
    if (!id) return json(400, { error: 'booking_id is required' }, corsHeaders(event));

    const q = `SELECT id, name, phone, course_type, preferred_time, status, created_at FROM bookings WHERE id = $1`;
    const result = await getPool().query(q, [id]);
    if (!result.rows.length) return json(404, { error: 'Booking not found' }, corsHeaders(event));

    return json(200, { booking: result.rows[0] }, corsHeaders(event));
  } catch (err) {
    return json(500, { error: 'Failed to fetch receipt' }, corsHeaders(event));
  }
};
