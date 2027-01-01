import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createStaticTestServer } from './test-static-server.mjs';

test('missing fixture assets return a single 404 and subsequent pages still load', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'vq-static-fixture-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(join(root, 'index.html'), '<p>fixture ready</p>');
  await writeFile(join(root, 'main.js'), 'void 0;');
  await mkdir(join(root, 'directory'));
  const server = createStaticTestServer(root);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;
  async function request(path, status, body, type) {
    const response = await fetch(base + path);
    assert.equal(response.status, status, path);
    assert.equal(await response.text(), body, path);
    if (type) assert.equal(response.headers.get('content-type'), type);
  }
  await request('/', 200, '<p>fixture ready</p>', 'text/html');
  await request('/favicon.ico', 404, '');
  await request('/directory', 404, '');
  await Promise.all([
    request('/missing.js', 404, ''),
    request('/not-found.css?version=1', 404, ''),
    request('/main.js?version=1', 200, 'void 0;', 'text/javascript'),
  ]);
  await request('/', 200, '<p>fixture ready</p>', 'text/html');
});
