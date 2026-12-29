#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const gitDir = execFileSync('git', ['rev-parse', '--git-common-dir'], {
  cwd: root,
  encoding: 'utf8',
}).trim();
const hooksDir = path.resolve(root, gitDir, 'hooks');

if (process.platform === 'darwin' && fs.existsSync(hooksDir)) {
  const xattrResult = spawnSync(
    'xattr',
    ['-dr', 'com.apple.provenance', hooksDir],
    { stdio: 'inherit' }
  );

  if (xattrResult.status !== 0) {
    process.exit(xattrResult.status ?? 1);
  }
}

const installResult = spawnSync(
  'python3',
  ['scripts/secret_guard.py', 'install'],
  {
    cwd: root,
    stdio: 'inherit',
  }
);

process.exit(installResult.status ?? 1);
