const { timingSafeEqual } = require('node:crypto');

const constantTimeEquals = (actual, expected) => {
  const actualBytes = Buffer.from(actual, 'utf8');
  const expectedBytes = Buffer.from(expected, 'utf8');
  return actualBytes.length === expectedBytes.length
    && timingSafeEqual(actualBytes, expectedBytes);
};

module.exports = (request, response) => {
  response.setHeader('Cache-Control', 'no-store');

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ message: 'Method not allowed.' });
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    return response.status(503).json({
      message: 'Admin sign-in is not configured in the Vercel environment.',
    });
  }

  const { email, password } = request.body || {};
  if (
    typeof email !== 'string'
    || typeof password !== 'string'
    || !constantTimeEquals(email.trim().toLowerCase(), adminEmail.trim().toLowerCase())
    || !constantTimeEquals(password, adminPassword)
  ) {
    return response.status(401).json({ message: 'Invalid email or password.' });
  }

  return response.status(200).json({ ok: true });
};
