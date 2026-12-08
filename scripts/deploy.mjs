import { spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const adminKey = process.env.PRODUCTION_ADMIN_KEY;
if (!adminKey || !/^[a-f0-9]{64}$/i.test(adminKey)) {
  console.error('在 .env 中填写 PRODUCTION_ADMIN_KEY，使用 openssl rand -hex 32 生成。');
  process.exit(1);
}

const directory = await mkdtemp(join(tmpdir(), 'superplayer-deploy-'));
try {
  const secrets = join(directory, 'secrets.json');
  await writeFile(secrets, JSON.stringify({ ADMIN_KEY: adminKey }), { mode: 0o600 });
  const result = spawnSync(
    process.execPath,
    ['node_modules/wrangler/bin/wrangler.js', 'deploy', '--secrets-file', secrets, ...process.argv.slice(2)],
    { stdio: 'inherit' },
  );
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  await rm(directory, { recursive: true });
}
