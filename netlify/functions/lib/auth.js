const jwt = require('jsonwebtoken');

const COOKIE_NAME = 'smds_admin_token';

function signAdminToken(payload) {
  const secret = process.env.SECRET_KEY;
  if (!secret) throw new Error('SECRET_KEY is missing');
  return jwt.sign(payload, secret, { expiresIn: '12h' });
}

function verifyAdminToken(token) {
  const secret = process.env.SECRET_KEY;
  if (!secret) throw new Error('SECRET_KEY is missing');
  return jwt.verify(token, secret);
}

function parseCookies(headers) {
  const raw = headers.cookie || headers.Cookie || '';
  const out = {};
  raw.split(';').forEach(part => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      out[k] = v;
    }
  });
  return out;
}

function getAdminFromEvent(event) {
  const cookies = parseCookies(event.headers || {});
  const token = cookies[COOKIE_NAME];
  if (!token) return null;
  try {
    return verifyAdminToken(token);
  } catch (_) {
    return null;
  }
}

function buildAuthCookie(token) {
  const secure = 'Secure; ';
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; ${secure}Max-Age=43200`;
}

function clearAuthCookie() {
  const secure = 'Secure; ';
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; ${secure}Max-Age=0`;
}

module.exports = { getAdminFromEvent, signAdminToken, buildAuthCookie, clearAuthCookie };
