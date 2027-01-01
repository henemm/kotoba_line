// The pre-deploy database copy holds her data: no other account on the host may
// read it, not even for a moment (henemm-security#1064). Runs the real backup
// lines of ops/auto-deploy.sh against a throwaway database.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const script = readFileSync(new URL('../../ops/auto-deploy.sh', import.meta.url), 'utf8');

test('the database copy before a deploy is readable by its owner only', () => {
  const block = script.slice(script.indexOf('# --- insurance ---'), script.indexOf('    ls -1t "$BACKUPS"'));
  const backup = block.slice(block.indexOf('  if $full; then') + '  if $full; then'.length);
  const dir = mkdtempSync(join(tmpdir(), 'predeploy-'));
  try {
    const vars = { ...process.env, DB: join(dir, 'live.sqlite'), BACKUPS: join(dir, 'copies') };
    delete vars.BASH_ENV; // would set its own umask in the child shell
    execFileSync('bash', ['-c', `umask 022\nnotify() { :; }\nf() {\n${backup}\n}\nf`], { env: vars });
    const [copy] = readdirSync(vars.BACKUPS);
    assert.equal(statSync(join(vars.BACKUPS, copy)).mode & 0o077, 0);
    assert.equal(statSync(vars.BACKUPS).mode & 0o077, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
