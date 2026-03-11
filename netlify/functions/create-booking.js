const { randomUUID } = require('crypto');
const { getPool, ensureSchema } = require('./lib/db');
const { json, corsHeaders, handleOptions } = require('./lib/http');

const phoneRe = /^[6-9]\d{9}$/;
const nameRe = /^[A-Za-z .'-]{2,100}$/;
const allowedCourses = new Set(['Four Wheeler', 'Two Wheeler', 'Refresher']);

exports.handler = async (event) => {
  const preflight = handleOptions(event);
  if (preflight) return preflight;
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' }, corsHeaders(event));

  try {
    await ensureSchema();
    const data = JSON.parse(event.body || '{}');

    const name = (data.name || '').trim();
    const phone = (data.phone || '').trim();
    const courseType = (data.course_type || data.course || '').trim();
    const preferredTime = (data.preferred_time || data.timing || '').trim();

    const errors = {};
    if (!nameRe.test(name)) errors.name = 'Enter a valid name';
    if (!phoneRe.test(phone)) errors.phone = 'Enter a valid phone number';
    if (!allowedCourses.has(courseType)) errors.course_type = 'Invalid course type';
    if (!preferredTime || preferredTime.length > 80) errors.preferred_time = 'Invalid preferred time';

    if (Object.keys(errors).length) {
      return json(400, { errors }, corsHeaders(event));
    }

    const id = randomUUID();
    const q = `
      INSERT INTO bookings (id, name, phone, course_type, preferred_time, status)
      VALUES ($1,$2,$3,$4,$5,'New')
      RETURNING id, name, phone, course_type, preferred_time, status, created_at
    `;
    const result = await getPool().query(q, [id, name, phone, courseType, preferredTime]);
    const booking = result.rows[0];

    return json(201, {
      booking_id: booking.id,
      status: booking.status,
      created_at: booking.created_at,
      receipt_url: `${process.env.URL || 'https://sai-manju-driving-school.netlify.app'}/receipt.html?booking_id=${booking.id}`
    }, corsHeaders(event));
  } catch (err) {
    return json(500, { error: 'Failed to create booking' }, corsHeaders(event));
  }
};
