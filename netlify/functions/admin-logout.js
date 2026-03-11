const { clearAuthCookie } = require('./lib/auth');
const { json, corsHeaders, handleOptions } = require('./lib/http');

exports.handler = async (event) => {
  const preflight = handleOptions(event);
  if (preflight) return preflight;
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' }, corsHeaders(event));

  return json(200, { ok: true }, {
    ...corsHeaders(event),
    'Set-Cookie': clearAuthCookie()
  });
};
