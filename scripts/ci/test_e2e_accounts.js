#!/usr/bin/env node

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');
const vm = require('node:vm');
const { AbortSignal } = global;

const TOKEN_SOURCE = fs.readFileSync(
  path.join(__dirname, 'fetch_e2e_user_token.js'),
  'utf8'
);
const CREDENTIALS = {
  E2E_APP_KEY: 'test-org#test-app',
  E2E_REST_API: 'https://unused.invalid',
  E2E_CLIENT_ID: 'fixture-client',
  E2E_CLIENT_SECRET: 'fixture-secret',
  E2E_USER_ID: 'ci_user',
};
const LOCAL_CONFIG = {
  appKey: 'local-org#local-app',
  restApi: 'https://local.invalid',
  clientId: 'local-client',
  clientSecret: 'local-secret',
  accounts: [{ id: 'local_user' }],
};

async function runToken(args, env) {
  const requests = [];
  let stdout = '';
  const processStub = {
    argv: ['node', 'fetch_e2e_user_token.js', ...args],
    env: { ...CREDENTIALS, ...env },
    stdout: { write: (value) => (stdout += value) },
  };
  await vm.runInNewContext(TOKEN_SOURCE, {
    process: processStub,
    console: { error() {} },
    AbortSignal,
    setTimeout,
    fetch: async (_url, options) => {
      requests.push(JSON.parse(options.body));
      return {
        status: 200,
        text: async () => JSON.stringify({ access_token: 'fixture-token' }),
      };
    },
  });
  assert.equal(processStub.exitCode, undefined);
  assert.equal(stdout, 'fixture-token\n', 'stdout must contain only the token');
  return requests;
}

test('token helper derives the default user and preserves explicit complete IDs', async () => {
  for (const suffix of [undefined, '', '_rn_android', '_rn_ios']) {
    const requests = await runToken([], { E2E_USER_SUFFIX: suffix });
    assert.equal(requests[1].username, `ci_user${suffix ?? ''}`);
    assert.equal(requests[1].autoCreateUser, true);
  }
  const requests = await runToken(['--user-id', 'ci_user_rn_ios_ci_peer'], {
    E2E_USER_ID: undefined,
    E2E_USER_SUFFIX: '_rn_ios',
  });
  assert.equal(requests[1].username, 'ci_user_rn_ios_ci_peer');
});

test('app-token mode needs no user ID even when a suffix is configured', async () => {
  const requests = await runToken(['--app'], {
    E2E_USER_ID: undefined,
    E2E_USER_SUFFIX: '_rn_android',
  });
  assert.equal(requests.length, 1);
  assert.equal(requests[0].grant_type, 'client_credentials');
});

test('workflow assigns an SDK/platform suffix to each logged-in lane', () => {
  const workflow = fs.readFileSync(
    path.join(__dirname, '../../.github/workflows/ci-device.yml'),
    'utf8'
  );
  const jobs = workflow.split(/^ {2}(?=[a-z][\w-]*:)/m);
  for (const platform of ['android', 'ios']) {
    const job = jobs.find((section) =>
      section.startsWith(`${platform}-test-logged-in:\n`)
    );
    assert.ok(job, `expected ${platform} logged-in job`);
    assert.match(
      job,
      new RegExp(`^\\s+E2E_USER_SUFFIX: _rn_${platform}_1x$`, 'm')
    );
  }
});

const FETCH_PRELOAD = `
const fs = require('node:fs');
globalThis.fetch = async (url, options) => {
  const body = JSON.parse(options.body);
  const request = { url, body, headers: options.headers };
  fs.appendFileSync(process.env.ACCOUNT_TEST_REQUESTS, JSON.stringify(request) + '\\n');
  const token = body.username ? 'token:' + body.username : 'app-token';
  return { status: 200, text: async () => JSON.stringify({ access_token: token }) };
};
`;
const DEVICE_DRIVER = `#!/usr/bin/env bash
set -euo pipefail
node -e '
  const fs = require("node:fs");
  const run = JSON.parse(fs.readFileSync(process.env.SCRIPT_JSON, "utf8"));
  fs.appendFileSync(process.env.ACCOUNT_TEST_RUNS, JSON.stringify(run) + "\\n");
'
`;

function readJsonLines(file) {
  return fs.existsSync(file)
    ? fs.readFileSync(file, 'utf8').trim().split('\n').map(JSON.parse)
    : [];
}

