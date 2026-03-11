const { getPool, ensureSchema } = require('./lib/db');
const { getAdminFromEvent } = require('./lib/auth');
const { json, corsHeaders, handleOptions } = require('./lib/http');

exports.handler = async (event) => {
  const preflight = handleOptions(event);
  if (preflight) return preflight;
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' }, corsHeaders(event));

  const admin = getAdminFromEvent(event);
  if (!admin) return json(401, { error: 'Unauthorized' }, corsHeaders(event));

  try {
    await ensureSchema();
    const data = JSON.parse(event.body || '{}');
    const bookingId = (data.booking_id || '').trim();
    const status = (data.status || '').trim();

    if (!bookingId) return json(400, { error: 'booking_id is required' }, corsHeaders(event));
    if (!['New', 'Called', 'Confirmed'].includes(status)) {
      return json(400, { error: 'Invalid status' }, corsHeaders(event));
    }

    const q = 'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING id, status';
    const res = await getPool().query(q, [status, bookingId]);
    if (!res.rows.length) return json(404, { error: 'Booking not found' }, corsHeaders(event));

    return json(200, { ok: true, booking: res.rows[0] }, corsHeaders(event));
  } catch (err) {
    return json(500, { error: 'Failed to update status' }, corsHeaders(event));
  }
};
