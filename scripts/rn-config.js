const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// Resolve existing ancestors before creating an external template. A symlink
// into another worktree must not silently put the credentials back in Git.
function configPath() {
  const file =
    process.env.RN_CHAT_CONFIG ??
    path.join(os.homedir(), '.config/easemob-im/rn/config.local.json');
  if (!path.isAbsolute(file)) {
    throw new Error(
      'RN_CHAT_CONFIG must be an absolute path outside the repository'
    );
  }
  let parent = path.resolve(file);
  while (!fs.lstatSync(parent, { throwIfNoEntry: false })) {
    parent = path.dirname(parent);
  }
  const target = path.join(
    fs.realpathSync(parent),
    path.relative(parent, file)
  );
  assertExternal(target);
  return target;
}

// A HOME dotfiles repository is compatible only if Git ignores the whole
// private directory and has no tracked entries under it.
function privateDirectoryIgnored(home, target) {
  const relative = '.config/easemob-im/';
  if (!target.startsWith(path.join(home, relative))) return false;
  const git = (...args) =>
    execFileSync('git', [...args, '--', relative], { cwd: home });
  git('check-ignore', '-q');
  return git('ls-files').length === 0;
}

function assertExternal(target) {
  const root = fs.realpathSync(path.join(__dirname, '..'));
  for (
    let dir = path.dirname(target);
    dir !== path.dirname(dir);
    dir = path.dirname(dir)
  ) {
    if (dir === root || fs.existsSync(path.join(dir, '.git'))) {
      if (
        dir !== root &&
        dir === fs.realpathSync(os.homedir()) &&
        privateDirectoryIgnored(dir, target)
      ) {
        return;
      }
      throw new Error('RN_CHAT_CONFIG must point outside Git worktrees');
    }
  }
}

function readConfig(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    // Node's default parse error can include the offending credential.
    throw new Error(
      'Cannot read RN configuration. Check file permissions and JSON syntax.'
    );
  }
}

module.exports = { assertExternal, configPath, readConfig };