function runEntry(t, options = {}) {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'rn-e2e-accounts-'));
  t.after(() => fs.rmSync(fixture, { recursive: true, force: true }));
  const dir = path.join(fixture, 'repo');
  fs.mkdirSync(path.join(dir, 'scripts'), { recursive: true });
  fs.copyFileSync(
    path.join(__dirname, '../../scripts/rn-config.js'),
    path.join(dir, 'scripts/rn-config.js')
  );
  const scripts = path.join(dir, 'scripts/ci');
  const bin = path.join(dir, 'bin');
  fs.mkdirSync(scripts, { recursive: true });
  fs.mkdirSync(bin);
  let source = fs.readFileSync(
    path.join(__dirname, 'ci_test_local.sh'),
    'utf8'
  );
  const stagingPath = 'DEVICE_CI_RUN_PATH="/tmp/rn_ci_run.json"';
  assert.ok(source.includes(stagingPath), 'expected the iOS host staging path');
  source = source.replace(
    stagingPath,
    `DEVICE_CI_RUN_PATH="${dir}/device_ci_run.json"`
  );
  fs.writeFileSync(path.join(scripts, 'ci_test_local.sh'), source);
  fs.writeFileSync(path.join(scripts, 'fetch_e2e_user_token.js'), TOKEN_SOURCE);
  for (const platform of ['android', 'ios']) {
    const selector =
      platform === 'android'
        ? 'select_android_device.sh'
        : 'select_ios_simulator.sh';
    fs.writeFileSync(
      path.join(scripts, selector),
      "printf 'fixture-device\\n'\n"
    );
    fs.writeFileSync(
      path.join(scripts, `run_ci_${platform}.sh`),
      DEVICE_DRIVER
    );
  }
  for (const command of ['adb', 'xcrun']) {
    fs.writeFileSync(path.join(bin, command), '#!/bin/sh\nexit 0\n', {
      mode: 0o755,
    });
  }
  const preload = path.join(dir, 'fetch-preload.js');
  fs.writeFileSync(preload, FETCH_PRELOAD);
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (
      key.startsWith('E2E_') ||
      key.startsWith('CI_') ||
      key === 'NODE_OPTIONS'
    ) {
      delete env[key];
    }
  }
  Object.assign(env, CREDENTIALS, {
    PATH: `${bin}${path.delimiter}${path.dirname(process.execPath)}${path.delimiter}/usr/bin${path.delimiter}/bin`,
    TMPDIR: dir,
    RN_CHAT_CONFIG: path.join(fixture, 'config.local.json'),
    NODE_OPTIONS: `--require=${preload}`,
    CI_SKIP_BUILD: '1',
    CI_RUN_ID: 'fixture-run',
    ACCOUNT_TEST_REQUESTS: path.join(dir, 'requests.jsonl'),
    ACCOUNT_TEST_RUNS: path.join(dir, 'runs.jsonl'),
    ...options.env,
  });
  if (options.localConfig) {
    fs.writeFileSync(
      env.RN_CHAT_CONFIG,
      JSON.stringify(
        typeof options.localConfig === 'object'
          ? options.localConfig
          : LOCAL_CONFIG
      )
    );
    delete env.E2E_CLIENT_SECRET;
  }
  if (options.legacyConfig) {
    fs.mkdirSync(path.join(dir, 'example'));
    fs.writeFileSync(
      path.join(dir, 'example/config.local.json'),
      JSON.stringify({ appKey: 'legacy#demo' })
    );
  }
  const result = spawnSync(
    'bash',
    [
      path.join(scripts, 'ci_test_local.sh'),
      options.platform ?? 'android',
      options.entries ?? 'logged_in_contact',
    ],
    { cwd: dir, env, encoding: 'utf8', timeout: 30000 }
  );
  assert.equal(result.error, undefined);
  assert.equal(
    result.status,
    options.expectedStatus ?? 0,
    result.stdout + result.stderr
  );
  return {
    requests: readJsonLines(env.ACCOUNT_TEST_REQUESTS),
    runs: readJsonLines(env.ACCOUNT_TEST_RUNS),
    output: result.stdout + result.stderr,
  };
}

for (const platform of ['android', 'ios']) {
  test(`${platform} entry uses matching derived account, token and peer across all suites`, (t) => {
    const userId = `ci_user_rn_${platform}`;
    const { requests, runs } = runEntry(t, {
      platform,
      entries:
        'logged_in_base,logged_in_group,logged_in_contact,logged_in_user_info',
      env: { E2E_USER_SUFFIX: `_rn_${platform}` },
    });
    assert.deepEqual(
      requests
        .filter((request) => request.body.username)
        .map((request) => request.body.username),
      [userId, `${userId}_ci_peer`]
    );
    assert.equal(runs.length, 4);
    for (const { config } of runs) {
      assert.deepEqual(config.accounts, [
        { id: userId, token: `token:${userId}` },
      ]);
      assert.equal(config.loginToken, `token:${userId}`);
      assert.equal(config.peerId, `${userId}_ci_peer`);
    }
  });
}

