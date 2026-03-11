const { getPool, ensureSchema } = require('./lib/db');
const { json, corsHeaders, handleOptions } = require('./lib/http');

const phoneRe = /^[6-9]\d{9}$/;
const nameRe = /^[A-Za-z .'-]{2,100}$/;

exports.handler = async (event) => {
  const preflight = handleOptions(event);
  if (preflight) return preflight;

  try {
    await ensureSchema();

    if (event.httpMethod === 'GET') {
      const q = `
        SELECT id, name, rating, text, created_at
        FROM testimonials
        WHERE approved = TRUE
        ORDER BY created_at DESC
        LIMIT 20
      `;
      const result = await getPool().query(q);
      return json(200, { items: result.rows }, corsHeaders(event));
    }

    if (event.httpMethod === 'POST') {
      const data = JSON.parse(event.body || '{}');
      const name = (data.name || '').trim();
      const phone = (data.phone || '').trim();
      const text = (data.text || '').trim();
      const rating = Number(data.rating || 0);

      const errors = {};
      if (!nameRe.test(name)) errors.name = 'Enter a valid name';
      if (phone && !phoneRe.test(phone)) errors.phone = 'Enter a valid phone number';
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = 'Rating must be between 1 and 5';
      if (text.length < 10 || text.length > 500) errors.text = 'Testimonial must be 10-500 characters';

      if (Object.keys(errors).length) {
        return json(400, { errors }, corsHeaders(event));
      }

      const approved = (process.env.TESTIMONIAL_AUTO_APPROVE || 'true').toLowerCase() === 'true';
      const ins = `
        INSERT INTO testimonials (name, phone, rating, text, approved)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, name, rating, text, approved, created_at
      `;
      const res = await getPool().query(ins, [name, phone || null, rating, text, approved]);
      const item = res.rows[0];

      return json(201, {
        message: approved ? 'Thank you! Your testimonial is now live.' : 'Thank you! Your testimonial is pending review.',
        item
      }, corsHeaders(event));
    }

    return json(405, { error: 'Method not allowed' }, corsHeaders(event));
  } catch (err) {
    if (err && err.code === '42P01' && event.httpMethod === 'GET') {
      return json(200, { items: [] }, corsHeaders(event));
    }
    if (err && err.code === '42P01' && event.httpMethod === 'POST') {
      return json(503, { error: 'Testimonials storage is not ready yet' }, corsHeaders(event));
    }
    return json(500, { error: err.message || 'Failed to process testimonials' }, corsHeaders(event));
  }
};


