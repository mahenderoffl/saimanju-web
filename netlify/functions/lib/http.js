function json(statusCode, body, extraHeaders = {}) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders
    },
    body: JSON.stringify(body)
  };
}

function getOrigin(event) {
  return (event.headers && (event.headers.origin || event.headers.Origin)) || '';
}

function corsHeaders(event) {
  const allowed = 'https://sai-manju-driving-school.netlify.app';
  const origin = getOrigin(event);
  if (origin === allowed) {
    return {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Vary': 'Origin'
    };
  }
  return {};
}

function handleOptions(event) {
  if (event.httpMethod === 'OPTIONS') {
    return json(204, {}, corsHeaders(event));
  }
  return null;
}

module.exports = { json, corsHeaders, handleOptions };
