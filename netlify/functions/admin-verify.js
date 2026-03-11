const { getAdminFromEvent } = require('./lib/auth');
const { json, corsHeaders, handleOptions } = require('./lib/http');

exports.handler = async (event) => {
    const preflight = handleOptions(event);
    if (preflight) return preflight;

    const admin = getAdminFromEvent(event);
    if (!admin) {
        return json(401, { authenticated: false }, corsHeaders(event));
    }

    return json(200, { authenticated: true, username: admin.username }, corsHeaders(event));
};