test('entry without a suffix retains the original account and peer', (t) => {
  const { runs } = runEntry(t);
  assert.equal(runs[0].config.accounts[0].id, 'ci_user');
  assert.equal(runs[0].config.loginToken, 'token:ci_user');
  assert.equal(runs[0].config.peerId, 'ci_user_ci_peer');
});

test('explicit peer is provisioned and configured without an extra suffix', (t) => {
  const { requests, runs } = runEntry(t, {
    env: { E2E_USER_SUFFIX: '_rn_android', E2E_PEER_ID: 'custom_peer' },
  });
  assert.equal(requests.at(-1).body.username, 'custom_peer');
  assert.equal(runs[0].config.peerId, 'custom_peer');
  assert.equal(runs[0].config.accounts[0].id, 'ci_user_rn_android');
});

test('local config fallback derives from its account and keeps the configured suffix', (t) => {
  const { requests, runs } = runEntry(t, {
    localConfig: true,
    env: { E2E_USER_SUFFIX: '_rn_ios' },
  });
  assert.equal(requests[2].body.username, 'local_user_rn_ios');
  for (const { url, body, headers } of requests) {
    assert.equal(url, 'https://local.invalid/local-org/local-app/token');
    if (body.grant_type === 'client_credentials') {
      assert.equal(body.client_id, LOCAL_CONFIG.clientId);
      assert.equal(body.client_secret, LOCAL_CONFIG.clientSecret);
      assert.equal(headers.Authorization, undefined);
    } else {
      assert.equal(headers.Authorization, 'Bearer app-token');
    }
  }
  assert.equal(runs[0].config.appKey, LOCAL_CONFIG.appKey);
  assert.equal(runs[0].config.restApi, LOCAL_CONFIG.restApi);
  assert.equal(runs[0].config.accounts[0].id, 'local_user_rn_ios');
  assert.equal(runs[0].config.loginToken, 'token:local_user_rn_ios');
  assert.equal(runs[0].config.peerId, 'local_user_rn_ios_ci_peer');
});

test('logged_out entry fetches no tokens even when a suffix is present', (t) => {
  const { requests, runs } = runEntry(t, {
    entries: 'logged_out',
    env: { E2E_USER_SUFFIX: '_rn_android', E2E_USER_ID: '' },
  });
  assert.deepEqual(requests, []);
  assert.deepEqual(runs[0].config, { appKey: CREDENTIALS.E2E_APP_KEY });
});

for (const platform of ['android', 'ios']) {
  test(`${platform} upgrades the resolved REST base before all token and fixture requests`, (t) => {
    const { requests, runs } = runEntry(t, {
      platform,
      entries:
        'logged_in_base,logged_in_group,logged_in_contact,logged_in_user_info',
      env: { E2E_REST_API: 'http://unused.invalid/rest///' },
    });
    assert.ok(requests.length > 0);
    for (const request of requests) {
      assert.equal(
        request.url,
        'https://unused.invalid/rest/test-org/test-app/token'
      );
    }
    assert.equal(runs.length, 4);
    for (const run of runs) {
      assert.equal(run.config.restApi, 'https://unused.invalid/rest');
    }
  });
}

test('REST HTTPS normalization applies after complete local credential fallback', (t) => {
  const { requests, runs } = runEntry(t, {
    platform: 'ios',
    localConfig: { ...LOCAL_CONFIG, restApi: 'http://local.invalid/' },
    env: { E2E_REST_API: 'https://unused.invalid/ignored' },
  });
  for (const request of requests) {
    assert.equal(
      request.url,
      'https://local.invalid/local-org/local-app/token'
    );
  }
  assert.equal(runs[0].config.restApi, 'https://local.invalid');
});

test('REST HTTPS normalization preserves an existing secure base and custom port', (t) => {
  const { requests, runs } = runEntry(t, {
    platform: 'ios',
    env: { E2E_REST_API: 'https://unused.invalid:8443/rest/' },
  });
  assert.equal(runs[0].config.restApi, 'https://unused.invalid:8443/rest');
  for (const request of requests) {
    assert.equal(
      request.url,
      'https://unused.invalid:8443/rest/test-org/test-app/token'
    );
  }
});

test('invalid or credential-bearing REST bases fail before token fetch or device execution', (t) => {
  for (const restApi of [
    'not-a-url',
    'ftp://unused.invalid',
    'https://fixture-client:fixture-secret@unused.invalid',
    'https://unused.invalid?token=fixture-secret',
    'https://unused.invalid#fixture-secret',
  ]) {
    const { requests, runs, output } = runEntry(t, {
      env: { E2E_REST_API: restApi },
      expectedStatus: 2,
    });
    assert.deepEqual(requests, []);
    assert.deepEqual(runs, []);
    assert.match(output, /E2E_REST_API must be an HTTP\(S\) base URL/);
    assert.doesNotMatch(output, /fixture-client|fixture-secret/);
  }
});

