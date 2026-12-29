"""Run with python3 scripts/docs/tests/test_cn_checks.py after yarn install."""

import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

TOOLS = Path(__file__).resolve().parents[1]


class DocChecks(unittest.TestCase):
    def setUp(self):
        workspace = tempfile.TemporaryDirectory()
        self.addCleanup(workspace.cleanup)
        self.root = Path(workspace.name)

    def invoke(self, *args, success=True):
        env = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
        env['NODE_PATH'] = str(TOOLS.parents[1] / 'node_modules')
        result = subprocess.run(args, cwd=self.root, env=env, text=True,
                                stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        self.assertEqual(result.returncode == 0, success, result.stdout)
        return result.stdout

    def test_source(self):
        src = self.root / 'src'
        src.mkdir()
        (src / 'index.ts').write_text("export * from './Api';\n", encoding='utf-8')
        api = src / 'Api.ts'
        code = 'export const value = "a b//c";\n'
        api.write_text('/** English */\n' + code, encoding='utf-8')
        self.invoke('git', 'init', '-q')
        self.invoke('git', 'add', 'src')
        self.invoke('git', '-c', 'user.name=Test', '-c', 'user.email=test@example.org',
                    'commit', '--no-gpg-sign', '-qm', 'baseline')
        check = ('node', TOOLS / 'check-cn-source.js', 'HEAD')
        self.assertIn('no Chinese text', self.invoke(*check))
        api.write_text('/** 中文 */\n' + code, encoding='utf-8')
        self.assertIn('0 to review', self.invoke(*check))
        api.write_text(code, encoding='utf-8')
        self.assertIn('missing JSDoc', self.invoke(*check))
        api.write_text(code.replace('a b', 'ab'), encoding='utf-8')
        self.assertIn('Non-comment code differs', self.invoke(*check, success=False))
        api.unlink()
        self.assertIn('file set differs', self.invoke(*check, success=False))

    def test_html(self):
        root = self.root / 'docs/build/cn'
        root.mkdir(parents=True)
        title = '<a class="title">Chat SDK for React Native 5.2.0</a>'
        index = root / 'index.html'
        index.write_text(title + '<a href="api.html#method">API</a>', encoding='utf-8')
        check = (sys.executable, TOOLS / 'check-cn-html.py', '5.2.0')
        self.assertIn('missing page', self.invoke(*check, success=False))
        page = root / 'api.html'
        page.write_text(title, encoding='utf-8')
        self.assertIn('missing anchor', self.invoke(*check, success=False))
        page.write_text(title + '<h2 id="method">API</h2>', encoding='utf-8')
        self.assertIn('0 errors', self.invoke(*check))
        index.write_text('Defined in src/index.ts', encoding='utf-8')
        errors = self.invoke(*check, success=False)
        self.assertIn('expected', errors)
        self.assertIn('Defined in', errors)


if __name__ == '__main__':
    unittest.main()
