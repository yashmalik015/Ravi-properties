import http from 'http';
import app from '../server.js';

const run = async () => {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  const check = async (name, url, expectedStatus, options = {}) => {
    const res = await fetch(`${base}${url}`, options);
    const ok = res.status === expectedStatus;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${res.status} (expected ${expectedStatus})`);
    if (!ok) process.exitCode = 1;
  };

  await check('GET /api/health', '/api/health', 200);
  await check('GET /robots.txt', '/robots.txt', 200);
  await check('GET /api/nonexistent -> 404', '/api/nonexistent', 404);
  await check('GET /api/auth/me unauth -> 401', '/api/auth/me', 401);
  await check('GET /api/wishlist unauth -> 401', '/api/wishlist', 401);
  await check('GET /api/admin/dashboard unauth -> 401', '/api/admin/dashboard', 401);
  await check('POST /api/properties unauth -> 401', '/api/properties', 401, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Test' }),
  });

  server.close();
  process.exit(process.exitCode || 0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