test('logged_out can use the external app key without requesting tokens', (t) => {
  const { requests, runs } = runEntry(t, {
    entries: 'logged_out',
    localConfig: true,
    env: { E2E_APP_KEY: '' },
  });
  assert.deepEqual(requests, []);
  assert.deepEqual(runs[0].config, { appKey: LOCAL_CONFIG.appKey });
});

test('a complete environment takes precedence over an invalid local path', (t) => {
  const { runs } = runEntry(t, { env: { RN_CHAT_CONFIG: 'invalid' } });
  assert.equal(runs[0].config.appKey, CREDENTIALS.E2E_APP_KEY);
});

test('logged_out never falls back to a legacy checkout file', (t) => {
  const { requests, runs } = runEntry(t, {
    entries: 'logged_out',
    legacyConfig: true,
    env: { E2E_APP_KEY: '' },
    expectedStatus: 2,
  });
  assert.deepEqual(requests, []);
  assert.deepEqual(runs, []);
});

test('env:gettoken uses an external template and generates only user tokens', (t) => {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'rn-env-'));
  t.after(() => fs.rmSync(fixture, { recursive: true, force: true }));
  const dir = path.join(fixture, 'repo');
  const scripts = path.join(dir, 'scripts');
  const example = path.join(dir, 'example');
  fs.mkdirSync(scripts, { recursive: true });
  fs.mkdirSync(path.join(example, 'src'), { recursive: true });
  for (const file of ['rn-config.js', 'env-gettoken.js']) {
    fs.copyFileSync(
      path.join(__dirname, '../../scripts', file),
      path.join(scripts, file)
    );
  }
  const preload = path.join(fixture, 'mock.js');
  fs.writeFileSync(
    preload,
    FETCH_PRELOAD + "\nrequire('node:os').homedir = () => __dirname;\n"
  );
  function generate(file, status) {
    const env = { ACCOUNT_TEST_REQUESTS: path.join(fixture, 'requests.jsonl') };
    if (file !== undefined) env.RN_CHAT_CONFIG = file;
    const result = spawnSync(
      process.execPath,
      ['--require', preload, 'scripts/env-gettoken.js'],
      { cwd: dir, env, encoding: 'utf8' }
    );
    const log = result.stdout + result.stderr;
    assert.equal(result.status, status, log);
    assert.doesNotMatch(log, /fixture-secret|app-token|token:fixture/);
  }
  generate(undefined, 0);
  const config = path.join(fixture, '.config/easemob-im/rn/config.local.json');
  assert.equal(fs.statSync(config).mode & 0o777, 0o600);
  assert.equal(fs.existsSync(path.join(example, 'config.local.json')), false);
  const override = path.join(fixture, 'custom.json');
  const values = {
    appKey: CREDENTIALS.E2E_APP_KEY,
    restApi: CREDENTIALS.E2E_REST_API,
    clientId: CREDENTIALS.E2E_CLIENT_ID,
    clientSecret: CREDENTIALS.E2E_CLIENT_SECRET,
    accounts: [{ id: 'fixture' }],
    chatOptions: { debugModel: true },
    singleTestRoomId: 'room',
  };
  fs.writeFileSync(override, JSON.stringify(values));
  const file = path.join(example, 'src/env.ts');
  fs.writeFileSync(file, 'placeholder');
  fs.chmodSync(file, 0o644);
  generate(override, 0);
  const output = fs.readFileSync(file, 'utf8');
  assert.match(output, /"mm":"token:fixture"/);
  assert.match(output, /export const debugModel = true/);

  assert.doesNotMatch(
    output,
    /fixture-client|fixture-secret|app-token|clientId|clientSecret/
  );
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  fs.writeFileSync(
    override,
    JSON.stringify({ ...values, groups: [{ appToken: 'forbidden' }] })
  );
  generate(override, 1);
  fs.writeFileSync(override, '{"clientSecret":"fixture-secret", invalid}');
  generate(override, 1);
  generate(path.join(example, 'config.local.json'), 1);
  fs.symlinkSync(example, path.join(fixture, 'link'), 'dir');
  generate(path.join(fixture, 'link', 'config.local.json'), 1);
  assert.equal(fs.readFileSync(file, 'utf8'), output);
  assert.equal(fs.existsSync(path.join(example, 'config.local.json')), false);

  fs.writeFileSync(override, JSON.stringify(values));
  fs.appendFileSync(
    preload,
    "require('node:fs').fsyncSync = () => { throw new Error('disk full'); };\n"
  );
  generate(override, 1);
  assert.equal(fs.readFileSync(file, 'utf8'), output);
  assert.deepEqual(fs.readdirSync(path.dirname(file)), ['env.ts']);
});
