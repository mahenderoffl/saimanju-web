const { getPool, ensureSchema } = require('./lib/db');
const { getAdminFromEvent } = require('./lib/auth');
const { json, corsHeaders, handleOptions } = require('./lib/http');

exports.handler = async (event) => {
  const preflight = handleOptions(event);
  if (preflight) return preflight;
  if (event.httpMethod !== 'GET') return json(405, { error: 'Method not allowed' }, corsHeaders(event));

  const admin = getAdminFromEvent(event);
  if (!admin) return json(401, { error: 'Unauthorized' }, corsHeaders(event));

  try {
    await ensureSchema();
    const qs = event.queryStringParameters || {};
    const page = Math.max(1, parseInt(qs.page || '1', 10));
    const perPage = Math.min(50, Math.max(1, parseInt(qs.per_page || '15', 10)));
    const offset = (page - 1) * perPage;

    const where = [];
    const params = [];

    if (qs.phone) {
      params.push(`%${qs.phone.trim()}%`);
      where.push(`phone ILIKE $${params.length}`);
    }

    if (qs.status && ['New', 'Called', 'Confirmed'].includes(qs.status)) {
      params.push(qs.status);
      where.push(`status = $${params.length}`);
    }

    if (qs.date_from) {
      params.push(qs.date_from);
      where.push(`created_at >= $${params.length}`);
    }

    if (qs.date_to) {
      const to = new Date(qs.date_to);
      if (!Number.isNaN(to.getTime())) {
        to.setDate(to.getDate() + 1);
        params.push(to.toISOString().slice(0, 10));
        where.push(`created_at < $${params.length}`);
      }
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const countQ = `SELECT COUNT(*)::int AS total FROM bookings ${whereSql}`;
    const countRes = await getPool().query(countQ, params);
    const total = countRes.rows[0].total;

    const listQ = `
      SELECT id, name, phone, course_type, preferred_time, status, created_at
      FROM bookings
      ${whereSql}
      ORDER BY created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;
    const listRes = await getPool().query(listQ, [...params, perPage, offset]);

    return json(200, {
      page,
      per_page: perPage,
      total,
      total_pages: Math.max(1, Math.ceil(total / perPage)),
      items: listRes.rows
    }, corsHeaders(event));
  } catch (err) {
    return json(500, { error: 'Failed to load bookings' }, corsHeaders(event));
  }
};
